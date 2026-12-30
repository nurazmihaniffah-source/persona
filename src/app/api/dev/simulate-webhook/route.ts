import { NextResponse } from 'next/server';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';

/**
 * DEV-ONLY ROUTE: Simulates a verified Midtrans/Xendit webhook locally on localhost.
 * STRICTLY disabled (returns 404) in production!
 */
export async function POST(req: Request) {
  if (!isLocalDevMockAllowed()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const orderId = String(body.orderId || '');
  const analysisId = String(body.analysisId || '');
  const method = String(body.paymentMethod || 'qris_dev_sandbox');

  const db = getLocalDevDb();
  const now = new Date().toISOString();

  let targetPayment = Array.from(db.payments.values()).find(
    (p) => (orderId && p.orderId === orderId) || (analysisId && p.analysisId === analysisId)
  );

  if (!targetPayment && analysisId) {
    const paymentId = `dev_pay_${Date.now()}`;
    targetPayment = {
      paymentId,
      orderId: orderId || `DEV-PRS-${Date.now()}`,
      userId: 'dev-demo-user',
      analysisId,
      packageId: 'complete-style',
      packageName: 'Complete Personal Style Analysis',
      amount: 249000,
      currency: 'IDR',
      paymentStatus: 'paid',
      paymentGateway: 'midtrans',
      paymentMethod: method,
      webhookVerifiedAt: now,
      createdAt: now,
      paidAt: now,
    };
    db.payments.set(paymentId, targetPayment);
  } else if (targetPayment) {
    targetPayment.paymentStatus = 'paid';
    targetPayment.paymentMethod = method;
    targetPayment.webhookVerifiedAt = now;
    targetPayment.paidAt = now;
    db.payments.set(targetPayment.paymentId, targetPayment);
  }

  const targetAnalysisId = targetPayment?.analysisId || analysisId;
  const analysis = db.analyses.get(targetAnalysisId);
  if (analysis) {
    analysis.isUnlocked = true;
    analysis.unlockedPackageId = targetPayment?.packageId || 'complete-style';
    analysis.reportId = `rep_${targetAnalysisId}`;
    analysis.updatedAt = now;
    db.analyses.set(targetAnalysisId, analysis);
  }

  return NextResponse.json({
    ok: true,
    devSimulated: true,
    analysisId: targetAnalysisId,
    reportUrl: `/report/${targetAnalysisId}`,
  });
}
