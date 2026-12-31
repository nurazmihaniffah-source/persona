import { NextResponse } from 'next/server';
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from '@/lib/firebase/admin';
import { DEFAULT_PRICING_PACKAGES } from '@/lib/data/packages';
import { DEFAULT_REGISTRATION_CONFIG } from '@/lib/data/registration-config';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';

export async function GET(req: Request) {
  if (!isFirebaseAdminConfigured()) {
    if (isLocalDevMockAllowed()) {
      const devDb = getLocalDevDb();
      const payments = Array.from(devDb.payments.values());
      const membershipOrders = Array.from(devDb.membershipOrders.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      const analyses = Array.from(devDb.analyses.values()).map((a) => ({
        analysisId: a.analysisId,
        userId: a.userId,
        clientName: a.questionnaire?.personalInfo?.fullName || 'Anggota (Dev)',
        analysisStatus: a.analysisStatus,
        isUnlocked: Boolean(a.isUnlocked),
        season: a.aiAnalysis?.personalColor?.subcategory || '-',
        errorMessage: a.errorMessage || null,
        createdAt: a.createdAt,
      }));
      const totalRevenue = payments
        .filter((p) => p.paymentStatus === 'paid')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      return NextResponse.json({
        devMode: true,
        metrics: {
          totalUsers: devDb.users.size,
          totalAnalyses: analyses.length,
          totalRevenue,
          paidTransactions: payments.filter((p) => p.paymentStatus === 'paid').length,
          pendingMemberships: membershipOrders.filter((m) => m.status === 'pending_verification').length,
          failedAiRuns: devDb.aiLogs.filter((l) => l.status === 'failed').length,
        },
        users: Array.from(devDb.users.values()),
        analyses,
        payments,
        membershipOrders,
        registrationConfig: devDb.registrationConfig,
        reports: [],
        packages: Array.from(devDb.packages.values()),
        promoCodes: Array.from(devDb.promoCodes.values()),
        aiLogs: devDb.aiLogs,
        siteContent: devDb.siteContent,
      });
    }

    return NextResponse.json(
      { error: 'Firebase Admin belum dikonfigurasi pada server.' },
      { status: 503 }
    );
  }

  try {
    const adminUser = await verifyAdminRequest(req.headers.get('authorization'));
    if (!adminUser) {
      return NextResponse.json(
        { error: 'Akses ditolak. Halaman ini khusus Administrator PERSONA.' },
        { status: 403 }
      );
    }

    const { db } = getFirebaseAdmin();

    const safeList = async (col: string, orderField: string, dir: 'asc' | 'desc', lim: number) => {
      try {
        const snap = await db.collection(col).orderBy(orderField, dir).limit(lim).get();
        return snap.docs.map((d) => d.data());
      } catch {
        const snap = await db.collection(col).limit(lim).get();
        return snap.docs.map((d) => d.data());
      }
    };

    const [
      users,
      rawAnalyses,
      payments,
      reports,
      packagesList,
      promoCodes,
      aiLogs,
      contentSnap,
      regConfigSnap,
      membershipOrders,
    ] = await Promise.all([
      safeList('users', 'createdAt', 'desc', 100),
      safeList('analyses', 'createdAt', 'desc', 100),
      safeList('payments', 'createdAt', 'desc', 100),
      safeList('reports', 'createdAt', 'desc', 100),
      safeList('packages', 'sortOrder', 'asc', 50),
      safeList('promoCodes', 'createdAt', 'desc', 50),
      safeList('aiLogs', 'createdAt', 'desc', 50),
      db.collection('siteContent').doc('landing').get(),
      db.collection('siteContent').doc('registrationPayment').get(),
      safeList('membershipOrders', 'createdAt', 'desc', 100),
    ]);

    const totalRevenue = payments
      .filter((p) => p.paymentStatus === 'paid')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const analyses = rawAnalyses.map((data) => ({
      analysisId: data.analysisId,
      userId: data.userId,
      clientName: data.questionnaire?.personalInfo?.fullName || 'Unknown',
      analysisStatus: data.analysisStatus,
      isUnlocked: Boolean(data.isUnlocked),
      season: data.aiAnalysis?.personalColor?.subcategory || '-',
      errorMessage: data.errorMessage || null,
      createdAt: data.createdAt,
    }));

    return NextResponse.json({
      metrics: {
        totalUsers: users.length,
        totalAnalyses: analyses.length,
        totalRevenue,
        paidTransactions: payments.filter((p) => p.paymentStatus === 'paid').length,
        pendingMemberships: membershipOrders.filter((m) => m.status === 'pending_verification').length,
        failedAiRuns: aiLogs.filter((d) => d.status === 'failed').length,
      },
      users,
      analyses,
      payments,
      membershipOrders,
      registrationConfig: regConfigSnap.exists
        ? { ...DEFAULT_REGISTRATION_CONFIG, ...regConfigSnap.data() }
        : DEFAULT_REGISTRATION_CONFIG,
      reports,
      packages: packagesList.length === 0 ? DEFAULT_PRICING_PACKAGES : packagesList,
      promoCodes,
      aiLogs,
      siteContent: contentSnap.exists ? contentSnap.data() : null,
    });
  } catch (err) {
    console.error('Admin overview GET error:', err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Gagal memuat data admin dari Firestore: ${err.message}`
            : 'Gagal memuat data admin.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!isFirebaseAdminConfigured()) {
    if (isLocalDevMockAllowed()) {
      const { action, payload } = await req.json();
      const devDb = getLocalDevDb();
      const now = new Date().toISOString();

      if (action === 'upsert_package' && payload?.packageId) {
        devDb.packages.set(payload.packageId, { ...payload });
        return NextResponse.json({ ok: true });
      }
      if (action === 'seed_default_packages') {
        for (const pkg of DEFAULT_PRICING_PACKAGES) {
          devDb.packages.set(pkg.packageId, { ...pkg });
        }
        return NextResponse.json({ ok: true });
      }
      if (action === 'upsert_promo' && payload?.code) {
        const code = String(payload.code).trim().toUpperCase();
        const codeId = payload.codeId || `promo_${code.toLowerCase()}`;
        devDb.promoCodes.set(codeId, {
          codeId,
          code,
          discountType: payload.discountType === 'fixed' ? 'fixed' : 'percentage',
          discountValue: Number(payload.discountValue || 10),
          maxUses: Number(payload.maxUses || 100),
          usedCount: Number(payload.usedCount || 0),
          minAmount: Number(payload.minAmount || 0),
          expiresAt: payload.expiresAt || null,
          isActive: payload.isActive !== false,
          createdAt: payload.createdAt || now,
        });
        return NextResponse.json({ ok: true });
      }
      if (action === 'update_user_role' && payload?.uid) {
        const existing = devDb.users.get(payload.uid);
        if (existing) {
          devDb.users.set(payload.uid, { ...existing, role: payload.role });
        }
        return NextResponse.json({ ok: true });
      }
      if (action === 'update_site_content') {
        devDb.siteContent = { ...devDb.siteContent, ...payload, updatedAt: now };
        return NextResponse.json({ ok: true });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Firebase Admin belum dikonfigurasi.' }, { status: 503 });
  }

  try {
    const adminUser = await verifyAdminRequest(req.headers.get('authorization'));
    if (!adminUser) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const body = await req.json();
    const { action, payload } = body;
    const { db } = getFirebaseAdmin();
    const now = new Date().toISOString();

    if (action === 'upsert_package') {
      if (!payload?.packageId) {
        return NextResponse.json({ error: 'packageId diperlukan.' }, { status: 400 });
      }
      await db
        .collection('packages')
        .doc(payload.packageId)
        .set({ ...payload, updatedAt: now }, { merge: true });
      return NextResponse.json({ ok: true });
    }

    if (action === 'seed_default_packages') {
      const batch = db.batch();
      for (const pkg of DEFAULT_PRICING_PACKAGES) {
        batch.set(db.collection('packages').doc(pkg.packageId), pkg, { merge: true });
      }
      await batch.commit();
      return NextResponse.json({ ok: true });
    }

    if (action === 'upsert_promo') {
      const code = String(payload?.code || '').trim().toUpperCase();
      if (!code) {
        return NextResponse.json({ error: 'Kode promo diperlukan.' }, { status: 400 });
      }
      const codeId = payload.codeId || `promo_${code.toLowerCase()}`;
      await db
        .collection('promoCodes')
        .doc(codeId)
        .set(
          {
            codeId,
            code,
            discountType: payload.discountType === 'fixed' ? 'fixed' : 'percentage',
            discountValue: Number(payload.discountValue || 10),
            maxUses: Number(payload.maxUses || 100),
            usedCount: Number(payload.usedCount || 0),
            minAmount: Number(payload.minAmount || 0),
            expiresAt: payload.expiresAt || null,
            isActive: payload.isActive !== false,
            createdAt: payload.createdAt || now,
          },
          { merge: true }
        );
      return NextResponse.json({ ok: true });
    }

    if (action === 'update_user_role') {
      const { uid, role } = payload || {};
      if (!uid || !['user', 'admin'].includes(role)) {
        return NextResponse.json({ error: 'Parameter role tidak valid.' }, { status: 400 });
      }
      await db.collection('users').doc(uid).update({ role, updatedAt: now });
      return NextResponse.json({ ok: true });
    }

    if (action === 'update_site_content') {
      await db
        .collection('siteContent')
        .doc('landing')
        .set({ ...payload, updatedAt: now }, { merge: true });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Aksi admin tidak dikenal.' }, { status: 400 });
  } catch (err) {
    console.error('Admin overview POST error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menyimpan perubahan admin.' },
      { status: 500 }
    );
  }
}
