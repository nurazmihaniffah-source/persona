import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getAuth, type Auth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

let adminApp: App | null = null;
let firestoreInstance: Firestore | null = null;

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY &&
      !process.env.FIREBASE_PROJECT_ID.startsWith('your-')
  );
}

export function getFirebaseAdmin(): {
  app: App;
  auth: Auth;
  db: Firestore;
} {
  if (!isFirebaseAdminConfigured()) {
    throw new Error(
      'Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in server environment variables.'
    );
  }

  if (!adminApp) {
    if (getApps().length > 0) {
      adminApp = getApps()[0];
    } else {
      const rawKey = process.env.FIREBASE_PRIVATE_KEY || '';
      const normalizedPrivateKey = rawKey
        .trim()
        .replace(/^["']|["']$/g, '')
        .replace(/\\n/g, '\n');

      adminApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: normalizedPrivateKey,
        }),
      });
    }
  }

  if (!firestoreInstance) {
    firestoreInstance = getFirestore(adminApp);
    try {
      firestoreInstance.settings({ ignoreUndefinedProperties: true });
    } catch {
      // Already initialized on hot reload
    }
  }

  return {
    app: adminApp,
    auth: getAuth(adminApp),
    db: firestoreInstance,
  };
}

export async function verifyBearerToken(
  authorizationHeader: string | null
): Promise<DecodedIdToken | null> {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authorizationHeader.slice('Bearer '.length).trim();
  if (!idToken) return null;

  const { auth } = getFirebaseAdmin();
  try {
    return await auth.verifyIdToken(idToken);
  } catch {
    return null;
  }
}

export async function verifyAdminRequest(
  authorizationHeader: string | null
): Promise<DecodedIdToken | null> {
  const decoded = await verifyBearerToken(authorizationHeader);
  if (!decoded) return null;

  if (decoded.role === 'admin') {
    return decoded;
  }

  const bootstrapEmails = (process.env.ADMIN_BOOTSTRAP_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (decoded.email && bootstrapEmails.includes(decoded.email.toLowerCase())) {
    return decoded;
  }

  const { db } = getFirebaseAdmin();
  const userSnap = await db.collection('users').doc(decoded.uid).get();
  if (userSnap.exists && userSnap.data()?.role === 'admin') {
    return decoded;
  }

  return null;
}

/**
 * Firestore-backed sliding window rate limiter for sensitive API routes
 * (AI analysis, payment creation, email resend).
 */
export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const { db } = getFirebaseAdmin();
  const ref = db.collection('rateLimits').doc(key.replace(/[^a-zA-Z0-9_-]/g, '_'));
  const now = Date.now();

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists ? snap.data() : null;
    const timestamps: number[] = Array.isArray(data?.timestamps)
      ? data.timestamps.filter((t: number) => now - t < windowMs)
      : [];

    if (timestamps.length >= maxRequests) {
      const oldest = timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
      return { allowed: false, retryAfterSec };
    }

    timestamps.push(now);
    tx.set(ref, { timestamps, updatedAt: new Date(now).toISOString() });
    return { allowed: true };
  });
}
