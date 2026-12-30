import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from '@/lib/firebase/admin';
import { sendMemberCredentialsEmail } from '@/lib/services/email-service';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';
import type { MembershipOrder, RegistrationPaymentConfig } from '@/types/persona';

function generateUsername(fullName: string): string {
  const base = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 14) || 'member';
  const suffix = crypto.randomInt(100, 999);
  return `${base}${suffix}`;
}

function generateTempPassword(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len: number) =>
    Array.from({ length: len }, () => alphabet[crypto.randomInt(0, alphabet.length)]).join('');
  return `PRS-${part(4)}-${part(4)}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, payload } = body as { action?: string; payload?: Record<string, unknown> };
    const now = new Date().toISOString();

    // ===================== LOCALHOST DEV MODE =====================
    if (!isFirebaseAdminConfigured()) {
      if (!isLocalDevMockAllowed()) {
        return NextResponse.json({ error: 'Firebase Admin belum dikonfigurasi.' }, { status: 503 });
      }

      const devDb = getLocalDevDb();

      if (action === 'update_registration_config' && payload) {
        devDb.registrationConfig = {
          ...devDb.registrationConfig,
          ...(payload as unknown as Partial<RegistrationPaymentConfig>),
          updatedAt: now,
        };
        return NextResponse.json({ ok: true, config: devDb.registrationConfig });
      }

      if (action === 'approve_membership' && payload?.orderId) {
        const orderId = String(payload.orderId);
        const order = devDb.membershipOrders.get(orderId);
        if (!order) {
          return NextResponse.json({ error: 'Order pendaftaran tidak ditemukan.' }, { status: 404 });
        }

        const username = generateUsername(order.fullName);
        const temporaryPassword = generateTempPassword();
        const uid = `dev_member_${Date.now().toString(36)}`;

        devDb.users.set(uid, {
          uid,
          username,
          fullName: order.fullName,
          email: order.email,
          whatsapp: order.whatsapp,
          role: 'user',
          membershipStatus: 'active',
          membershipOrderId: orderId,
          mustChangePassword: true,
          preferredLocale: 'id',
          createdAt: now,
        });

        devDb.localCredentials.set(uid, {
          uid,
          username,
          email: order.email,
          password: temporaryPassword,
          mustChangePassword: true,
        });

        order.status = 'approved';
        order.issuedUsername = username;
        order.issuedUserId = uid;
        order.verifiedByAdminEmail = 'admin@persona.id';
        order.verifiedAt = now;
        devDb.membershipOrders.set(orderId, order);

        // Also record as paid revenue in dev payments
        devDb.payments.set(`pay_${orderId}`, {
          paymentId: `pay_${orderId}`,
          orderId,
          userId: uid,
          analysisId: 'membership',
          packageId: 'membership-registration',
          packageName: devDb.registrationConfig.membershipName,
          amount: order.amount,
          currency: 'IDR',
          paymentStatus: 'paid',
          paymentGateway: 'midtrans',
          paymentMethod: order.paymentMethod,
          webhookVerifiedAt: now,
          createdAt: order.createdAt,
          paidAt: now,
        });

        return NextResponse.json({
          ok: true,
          devSimulated: true,
          orderId,
          issuedUsername: username,
          issuedEmail: order.email,
          temporaryPassword,
          emailSent: false,
        });
      }

      if (action === 'reject_membership' && payload?.orderId) {
        const order = devDb.membershipOrders.get(String(payload.orderId));
        if (!order) {
          return NextResponse.json({ error: 'Order tidak ditemukan.' }, { status: 404 });
        }
        order.status = 'rejected';
        order.rejectionReason = String(payload.reason || 'Bukti pembayaran tidak valid.');
        order.verifiedAt = now;
        devDb.membershipOrders.set(order.orderId, order);
        return NextResponse.json({ ok: true });
      }

      return NextResponse.json({ error: 'Aksi tidak dikenal.' }, { status: 400 });
    }

    // ===================== PRODUCTION MODE =====================
    const adminUser = await verifyAdminRequest(req.headers.get('authorization'));
    if (!adminUser) {
      return NextResponse.json({ error: 'Akses khusus Administrator PERSONA.' }, { status: 403 });
    }

    const { db, auth } = getFirebaseAdmin();

    if (action === 'update_registration_config' && payload) {
      await db
        .collection('siteContent')
        .doc('registrationPayment')
        .set({ ...payload, updatedAt: now }, { merge: true });
      return NextResponse.json({ ok: true });
    }

    if (action === 'approve_membership' && payload?.orderId) {
      const orderId = String(payload.orderId);
      const orderRef = db.collection('membershipOrders').doc(orderId);
      const orderSnap = await orderRef.get();

      if (!orderSnap.exists) {
        return NextResponse.json({ error: 'Order pendaftaran tidak ditemukan.' }, { status: 404 });
      }

      const order = orderSnap.data() as MembershipOrder;
      const username = order.issuedUsername || generateUsername(order.fullName);
      const temporaryPassword = generateTempPassword();

      // Create or update Firebase Auth account with the temporary password
      let uid: string;
      try {
        const existing = await auth.getUserByEmail(order.email);
        uid = existing.uid;
        await auth.updateUser(uid, {
          password: temporaryPassword,
          displayName: order.fullName,
        });
      } catch {
        const created = await auth.createUser({
          email: order.email,
          password: temporaryPassword,
          displayName: order.fullName,
          emailVerified: true,
        });
        uid = created.uid;
      }

      // Activate membership on Firestore user profile
      await db
        .collection('users')
        .doc(uid)
        .set(
          {
            uid,
            username,
            fullName: order.fullName,
            email: order.email,
            whatsapp: order.whatsapp || '',
            role: 'user',
            membershipStatus: 'active',
            membershipOrderId: orderId,
            mustChangePassword: true,
            preferredLocale: 'id',
            createdAt: now,
            updatedAt: now,
          },
          { merge: true }
        );

      // Update order & record revenue payment entry
      await orderRef.update({
        status: 'approved',
        issuedUsername: username,
        issuedUserId: uid,
        verifiedByAdminEmail: adminUser.email || adminUser.uid,
        verifiedAt: now,
      });

      await db.collection('payments').doc(`pay_${orderId}`).set({
        paymentId: `pay_${orderId}`,
        orderId,
        userId: uid,
        analysisId: 'membership',
        packageId: 'membership-registration',
        packageName: 'Pendaftaran Member PERSONA',
        amount: order.amount,
        currency: 'IDR',
        paymentStatus: 'paid',
        paymentGateway: 'midtrans',
        paymentMethod: order.paymentMethod,
        webhookVerifiedAt: now,
        createdAt: order.createdAt,
        paidAt: now,
      });

      // Send reply email with Username & Temporary Password!
      const emailRes = await sendMemberCredentialsEmail({
        to: order.email,
        fullName: order.fullName,
        orderId,
        username,
        temporaryPassword,
      }).catch(() => ({ sent: false }));

      return NextResponse.json({
        ok: true,
        orderId,
        issuedUsername: username,
        issuedEmail: order.email,
        temporaryPassword,
        emailSent: Boolean(emailRes.sent),
      });
    }

    if (action === 'reject_membership' && payload?.orderId) {
      const orderId = String(payload.orderId);
      await db.collection('membershipOrders').doc(orderId).update({
        status: 'rejected',
        rejectionReason: String(payload.reason || 'Bukti pembayaran tidak sesuai.'),
        verifiedByAdminEmail: adminUser.email || adminUser.uid,
        verifiedAt: now,
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Aksi admin tidak dikenal.' }, { status: 400 });
  } catch (err) {
    console.error('Admin membership API error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memproses permintaan admin.' },
      { status: 500 }
    );
  }
}
