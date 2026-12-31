import { NextResponse } from 'next/server';
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyBearerToken,
} from '@/lib/firebase/admin';

export async function DELETE(req: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Firebase Admin belum dikonfigurasi pada server.' },
      { status: 503 }
    );
  }

  const decoded = await verifyBearerToken(req.headers.get('authorization'));
  if (!decoded) {
    return NextResponse.json({ error: 'Autentikasi diperlukan.' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const scope = body?.scope === 'full_account' ? 'full_account' : 'photos_only';

  const { db, auth } = getFirebaseAdmin();

  // Strip photoReferences from user analyses
  const analysesSnap = await db
    .collection('analyses')
    .where('userId', '==', decoded.uid)
    .get();

  const batch = db.batch();

  if (scope === 'photos_only') {
    analysesSnap.docs.forEach((docSnap) => {
      batch.update(docSnap.ref, {
        photoReferences: {},
        updatedAt: new Date().toISOString(),
      });
    });
    await batch.commit();
    return NextResponse.json({ deleted: 'photos_only' });
  }

  // Full account & personal data deletion
  analysesSnap.docs.forEach((docSnap) => batch.delete(docSnap.ref));

  const reportsSnap = await db
    .collection('reports')
    .where('userId', '==', decoded.uid)
    .get();
  reportsSnap.docs.forEach((docSnap) => batch.delete(docSnap.ref));

  batch.delete(db.collection('users').doc(decoded.uid));
  await batch.commit();

  // Delete Firebase Auth account
  try {
    await auth.deleteUser(decoded.uid);
  } catch (err) {
    console.error('Error deleting Firebase Auth user:', err);
  }

  return NextResponse.json({ deleted: 'full_account' });
}
