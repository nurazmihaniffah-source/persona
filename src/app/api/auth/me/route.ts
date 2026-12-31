import { NextResponse } from 'next/server';
import { getFirebaseAdmin, isFirebaseAdminConfigured, verifyBearerToken } from '@/lib/firebase/admin';
import type { UserProfile } from '@/types/persona';

/**
 * GET: Verifies the caller's Firebase ID token, ensures their Firestore profile exists,
 * and automatically grants role='admin' if their email is listed in ADMIN_BOOTSTRAP_EMAILS.
 */
export async function GET(req: Request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json({ error: 'Firebase Admin belum dikonfigurasi.' }, { status: 503 });
    }

    const decoded = await verifyBearerToken(req.headers.get('authorization'));
    if (!decoded) {
      return NextResponse.json({ error: 'Sesi login tidak valid.' }, { status: 401 });
    }

    const { db, auth } = getFirebaseAdmin();
    const email = (decoded.email || '').toLowerCase();

    const bootstrapEmails = (process.env.ADMIN_BOOTSTRAP_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isBootstrapAdmin = Boolean(email && bootstrapEmails.includes(email));

    const userRef = db.collection('users').doc(decoded.uid);
    const snap = await userRef.get();

    if (snap.exists) {
      const existing = snap.data() as UserProfile;
      if (isBootstrapAdmin && existing.role !== 'admin') {
        const updated: UserProfile = {
          ...existing,
          role: 'admin',
          membershipStatus: 'active',
        };
        await userRef.set({ role: 'admin', membershipStatus: 'active' }, { merge: true });
        try {
          await auth.setCustomUserClaims(decoded.uid, { role: 'admin' });
        } catch {
          // Non-blocking custom claim sync
        }
        return NextResponse.json({ profile: updated });
      }
      return NextResponse.json({ profile: existing });
    }

    const newProfile: UserProfile = {
      uid: decoded.uid,
      fullName:
        (typeof decoded.name === 'string' && decoded.name) ||
        (email ? email.split('@')[0] : 'Anggota PERSONA'),
      email: decoded.email || '',
      photoURL: typeof decoded.picture === 'string' ? decoded.picture : null,
      role: isBootstrapAdmin ? 'admin' : 'user',
      membershipStatus: isBootstrapAdmin ? 'active' : 'none',
      preferredLocale: 'id',
      createdAt: new Date().toISOString(),
    };

    await userRef.set(newProfile);

    if (isBootstrapAdmin) {
      try {
        await auth.setCustomUserClaims(decoded.uid, { role: 'admin' });
      } catch {
        // Non-blocking
      }
    }

    return NextResponse.json({ profile: newProfile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memuat profil pengguna.' },
      { status: 500 }
    );
  }
}
