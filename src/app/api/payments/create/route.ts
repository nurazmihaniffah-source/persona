import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyBearerToken,
  checkRateLimit,
} from '@/lib/firebase/admin';
import { createPaymentSession } from '@/lib/services/payment-gateway';
import { DEFAULT_PRICING_PACKAGES } from '@/lib/data/packages';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';
import type { PricingPackage, PromoCode } from '@/types/persona';

const createPaymentSchema = z.object({
  analysisId: z.string().min(4),
  packageId: z.string().min(2),
  promoCode: z.string().trim().max(32).optional(),
});

export async function POST(req: Request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      if (isLocalDevMockAllowed()) {
        const body = await req.json();
        const parsed = createPaymentSchema.safeParse(body);
        if (!parsed.success) {
          return NextResponse.json({ error: 'Parameter pembayaran tidak valid.' }, { status: 400 });
        }
        const { analysisId, packageId, promoCode } = parsed.data;
        const devDb = getLocalDevDb();
        const pkg =
          devDb.packages.get(packageId) ||
          DEFAULT_PRICING_PACKAGES.find((p) => p.packageId === packageId) ||
          DEFAULT_PRICING_PACKAGES[1];

        let finalAmount = pkg.price;
        let discountAmount = 0;
        let appliedCode: string | null = null;

        if (promoCode) {
          const normalized = promoCode.toUpperCase();
          const promo = Array.from(devDb.promoCodes.values()).find(
            (p) => p.code === normalized && p.isActive
          );
          if (!promo) {
            return NextResponse.json(
              { error: 'Kode promo tidak valid (di mode lokal coba: PERSONA20).' },
              { status: 400 }
            );
          }
          discountAmount =
            promo.discountType === 'percentage'
              ? Math.round((pkg.price * promo.discountValue) / 100)
              : promo.discountValue;
          finalAmount = Math.max(10000, pkg.price - discountAmount);
          appliedCode = normalized;
        }

        const orderId = `DEV-PRS-${Date.now()}`;
        const paymentId = `dev_pay_${Date.now()}`;
        const now = new Date().toISOString();
        devDb.payments.set(paymentId, {
          paymentId,
          orderId,
          userId: 'dev-demo-user',
          analysisId,
          packageId: pkg.packageId,
          packageName: pkg.packageName,
          amount: finalAmount,
          discountAmount,
          promoCode: appliedCode,
          currency: 'IDR',
          paymentStatus: 'pending',
          paymentGateway: 'midtrans',
          checkoutUrl: `/checkout/${analysisId}?dev_sandbox=1&order_id=${orderId}&amount=${finalAmount}`,
          createdAt: now,
          paidAt: null,
        });

        return NextResponse.json({
          paymentId,
          orderId,
          gateway: 'midtrans',
          devSimulated: true,
          checkoutUrl: `/checkout/${analysisId}?dev_sandbox=1&order_id=${orderId}&amount=${finalAmount}`,
          amount: finalAmount,
          discountAmount,
        });
      }

      return NextResponse.json(
        {
          error:
            'Firebase Admin belum dikonfigurasi pada server. Pembayaran produksi memerlukan Firestore & Midtrans/Xendit aktif.',
        },
        { status: 503 }
      );
    }

    const decoded = await verifyBearerToken(req.headers.get('authorization'));
    if (!decoded) {
      return NextResponse.json({ error: 'Autentikasi diperlukan.' }, { status: 401 });
    }

    const rl = await checkRateLimit(`pay_${decoded.uid}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan checkout. Coba lagi dalam ${rl.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = createPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Parameter pembayaran tidak valid.' }, { status: 400 });
    }

    const { analysisId, packageId, promoCode } = parsed.data;
    const { db } = getFirebaseAdmin();

    // 1. Verify analysis ownership and prevent duplicate payment if already unlocked
    const analysisSnap = await db.collection('analyses').doc(analysisId).get();
    if (!analysisSnap.exists) {
      return NextResponse.json({ error: 'Analisis tidak ditemukan.' }, { status: 404 });
    }
    const analysisData = analysisSnap.data()!;
    if (analysisData.userId !== decoded.uid) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }
    if (analysisData.isUnlocked) {
      return NextResponse.json(
        { error: 'Laporan untuk analisis ini sudah terbuka dan dibayar.' },
        { status: 409 }
      );
    }

    // Check if an already paid transaction exists
    const existingPaid = await db
      .collection('payments')
      .where('analysisId', '==', analysisId)
      .where('paymentStatus', '==', 'paid')
      .limit(1)
      .get();

    if (!existingPaid.empty) {
      return NextResponse.json(
        { error: 'Transaksi sukses untuk analisis ini sudah tercatat.' },
        { status: 409 }
      );
    }

    // 2. Look up authoritative package pricing server-side (never trust client price!)
    let selectedPkg: PricingPackage | undefined;
    const pkgSnap = await db.collection('packages').doc(packageId).get();
    if (pkgSnap.exists && pkgSnap.data()?.isActive) {
      selectedPkg = pkgSnap.data() as PricingPackage;
    } else {
      selectedPkg = DEFAULT_PRICING_PACKAGES.find(
        (p) => p.packageId === packageId && p.isActive
      );
    }

    if (!selectedPkg) {
      return NextResponse.json({ error: 'Paket harga tidak ditemukan atau tidak aktif.' }, { status: 404 });
    }

    // 3. Validate optional promo code server-side
    let finalAmount = selectedPkg.price;
    let discountAmount = 0;
    let appliedCode: string | null = null;

    if (promoCode) {
      const normalized = promoCode.toUpperCase();
      const promoSnap = await db
        .collection('promoCodes')
        .where('code', '==', normalized)
        .where('isActive', '==', true)
        .limit(1)
        .get();

      if (promoSnap.empty) {
        return NextResponse.json({ error: 'Kode promo tidak valid atau sudah tidak aktif.' }, { status: 400 });
      }

      const promo = promoSnap.docs[0].data() as PromoCode;
      if (promo.expiresAt && new Date(promo.expiresAt).getTime() < Date.now()) {
        return NextResponse.json({ error: 'Kode promo telah kedaluwarsa.' }, { status: 400 });
      }
      if (promo.maxUses > 0 && promo.usedCount >= promo.maxUses) {
        return NextResponse.json({ error: 'Kuota penggunaan kode promo telah habis.' }, { status: 400 });
      }
      if (promo.minAmount && selectedPkg.price < promo.minAmount) {
        return NextResponse.json(
          { error: 'Nominal paket belum memenuhi syarat minimum kode promo.' },
          { status: 400 }
        );
      }

      discountAmount =
        promo.discountType === 'percentage'
          ? Math.round((selectedPkg.price * promo.discountValue) / 100)
          : promo.discountValue;

      finalAmount = Math.max(10000, selectedPkg.price - discountAmount);
      appliedCode = normalized;
    }

    // 4. Create checkout session on Midtrans or Xendit
    const orderId = `PRS-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const paymentId = `pay_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    const customerName =
      analysisData.questionnaire?.personalInfo?.fullName || decoded.name || 'Klien PERSONA';
    const customerEmail =
      analysisData.questionnaire?.personalInfo?.email || decoded.email || '';

    const session = await createPaymentSession({
      orderId,
      amount: finalAmount,
      packageName: selectedPkg.packageName,
      customerName,
      customerEmail,
      analysisId,
    });

    // 5. Persist pending payment record in Firestore
    const now = new Date().toISOString();
    await db.collection('payments').doc(paymentId).set({
      paymentId,
      orderId,
      userId: decoded.uid,
      analysisId,
      packageId: selectedPkg.packageId,
      packageName: selectedPkg.packageName,
      amount: finalAmount,
      discountAmount,
      promoCode: appliedCode,
      currency: 'IDR',
      paymentStatus: 'pending',
      paymentGateway: session.gateway,
      transactionReference: session.transactionReference,
      checkoutUrl: session.checkoutUrl,
      snapToken: session.snapToken || null,
      createdAt: now,
      paidAt: null,
    });

    return NextResponse.json({
      paymentId,
      orderId,
      gateway: session.gateway,
      checkoutUrl: session.checkoutUrl,
      snapToken: session.snapToken,
      amount: finalAmount,
      discountAmount,
    });
  } catch (err) {
    console.error('Create payment error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal membuat sesi pembayaran.' },
      { status: 500 }
    );
  }
}
