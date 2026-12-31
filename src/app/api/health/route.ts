import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { getFirebaseAdmin, isFirebaseAdminConfigured } from '@/lib/firebase/admin';

/**
 * GET /api/health
 * Safe non-secret diagnostic endpoint to verify Vercel env vars, Firestore connectivity,
 * and Gemini API key presence. Never exposes secret values.
 */
export async function GET() {
  await connection();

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

  const firebaseAdminConfigured = isFirebaseAdminConfigured();
  let firestoreReachable = false;
  let firestoreError: string | null = null;

  if (firebaseAdminConfigured) {
    try {
      const { db } = getFirebaseAdmin();
      await db.collection('siteContent').doc('registration').get();
      firestoreReachable = true;
    } catch (err) {
      firestoreError = err instanceof Error ? err.message : 'Firestore error';
    }
  }

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    firebaseClientConfigured,
    firebaseAdminConfigured,
    firestoreReachable,
    firestoreError,
    geminiConfigured,
    geminiKeyType,
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    adminBootstrapConfigured: Boolean(process.env.ADMIN_BOOTSTRAP_EMAILS),
  });
}
