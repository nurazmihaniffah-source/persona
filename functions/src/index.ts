import * as crypto from 'crypto';
import { onRequest } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { setGlobalOptions } from 'firebase-functions/v2/options';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { GoogleGenAI } from '@google/genai';
import { Resend } from 'resend';

initializeApp();

// Deploy in Jakarta (asia-southeast2) for lowest latency in Indonesia
setGlobalOptions({
  region: 'asia-southeast2',
  maxInstances: 10,
  timeoutSeconds: 120,
  memory: '1GiB',
});

const db = getFirestore();
const storage = getStorage();

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.startsWith('re_xxx')) return null;
  return new Resend(key);
}

/**
 * 1. Firestore Trigger: Send welcome registration email whenever a new user profile is created.
 */
export const onUserProfileCreated = onDocumentCreated('users/{userId}', async (event) => {
  const userData = event.data?.data();
  if (!userData?.email) return;

  const resend = getResend();
  if (!resend) return;

  const appUrl = process.env.APP_URL || 'https://persona.id';
  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'PERSONA Atelier <atelier@persona.id>',
    to: userData.email,
    subject: 'Selamat Datang di PERSONA — Temukan Warnamu. Definisikan Gayamu.',
    html: `<p>Halo ${userData.fullName || 'Anggota PERSONA'},</p>
      <p>Selamat datang di PERSONA Atelier. Anda kini dapat mulai mengunggah foto ber-pencahayaan alami dan melengkapi kuesioner gaya personal Anda.</p>
      <p><a href="${appUrl}/analyze">Mulai Analisis Personal</a></p>`,
  });
});

/**
 * 2. HTTPS Function: Authenticated Gemini Vision analysis worker.
 */
export const analyzePersonalStyle = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const startTime = Date.now();
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing Bearer token' });
      return;
    }
    const decoded = await getAuth().verifyIdToken(authHeader.slice(7));
    const { analysisId } = req.body as { analysisId?: string };

    if (!analysisId) {
      res.status(400).json({ error: 'analysisId is required' });
      return;
    }

    const analysisRef = db.collection('analyses').doc(analysisId);
    const snap = await analysisRef.get();
    if (!snap.exists || snap.data()?.userId !== decoded.uid) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const analysisDoc = snap.data()!;
    const photoRefs = analysisDoc.photoReferences || {};
    const bucket = storage.bucket();
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    for (const [slot, refData] of Object.entries(photoRefs) as Array<[string, { storagePath?: string; mimeType?: string }]>) {
      if (!refData?.storagePath || !refData.storagePath.startsWith(`users/${decoded.uid}/`)) {
        continue;
      }
      const [buffer] = await bucket.file(refData.storagePath).download();
      parts.push({ text: `Slot foto: ${slot}` });
      parts.push({
        inlineData: {
          mimeType: refData.mimeType || 'image/jpeg',
          data: buffer.toString('base64'),
        },
      });
    }

    if (parts.length === 0) {
      res.status(400).json({ error: 'No valid photos found in Firebase Storage' });
      return;
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured' });
      return;
    }

    const ai = new GoogleGenAI({ apiKey: geminiKey });
    parts.push({
      text: `Analisis kuesioner & foto klien berikut dalam Bahasa Indonesia dan kembalikan JSON lengkap sesuai standar PERSONA:\n${JSON.stringify(analysisDoc.questionnaire)}`,
    });

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: [{ role: 'user', parts }],
      config: { responseMimeType: 'application/json', temperature: 0.4 },
    });

    const parsed = JSON.parse(response.text || '{}');
    const needsBetterPhoto = Boolean(parsed.confidenceLevels?.needsBetterPhoto);

    await analysisRef.set(
      {
        analysisStatus: needsBetterPhoto ? 'needs_better_photo' : 'completed',
        confidenceLevels: parsed.confidenceLevels || null,
        aiAnalysis: needsBetterPhoto ? null : parsed.aiAnalysis || null,
        isUnlocked: false,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    await db.collection('aiLogs').add({
      logId: `log_${Date.now()}`,
      analysisId,
      userId: decoded.uid,
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      status: needsBetterPhoto ? 'needs_better_photo' : 'success',
      durationMs: Date.now() - startTime,
      createdAt: new Date().toISOString(),
    });

    res.status(200).json({
      status: needsBetterPhoto ? 'needs_better_photo' : 'completed',
      confidenceLevels: parsed.confidenceLevels,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal analysis error';
    await db.collection('aiLogs').add({
      logId: `log_${Date.now()}`,
      analysisId: req.body?.analysisId || 'unknown',
      userId: 'system',
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      status: 'failed',
      durationMs: Date.now() - startTime,
      errorMessage: message,
      createdAt: new Date().toISOString(),
    });
    res.status(500).json({ error: message });
  }
});

/**
 * 3. HTTPS Function: Signed Midtrans Payment Webhook (server-verified report unlock).
 */
export const midtransPaymentWebhook = onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const {
    order_id,
    status_code,
    gross_amount,
    signature_key,
    transaction_status,
    fraud_status,
    payment_type,
  } = req.body || {};

  const serverKey = process.env.MIDTRANS_SERVER_KEY || '';
  const expected = crypto
    .createHash('sha512')
    .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
    .digest('hex');

  const valid =
    Boolean(serverKey && signature_key) &&
    expected.length === String(signature_key).length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(signature_key)));

  if (!valid) {
    res.status(403).json({ error: 'Invalid Midtrans signature' });
    return;
  }

  const paymentQ = await db
    .collection('payments')
    .where('orderId', '==', order_id)
    .limit(1)
    .get();

  if (paymentQ.empty) {
    res.status(404).json({ error: 'Payment not found' });
    return;
  }

  const isPaid =
    transaction_status === 'settlement' ||
    (transaction_status === 'capture' && fraud_status !== 'challenge');

  const mappedStatus = isPaid
    ? 'paid'
    : transaction_status === 'pending'
      ? 'pending'
      : transaction_status === 'expire'
        ? 'expired'
        : 'failed';

  const now = new Date().toISOString();
  const paymentRef = paymentQ.docs[0].ref;

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(paymentRef);
    const payment = snap.data()!;
    if (payment.paymentStatus === 'paid') return; // Idempotency guard

    tx.update(paymentRef, {
      paymentStatus: mappedStatus,
      paymentMethod: payment_type || 'midtrans',
      webhookVerifiedAt: now,
      paidAt: isPaid ? now : null,
    });

    if (isPaid) {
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
    }
  });

  res.status(200).json({ received: true, status: mappedStatus });
});
