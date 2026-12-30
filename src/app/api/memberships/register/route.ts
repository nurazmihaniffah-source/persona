import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getFirebaseAdmin, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import { DEFAULT_REGISTRATION_CONFIG } from '@/lib/data/registration-config';
import { formatIDR } from '@/lib/data/packages';
import { sendPaymentReceivedEmail } from '@/lib/services/email-service';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';
import type { MembershipOrder, RegistrationPaymentConfig } from '@/types/persona';

const registerMemberSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  whatsapp: z.string().max(32).optional(),
  paymentMethod: z.enum(['qris', 'bank_transfer']),
  selectedBank: z.string().max(120).optional(),
  proofImageDataUrl: z.string().min(30),
  quickAnalysisSeason: z.string().max(60).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Mohon lengkapi nama, email valid, metode pembayaran, dan unggah bukti bayar.' },
        { status: 400 }
      );
    }

    const { fullName, email, whatsapp, paymentMethod, selectedBank, proofImageDataUrl, quickAnalysisSeason } =
      parsed.data;

    if (proofImageDataUrl.length > 6 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Ukuran bukti pembayaran terlalu besar (maks. 4 MB).' },
        { status: 400 }
      );
    }

    const orderId = `MEM-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;
    const now = new Date().toISOString();

    let config: RegistrationPaymentConfig = DEFAULT_REGISTRATION_CONFIG;

    if (!isFirebaseAdminConfigured()) {
      if (!isLocalDevMockAllowed()) {
        return NextResponse.json(
          { error: 'Firebase Admin belum dikonfigurasi pada server.' },
          { status: 503 }
        );
      }

      const devDb = getLocalDevDb();
      config = devDb.registrationConfig;

      const order: MembershipOrder = {
        orderId,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        whatsapp: whatsapp?.trim() || '',
        paymentMethod,
        selectedBank: selectedBank || (paymentMethod === 'qris' ? config.qrisMerchantName : ''),
        amount: config.membershipPrice,
        proofImageDataUrl,
        quickAnalysisSeason,
        status: 'pending_verification',
        createdAt: now,
        verifiedAt: null,
      };
      devDb.membershipOrders.set(orderId, order);

      return NextResponse.json({
        ok: true,
        devSimulated: true,
        orderId,
        amount: order.amount,
        emailSent: false,
        confirmationMessage: config.confirmationNote,
      });
    }

    const { db } = getFirebaseAdmin();
    const cfgSnap = await db.collection('siteContent').doc('registrationPayment').get();
    if (cfgSnap.exists) {
      config = { ...DEFAULT_REGISTRATION_CONFIG, ...(cfgSnap.data() as Partial<RegistrationPaymentConfig>) };
    }

    const order: MembershipOrder = {
      orderId,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      whatsapp: whatsapp?.trim() || '',
      paymentMethod,
      selectedBank: selectedBank || (paymentMethod === 'qris' ? config.qrisMerchantName : ''),
      amount: config.membershipPrice,
      proofImageDataUrl,
      quickAnalysisSeason,
      status: 'pending_verification',
      createdAt: now,
      verifiedAt: null,
    };

    await db.collection('membershipOrders').doc(orderId).set(order);

    const emailRes = await sendPaymentReceivedEmail({
      to: order.email,
      fullName: order.fullName,
      orderId,
      amountFormatted: formatIDR(order.amount),
      paymentMethodLabel:
        paymentMethod === 'qris'
          ? `QRIS (${config.qrisMerchantName})`
          : `Transfer Bank (${order.selectedBank || 'Rekening PERSONA'})`,
      confirmationNote: config.confirmationNote,
    }).catch(() => ({ sent: false }));

    return NextResponse.json({
      ok: true,
      orderId,
      amount: order.amount,
      emailSent: Boolean(emailRes.sent),
      confirmationMessage: config.confirmationNote,
    });
  } catch (err) {
    console.error('Membership registration error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal mengirim pendaftaran member.' },
      { status: 500 }
    );
  }
}
