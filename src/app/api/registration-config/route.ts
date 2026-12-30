import { NextResponse, connection } from 'next/server';
import { getFirebaseAdmin, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import { DEFAULT_REGISTRATION_CONFIG } from '@/lib/data/registration-config';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';
import type { RegistrationPaymentConfig } from '@/types/persona';

export async function GET() {
  await connection();
  if (!isFirebaseAdminConfigured()) {
    if (isLocalDevMockAllowed()) {
      return NextResponse.json({
        config: getLocalDevDb().registrationConfig,
        source: 'local-dev',
      });
    }
    return NextResponse.json({
      config: DEFAULT_REGISTRATION_CONFIG,
      source: 'default',
    });
  }

  try {
    const { db } = getFirebaseAdmin();
    const snap = await db.collection('siteContent').doc('registrationPayment').get();
    if (!snap.exists) {
      return NextResponse.json({
        config: DEFAULT_REGISTRATION_CONFIG,
        source: 'default',
      });
    }
    return NextResponse.json({
      config: { ...DEFAULT_REGISTRATION_CONFIG, ...(snap.data() as Partial<RegistrationPaymentConfig>) },
      source: 'firestore',
    });
  } catch (err) {
    console.error('Failed loading registrationPayment config:', err);
    return NextResponse.json({
      config: DEFAULT_REGISTRATION_CONFIG,
      source: 'fallback',
    });
  }
}
