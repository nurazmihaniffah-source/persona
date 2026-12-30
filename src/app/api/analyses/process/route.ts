import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyBearerToken,
  checkRateLimit,
} from '@/lib/firebase/admin';
import {
  runGeminiPersonalAnalysis,
  type ImageInputPart,
} from '@/lib/services/gemini-analyzer';
import { sendAnalysisCompletedEmail } from '@/lib/services/email-service';
import {
  buildLocalDevAnalysis,
  getLocalDevDb,
  isLocalDevMockAllowed,
} from '@/lib/dev/local-dev-store';
import type { PhotoReference, PhotoSlot, QuestionnaireData } from '@/types/persona';

const requestSchema = z.object({
  analysisId: z.string().min(4).max(120),
  userId: z.string().min(1),
  photoReferences: z.record(z.string(), z.any()).optional(),
  inlineImages: z
    .record(
      z.string(),
      z.object({
        mimeType: z.string(),
        data: z.string(),
      })
    )
    .optional(),
  questionnaire: z.any(),
  consent: z.object({
    aiProcessingConsent: z.literal(true),
    dataStorageConsent: z.literal(true),
    aiTrainingOptIn: z.boolean().default(false),
    consentedAt: z.string(),
  }),
});

export async function POST(req: Request) {
  const startTime = Date.now();
  let uid = 'anonymous';
  let analysisId = 'unknown';

  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Data kuesioner atau persetujuan privasi tidak lengkap.' },
        { status: 400 }
      );
    }

    analysisId = parsed.data.analysisId;
    const questionnaire = parsed.data.questionnaire as QuestionnaireData;
    const photoReferences = (parsed.data.photoReferences || {}) as Partial<
      Record<PhotoSlot, PhotoReference>
    >;

    const adminReady = isFirebaseAdminConfigured();

    if (adminReady) {
      const decoded = await verifyBearerToken(req.headers.get('authorization'));
      if (!decoded) {
        return NextResponse.json(
          { error: 'Autentikasi diperlukan untuk menjalankan analisis AI.' },
          { status: 401 }
        );
      }
      uid = decoded.uid;

      // Rate limiting: max 5 AI runs per user per hour
      const rl = await checkRateLimit(`ai_${uid}`, 5, 60 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          {
            error: `Batas permintaan analisis tercapai. Silakan coba lagi dalam ${rl.retryAfterSec} detik.`,
          },
          { status: 429 }
        );
      }
    } else {
      uid = parsed.data.userId;
    }

    // Assemble image inputs: prefer downloading securely from Firebase Storage via Admin SDK
    const imageParts: ImageInputPart[] = [];

    if (adminReady && Object.keys(photoReferences).length > 0) {
      const { storage } = getFirebaseAdmin();
      const bucket = storage.bucket();

      for (const [slot, refObj] of Object.entries(photoReferences)) {
        if (!refObj?.storagePath || refObj.storagePath.startsWith('local-staging/')) continue;
        // Security check: ensure user only references their own folder
        if (!refObj.storagePath.startsWith(`users/${uid}/`)) {
          return NextResponse.json(
            { error: 'Akses path foto tidak sah.' },
            { status: 403 }
          );
        }
        try {
          const [buffer] = await bucket.file(refObj.storagePath).download();
          imageParts.push({
            slot,
            mimeType: refObj.mimeType || 'image/jpeg',
            base64Data: buffer.toString('base64'),
          });
        } catch (downloadErr) {
          console.error(`Failed downloading ${refObj.storagePath}:`, downloadErr);
        }
      }
    }

    // Fallback to validated inline images if Storage download wasn't used
    if (imageParts.length === 0 && parsed.data.inlineImages) {
      for (const [slot, img] of Object.entries(parsed.data.inlineImages)) {
        if (img?.data) {
          imageParts.push({
            slot,
            mimeType: img.mimeType || 'image/jpeg',
            base64Data: img.data,
          });
        }
      }
    }

    if (imageParts.length === 0) {
      return NextResponse.json(
        { error: 'Foto wajah berhijab tidak ditemukan untuk dianalisis.' },
        { status: 400 }
      );
    }

    // Mark status as processing in Firestore
    const now = new Date().toISOString();
    if (adminReady) {
      const { db } = getFirebaseAdmin();
      await db
        .collection('analyses')
        .doc(analysisId)
        .set(
          {
            analysisId,
            userId: uid,
            photoReferences,
            questionnaire,
            consent: parsed.data.consent,
            analysisStatus: 'processing',
            isUnlocked: false,
            updatedAt: now,
            createdAt: now,
          },
          { merge: true }
        );
    }

    // Local development simulation ONLY (strictly disabled in production or when GEMINI_API_KEY is configured)
    const hasGeminiKey = Boolean(
      process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('your-')
    );
    if (!hasGeminiKey && isLocalDevMockAllowed()) {
      const devResult = buildLocalDevAnalysis(questionnaire);
      const devDb = getLocalDevDb();
      const devUser = devDb.users.get(uid);
      const isPaidMember = devUser?.membershipStatus === 'active' || devUser?.role === 'admin';
      const reportId = isPaidMember ? `rep_${analysisId}` : undefined;

      devDb.analyses.set(analysisId, {
        analysisId,
        userId: uid,
        photoReferences,
        questionnaire,
        consent: parsed.data.consent,
        aiAnalysis: devResult.aiAnalysis,
        previewTeaser: devResult.previewTeaser,
        confidenceLevels: devResult.confidenceLevels,
        analysisStatus: 'completed',
        isUnlocked: isPaidMember,
        unlockedPackageId: isPaidMember ? 'membership-full' : undefined,
        reportId,
        createdAt: now,
        updatedAt: new Date().toISOString(),
      });
      devDb.aiLogs.unshift({
        logId: `dev_log_${Date.now()}`,
        analysisId,
        userId: uid,
        model: 'local-dev-simulator',
        status: 'success',
        durationMs: Date.now() - startTime,
        createdAt: new Date().toISOString(),
      });

      return NextResponse.json({
        status: 'completed',
        analysisId,
        isUnlocked: isPaidMember,
        devSimulated: true,
        previewTeaser: devResult.previewTeaser,
        confidenceLevels: devResult.confidenceLevels,
      });
    }

    // Execute real Google Gemini Vision analysis
    const result = await runGeminiPersonalAnalysis(imageParts, questionnaire);
    const durationMs = Date.now() - startTime;

    if (result.confidenceLevels.needsBetterPhoto || !result.aiAnalysis) {
      if (adminReady) {
        const { db } = getFirebaseAdmin();
        await db.collection('analyses').doc(analysisId).set(
          {
            analysisStatus: 'needs_better_photo',
            confidenceLevels: result.confidenceLevels,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        await db.collection('aiLogs').add({
          logId: `log_${Date.now()}`,
          analysisId,
          userId: uid,
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          status: 'needs_better_photo',
          durationMs,
          createdAt: new Date().toISOString(),
        });
      }

      return NextResponse.json({
        status: 'needs_better_photo',
        confidenceLevels: result.confidenceLevels,
        betterPhotoGuidance:
          result.confidenceLevels.betterPhotoGuidance ||
          'Mohon unggah ulang foto dengan pencahayaan alami yang merata tanpa filter warna.',
      });
    }

    // Check if user already holds an active verified paid membership (auto-unlock full report!)
    let isPaidMember = false;
    if (adminReady) {
      const { db } = getFirebaseAdmin();
      const userSnap = await db.collection('users').doc(uid).get();
      const userData = userSnap.data();
      isPaidMember = userData?.membershipStatus === 'active' || userData?.role === 'admin';
      const reportId = isPaidMember ? `rep_${analysisId}` : null;

      await db.collection('analyses').doc(analysisId).set(
        {
          analysisStatus: 'completed',
          aiAnalysis: result.aiAnalysis,
          previewTeaser: result.previewTeaser,
          confidenceLevels: result.confidenceLevels,
          isUnlocked: isPaidMember,
          ...(isPaidMember
            ? { unlockedPackageId: 'membership-full', reportId }
            : {}),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      if (isPaidMember && reportId) {
        await db.collection('reports').doc(reportId).set({
          reportId,
          userId: uid,
          analysisId,
          paymentId: userData?.membershipOrderId || 'membership',
          packageId: 'membership-full',
          reportStatus: 'unlocked',
          createdAt: new Date().toISOString(),
        });
      }

      await db.collection('aiLogs').add({
        logId: `log_${Date.now()}`,
        analysisId,
        userId: uid,
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        status: 'success',
        durationMs,
        createdAt: new Date().toISOString(),
      });
    }

    // Send non-blocking notification email
    if (questionnaire.personalInfo?.email) {
      sendAnalysisCompletedEmail({
        to: questionnaire.personalInfo.email,
        fullName: questionnaire.personalInfo.fullName || 'Klien PERSONA',
        analysisId,
        seasonHint: result.previewTeaser?.mainSeasonHint || 'Personal Season',
      }).catch((e) => console.error('Analysis email error:', e));
    }

    return NextResponse.json({
      status: 'completed',
      analysisId,
      isUnlocked: isPaidMember,
      previewTeaser: result.previewTeaser,
      confidenceLevels: result.confidenceLevels,
    });
  } catch (err) {
    const durationMs = Date.now() - startTime;
    const message =
      err instanceof Error ? err.message : 'Gagal menjalankan mesin analisis AI.';

    if (isFirebaseAdminConfigured()) {
      try {
        const { db } = getFirebaseAdmin();
        if (analysisId !== 'unknown') {
          await db.collection('analyses').doc(analysisId).set(
            {
              analysisStatus: 'failed',
              errorMessage: message,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        }
        await db.collection('aiLogs').add({
          logId: `log_${Date.now()}`,
          analysisId,
          userId: uid,
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          status: 'failed',
          durationMs,
          errorMessage: message,
          createdAt: new Date().toISOString(),
        });
      } catch {
        // ignore logging failure
      }
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
