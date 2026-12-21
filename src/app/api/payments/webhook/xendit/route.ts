import { NextResponse } from 'next/server';
import { getFirebaseAdmin, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import { verifyXenditCallbackToken } from '@/lib/services/payment-gateway';
import { generatePersonaPdfReport } from '@/lib/services/pdf-generator';
import { sendReportDeliveryEmail } from '@/lib/services/email-service';
import type { AIAnalysisResult, ConfidenceSummary, PaymentStatus } from '@/types/persona';

export async function POST(req: Request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 503 });
    }

    const token = req.headers.get('x-callback-token');
    if (!verifyXenditCallbackToken(token)) {
      return NextResponse.json({ error: 'Invalid Xendit callback token' }, { status: 403 });
    }

    const payload = await req.json();
    const orderId = String(payload.external_id || '');
    const rawStatus = String(payload.status || '').toUpperCase();

    let mappedStatus: PaymentStatus = 'pending';
    if (rawStatus === 'PAID' || rawStatus === 'SETTLED') mappedStatus = 'paid';
    else if (rawStatus === 'EXPIRED') mappedStatus = 'expired';
    else if (rawStatus === 'FAILED') mappedStatus = 'failed';

    const { db, storage } = getFirebaseAdmin();
    const paymentQuery = await db
      .collection('payments')
      .where('orderId', '==', orderId)
      .limit(1)
      .get();

    if (paymentQuery.empty) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    const paymentRef = paymentQuery.docs[0].ref;
    const now = new Date().toISOString();

    const unlockResult = await db.runTransaction(async (tx) => {
      const snap = await tx.get(paymentRef);
      const payment = snap.data()!;
      if (payment.paymentStatus === 'paid') {
        return { shouldUnlock: false, payment };
      }

      tx.update(paymentRef, {
        paymentStatus: mappedStatus,
        paymentMethod: payload.payment_channel || payload.payment_method || 'xendit',
        webhookVerifiedAt: now,
        paidAt: mappedStatus === 'paid' ? now : null,
      });

      if (mappedStatus !== 'paid') {
        return { shouldUnlock: false, payment };
      }

      const reportId = `rep_${payment.analysisId}`;
      tx.update(db.collection('analyses').doc(payment.analysisId), {
        isUnlocked: true,
        unlockedPackageId: payment.packageId,
        reportId,
        updatedAt: now,
      });
      tx.set(db.collection('reports').doc(reportId), {
        reportId,
        userId: payment.userId,
        analysisId: payment.analysisId,
        paymentId: payment.paymentId,
        packageId: payment.packageId,
        reportStatus: 'unlocked',
        createdAt: now,
      });

      return { shouldUnlock: true, payment, reportId };
    });

    if (unlockResult.shouldUnlock && unlockResult.reportId) {
      const { payment, reportId } = unlockResult;
      try {
        const analysisSnap = await db.collection('analyses').doc(payment.analysisId).get();
        const analysisDoc = analysisSnap.data();
        if (analysisDoc?.aiAnalysis) {
          const clientName =
            analysisDoc.questionnaire?.personalInfo?.fullName || 'Anggota PERSONA';
          const clientEmail = analysisDoc.questionnaire?.personalInfo?.email;

          const pdfBytes = await generatePersonaPdfReport({
            clientName,
            analysisDate: new Date().toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
            packageName: payment.packageName,
            analysis: analysisDoc.aiAnalysis as AIAnalysisResult,
            confidence: analysisDoc.confidenceLevels as ConfidenceSummary | undefined,
          });

          const pdfPath = `reports/${payment.userId}/${reportId}.pdf`;
          await storage.bucket().file(pdfPath).save(Buffer.from(pdfBytes), {
            contentType: 'application/pdf',
          });

          await db.collection('reports').doc(reportId).update({
            pdfStoragePath: pdfPath,
            reportStatus: 'ready',
            emailedAt: clientEmail ? new Date().toISOString() : null,
          });

          if (clientEmail) {
            await sendReportDeliveryEmail({
              to: clientEmail,
              fullName: clientName,
              analysisId: payment.analysisId,
              packageName: payment.packageName,
              subcategory: analysisDoc.aiAnalysis.personalColor.subcategory,
              pdfBytes,
            });
          }
        }
      } catch (e) {
        console.error('Xendit post-unlock pipeline error:', e);
      }
    }

    return NextResponse.json({ received: true, status: mappedStatus });
  } catch (err) {
    console.error('Xendit webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
