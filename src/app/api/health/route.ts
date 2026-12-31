import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 * Zero-dependency top-level diagnostic endpoint so even if firebase-admin or @google/genai
 * fails to import on Vercel, this route still returns HTTP 200 JSON with the exact error.
 */
export async function GET() {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const geminiConfigured = Boolean(geminiKey && !geminiKey.startsWith('your-'));
  const geminiKeyType = !geminiConfigured
    ? 'none'
    : geminiKey.startsWith('AQ.')
      ? 'vertex-express'
      : 'ai-studio';

  const firebaseClientConfigured = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
      !process.env.NEXT_PUBLIC_FIREBASE_API_KEY.startsWith('your-')
  );

  let firebaseAdminConfigured = false;
  let adminImportError: string | null = null;
  let firestoreReachable = false;
  let firestoreError: string | null = null;
  let geminiImportOk = false;
  let geminiImportError: string | null = null;

  try {
    const adminMod = await import('@/lib/firebase/admin');
    firebaseAdminConfigured = adminMod.isFirebaseAdminConfigured();
    if (firebaseAdminConfigured) {
      try {
        const { db } = adminMod.getFirebaseAdmin();
        await db.collection('siteContent').doc('registrationPayment').get();
        firestoreReachable = true;
      } catch (err) {
        firestoreError = err instanceof Error ? err.message : String(err);
      }
    }
  } catch (err) {
    adminImportError = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  }

  try {
    await import('@google/genai');
    geminiImportOk = true;
  } catch (err) {
    geminiImportError = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  }

  return NextResponse.json({
    ok: true,
    nodeVersion: process.version,
    timestamp: new Date().toISOString(),
    firebaseClientConfigured,
    firebaseAdminConfigured,
    adminImportError,
    firestoreReachable,
    firestoreError,
    geminiConfigured,
    geminiKeyType,
    geminiImportOk,
    geminiImportError,
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    adminBootstrapConfigured: Boolean(process.env.ADMIN_BOOTSTRAP_EMAILS),
  });
}
