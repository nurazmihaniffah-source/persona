import { NextResponse } from 'next/server';
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyBearerToken,
  verifyAdminRequest,
  checkRateLimit,
} from '@/lib/firebase/admin';
import { generatePersonaPdfReport } from '@/lib/services/pdf-generator';
import { sendReportDeliveryEmail } from '@/lib/services/email-service';
import {
  SAMPLE_EDITORIAL_ANALYSIS,
  SAMPLE_EDITORIAL_CLIENT,
  SAMPLE_EDITORIAL_CONFIDENCE,
} from '@/lib/data/sample-report';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';
import type { AIAnalysisResult, ConfidenceSummary } from '@/types/persona';

export async function GET(
  req: Request,
  context: { params: Promise<{ analysisId: string }> }
) {
  const { analysisId } = await context.params;

  // Support downloading illustrative sample PDF
  if (analysisId === 'sample') {
    const pdfBytes = await generatePersonaPdfReport({
      clientName: SAMPLE_EDITORIAL_CLIENT.fullName,
      analysisDate: SAMPLE_EDITORIAL_CLIENT.analysisDate,
      packageName: `${SAMPLE_EDITORIAL_CLIENT.packageName} (Sample)`,
      analysis: SAMPLE_EDITORIAL_ANALYSIS,
      confidence: SAMPLE_EDITORIAL_CONFIDENCE,
    });
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="PERSONA-Sample-Dossier.pdf"',
        'Cache-Control': 'private, max-age=300',
      },
    });
  }

  if (!isFirebaseAdminConfigured()) {
    if (isLocalDevMockAllowed()) {
      const devAnalysis = getLocalDevDb().analyses.get(analysisId);
      if (!devAnalysis || !devAnalysis.isUnlocked || !devAnalysis.aiAnalysis) {
        return NextResponse.json({ error: 'Laporan lokal belum terbuka.' }, { status: 402 });
      }
      const pdfBytes = await generatePersonaPdfReport({
        clientName: devAnalysis.questionnaire?.personalInfo?.fullName || 'Anggota PERSONA',
        analysisDate: new Date(devAnalysis.createdAt).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        packageName: `${devAnalysis.unlockedPackageId || 'Complete Personal Style Analysis'} (Local Dev)`,
        analysis: devAnalysis.aiAnalysis,
        confidence: devAnalysis.confidenceLevels,
      });
      return new NextResponse(Buffer.from(pdfBytes), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="PERSONA-Style-Dossier-${analysisId.slice(0, 8)}.pdf"`,
          'Cache-Control': 'private, no-store',
        },
      });
    }

    return NextResponse.json({ error: 'Server belum dikonfigurasi.' }, { status: 503 });
  }

  const authHeader = req.headers.get('authorization');
  const decoded = await verifyBearerToken(authHeader);
  if (!decoded) {
    return NextResponse.json({ error: 'Autentikasi diperlukan.' }, { status: 401 });
  }
  const isAdmin = Boolean(await verifyAdminRequest(authHeader));

  const { db, storage } = getFirebaseAdmin();
  const analysisSnap = await db.collection('analyses').doc(analysisId).get();
  if (!analysisSnap.exists) {
    return NextResponse.json({ error: 'Analisis tidak ditemukan.' }, { status: 404 });
  }

  const data = analysisSnap.data()!;
  if (data.userId !== decoded.uid && !isAdmin) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
  }
  if (!data.isUnlocked && !isAdmin) {
    return NextResponse.json({ error: 'Laporan belum dibuka.' }, { status: 402 });
  }

  // Try serving pre-generated private PDF from Firebase Storage first
  const reportId = data.reportId || `rep_${analysisId}`;
  const reportSnap = await db.collection('reports').doc(reportId).get();
  const pdfStoragePath = reportSnap.exists ? reportSnap.data()?.pdfStoragePath : null;

  if (pdfStoragePath) {
    try {
      const [fileBuffer] = await storage.bucket().file(pdfStoragePath).download();
      return new NextResponse(new Uint8Array(fileBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="PERSONA-Style-Dossier-${analysisId.slice(0, 8)}.pdf"`,
          'Cache-Control': 'private, no-store',
        },
      });
    } catch {
      // Regenerate below if missing
    }
  }

  if (!data.aiAnalysis) {
    return NextResponse.json({ error: 'Data analisis belum tersedia.' }, { status: 400 });
  }

  const pdfBytes = await generatePersonaPdfReport({
    clientName: data.questionnaire?.personalInfo?.fullName || 'Anggota PERSONA',
    analysisDate: new Date(data.createdAt).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    packageName: data.unlockedPackageId || 'Complete Personal Style Analysis',
    analysis: data.aiAnalysis as AIAnalysisResult,
    confidence: data.confidenceLevels as ConfidenceSummary | undefined,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="PERSONA-Style-Dossier-${analysisId.slice(0, 8)}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ analysisId: string }> }
) {
  const { analysisId } = await context.params;
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ error: 'Server belum dikonfigurasi.' }, { status: 503 });
  }

  const authHeader = req.headers.get('authorization');
  const decoded = await verifyBearerToken(authHeader);
  if (!decoded) {
    return NextResponse.json({ error: 'Autentikasi diperlukan.' }, { status: 401 });
  }

  const rl = await checkRateLimit(`email_pdf_${decoded.uid}`, 3, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Pengiriman email dibatasi. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const { db } = getFirebaseAdmin();
  const analysisSnap = await db.collection('analyses').doc(analysisId).get();
  if (!analysisSnap.exists) {
    return NextResponse.json({ error: 'Laporan tidak ditemukan.' }, { status: 404 });
  }

  const data = analysisSnap.data()!;
  if (data.userId !== decoded.uid) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
  }
  if (!data.isUnlocked || !data.aiAnalysis) {
    return NextResponse.json({ error: 'Laporan belum dibuka.' }, { status: 402 });
  }

  const clientName = data.questionnaire?.personalInfo?.fullName || 'Anggota PERSONA';
  const clientEmail = data.questionnaire?.personalInfo?.email || decoded.email;
  if (!clientEmail) {
    return NextResponse.json({ error: 'Alamat email tujuan tidak ditemukan.' }, { status: 400 });
  }

  const pdfBytes = await generatePersonaPdfReport({
    clientName,
    analysisDate: new Date(data.createdAt).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    packageName: data.unlockedPackageId || 'Complete Personal Style Analysis',
    analysis: data.aiAnalysis as AIAnalysisResult,
    confidence: data.confidenceLevels as ConfidenceSummary | undefined,
  });

  const emailRes = await sendReportDeliveryEmail({
    to: clientEmail,
    fullName: clientName,
    analysisId,
    packageName: data.unlockedPackageId || 'Complete Personal Style Analysis',
    subcategory: data.aiAnalysis.personalColor.subcategory,
    pdfBytes,
  });

  if (!emailRes.sent) {
    return NextResponse.json(
      { error: 'Layanan email (RESEND_API_KEY) belum dikonfigurasi pada server.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ sent: true, to: clientEmail });
}
