import { NextResponse } from 'next/server';
import { getFirebaseAdmin, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';

/**
 * POST: Resolves username -> email for Firebase Auth login,
 * OR validates username/email + temporary password directly in localhost dev mode.
 */
export async function POST(req: Request) {
  try {
    let body: { identifier?: string; password?: string } = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Permintaan login tidak valid.' }, { status: 400 });
    }
    const identifier = String(body.identifier || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!identifier) {
      return NextResponse.json({ error: 'Username atau email wajib diisi.' }, { status: 400 });
    }

    if (!isFirebaseAdminConfigured()) {
      if (!isLocalDevMockAllowed()) {
        return NextResponse.json(
          { error: 'Firebase Authentication belum dikonfigurasi.' },
          { status: 503 }
        );
      }

      const devDb = getLocalDevDb();
      const matchedCred = Array.from(devDb.localCredentials.values()).find(
        (c) => c.username.toLowerCase() === identifier || c.email.toLowerCase() === identifier
      );

      if (!matchedCred || matchedCred.password !== password) {
        return NextResponse.json(
          { error: 'Username/email atau password sementara salah.' },
          { status: 401 }
        );
      }

      const profile = devDb.users.get(matchedCred.uid);
      return NextResponse.json({
        mode: 'local-dev',
        profile,
      });
    }

    // Production: if user typed email directly, return it; otherwise look up username in Firestore
    if (identifier.includes('@')) {
      return NextResponse.json({ mode: 'firebase', email: identifier });
    }

    const { db } = getFirebaseAdmin();
    const snap = await db
      .collection('users')
      .where('username', '==', identifier)
      .limit(1)
      .get();

    if (snap.empty) {
      return NextResponse.json(
        { error: 'Username tidak ditemukan. Periksa kembali email balasan dari PERSONA.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mode: 'firebase',
      email: snap.docs[0].data().email,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memverifikasi username.' },
      { status: 500 }
    );
  }
}

/**
 * PUT: Allows local-dev member to replace temporary password with permanent password.
 */
export async function PUT(req: Request) {
  if (!isLocalDevMockAllowed()) {
    return NextResponse.json({ error: 'Use Firebase Auth updatePassword in production.' }, { status: 400 });
  }
  const body = await req.json();
  const uid = String(body.uid || '');
  const newPassword = String(body.newPassword || '');
  if (!uid || newPassword.length < 6) {
    return NextResponse.json({ error: 'Password baru minimal 6 karakter.' }, { status: 400 });
  }

  const devDb = getLocalDevDb();
  const cred = devDb.localCredentials.get(uid);
  const user = devDb.users.get(uid);
  if (cred) {
    cred.password = newPassword;
    cred.mustChangePassword = false;
    devDb.localCredentials.set(uid, cred);
  }
  if (user) {
    user.mustChangePassword = false;
    devDb.users.set(uid, user);
  }
  return NextResponse.json({ ok: true, profile: user || null });
}
