import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getFirebaseAdmin, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import { verifyMidtransSignature } from '@/lib/services/payment-gateway';
import { generatePersonaPdfReport } from '@/lib/services/pdf-generator';
import { sendReportDeliveryEmail } from '@/lib/services/email-service';
import type { AIAnalysisResult, ConfidenceSummary, PaymentStatus } from '@/types/persona';

function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): PaymentStatus {
  if (transactionStatus === 'capture') {
    return fraudStatus === 'challenge' ? 'pending' : 'paid';
  }
  if (transactionStatus === 'settlement') return 'paid';
  if (transactionStatus === 'pending') return 'pending';
  if (transactionStatus === 'expire') return 'expired';
  if (transactionStatus === 'refund' || transactionStatus === 'partial_refund') return 'refunded';
  return 'failed';
}

export async function POST(req: Request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 503 });
    }

    const payload = await req.json();
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
      transaction_id,
    } = payload;

    // 1. STRICT server-side SHA-512 signature verification
    const valid = verifyMidtransSignature({
      order_id: String(order_id || ''),
      status_code: String(status_code || ''),
      gross_amount: String(gross_amount || ''),
      signature_key: String(signature_key || ''),
    });

    if (!valid) {
      console.warn('Rejected Midtrans webhook with invalid signature for order:', order_id);
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 403 });
    }

    const { db, storage } = getFirebaseAdmin();
    const paymentQuery = await db
      .collection('payments')
      .where('orderId', '==', order_id)
      .limit(1)
      .get();

    if (paymentQuery.empty) {
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 });
    }

    const paymentDocRef = paymentQuery.docs[0].ref;
    const mappedStatus = mapMidtransStatus(transaction_status, fraud_status);
    const now = new Date().toISOString();

    // 2. Atomic Firestore transaction for idempotency (prevent duplicate unlocks)
    const unlockContext = await db.runTransaction(async (tx) => {
      const freshPaymentSnap = await tx.get(paymentDocRef);
      const payment = freshPaymentSnap.data()!;

      // Already processed as paid — idempotent exit
      if (payment.paymentStatus === 'paid') {
        return { alreadyProcessed: true, shouldUnlock: false, payment };
      }

      tx.update(paymentDocRef, {
        paymentStatus: mappedStatus,
        paymentMethod: payment_type || payment.paymentMethod || 'midtrans',
        transactionReference: transaction_id || payment.transactionReference,
        webhookVerifiedAt: now,
        paidAt: mappedStatus === 'paid' ? now : null,
      });

      if (mappedStatus !== 'paid') {
        return { alreadyProcessed: false, shouldUnlock: false, payment };
      }

      const reportId = `rep_${payment.analysisId}`;
      const analysisRef = db.collection('analyses').doc(payment.analysisId);
      const reportRef = db.collection('reports').doc(reportId);

      tx.update(analysisRef, {
        isUnlocked: true,
        unlockedPackageId: payment.packageId,
        reportId,
        updatedAt: now,
      });

      tx.set(reportRef, {
        reportId,
        userId: payment.userId,
        analysisId: payment.analysisId,
        paymentId: payment.paymentId,
        packageId: payment.packageId,
        reportStatus: 'unlocked',
        createdAt: now,
      });

      // Increment promo usage if promoCode was applied
      if (payment.promoCode) {
        const promoQ = await db
          .collection('promoCodes')
          .where('code', '==', payment.promoCode)
          .limit(1)
          .get();
        if (!promoQ.empty) {
          tx.update(promoQ.docs[0].ref, { usedCount: FieldValue.increment(1) });
        }
      }

      return { alreadyProcessed: false, shouldUnlock: true, payment, reportId };
    });

    // 3. Post-unlock: Generate PDF, upload privately to Firebase Storage, and email client
    if (unlockContext.shouldUnlock && unlockContext.reportId) {
      const { payment, reportId } = unlockContext;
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
            metadata: {
              cacheControl: 'private, max-age=0',
            },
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
      } catch (postErr) {
        console.error('Post-payment PDF/Email pipeline error (report still unlocked):', postErr);
      }
    }

    return NextResponse.json({ received: true, status: mappedStatus });
  } catch (err) {
    console.error('Midtrans webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
