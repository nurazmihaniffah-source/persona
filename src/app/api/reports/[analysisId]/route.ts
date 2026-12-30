import { NextResponse } from 'next/server';
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyBearerToken,
  verifyAdminRequest,
} from '@/lib/firebase/admin';
import {
  SAMPLE_EDITORIAL_ANALYSIS,
  SAMPLE_EDITORIAL_CLIENT,
  SAMPLE_EDITORIAL_CONFIDENCE,
} from '@/lib/data/sample-report';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';

export async function GET(
  req: Request,
  context: { params: Promise<{ analysisId: string }> }
) {
  const { analysisId } = await context.params;

  // Allow inspecting the clearly-labeled illustrative sample dossier at /report/sample
  if (analysisId === 'sample') {
    return NextResponse.json({
      isSample: true,
      analysisId: 'sample',
      clientName: SAMPLE_EDITORIAL_CLIENT.fullName,
      analysisDate: SAMPLE_EDITORIAL_CLIENT.analysisDate,
      packageName: SAMPLE_EDITORIAL_CLIENT.packageName,
      isUnlocked: true,
      aiAnalysis: SAMPLE_EDITORIAL_ANALYSIS,
      confidenceLevels: SAMPLE_EDITORIAL_CONFIDENCE,
    });
  }

  if (!isFirebaseAdminConfigured()) {
    if (isLocalDevMockAllowed()) {
      const devAnalysis = getLocalDevDb().analyses.get(analysisId);
      if (!devAnalysis) {
        return NextResponse.json({ error: 'Laporan lokal tidak ditemukan.' }, { status: 404 });
      }
      if (!devAnalysis.isUnlocked) {
        return NextResponse.json(
          {
            error: 'Laporan masih terkunci. Selesaikan simulasi pembayaran terlebih dahulu.',
            isUnlocked: false,
            previewTeaser: devAnalysis.previewTeaser || null,
            confidenceLevels: devAnalysis.confidenceLevels || null,
          },
          { status: 402 }
        );
      }
      return NextResponse.json({
        isSample: false,
        analysisId,
        clientName: devAnalysis.questionnaire?.personalInfo?.fullName || 'Anggota PERSONA (Dev)',
        clientEmail: devAnalysis.questionnaire?.personalInfo?.email || 'alya@persona.id',
        analysisDate: new Date(devAnalysis.createdAt).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        packageId: devAnalysis.unlockedPackageId || 'complete-style',
        isUnlocked: true,
        aiAnalysis: devAnalysis.aiAnalysis,
        confidenceLevels: devAnalysis.confidenceLevels,
      });
    }

    return NextResponse.json(
      { error: 'Firebase Admin belum dikonfigurasi pada server.' },
      { status: 503 }
    );
  }

  const authHeader = req.headers.get('authorization');
  const decoded = await verifyBearerToken(authHeader);
  if (!decoded) {
    return NextResponse.json({ error: 'Autentikasi diperlukan.' }, { status: 401 });
  }

  const isAdmin = Boolean(await verifyAdminRequest(authHeader));
  const { db } = getFirebaseAdmin();

  const analysisSnap = await db.collection('analyses').doc(analysisId).get();
  if (!analysisSnap.exists) {
    return NextResponse.json({ error: 'Laporan tidak ditemukan.' }, { status: 404 });
  }

  const data = analysisSnap.data()!;
  if (data.userId !== decoded.uid && !isAdmin) {
    return NextResponse.json({ error: 'Anda tidak memiliki izin mengakses laporan ini.' }, { status: 403 });
  }

  if (!data.isUnlocked && !isAdmin) {
    return NextResponse.json(
      {
        error: 'Laporan masih terkunci. Selesaikan pembayaran terlebih dahulu.',
        isUnlocked: false,
        previewTeaser: data.previewTeaser || null,
        confidenceLevels: data.confidenceLevels || null,
      },
      { status: 402 }
    );
  }

  const reportSnap = data.reportId
    ? await db.collection('reports').doc(data.reportId).get()
    : null;

  return NextResponse.json({
    isSample: false,
    analysisId,
    clientName: data.questionnaire?.personalInfo?.fullName || 'Anggota PERSONA',
    clientEmail: data.questionnaire?.personalInfo?.email || decoded.email,
    analysisDate: new Date(data.createdAt).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    packageId: data.unlockedPackageId || 'complete-style',
    isUnlocked: true,
    aiAnalysis: data.aiAnalysis,
    confidenceLevels: data.confidenceLevels,
    reportMeta: reportSnap?.exists ? reportSnap.data() : null,
  });
}
