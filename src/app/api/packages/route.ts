import { NextResponse } from 'next/server';
import { getFirebaseAdmin, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import { DEFAULT_PRICING_PACKAGES } from '@/lib/data/packages';
import type { PricingPackage } from '@/types/persona';

export async function GET() {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ packages: DEFAULT_PRICING_PACKAGES, source: 'default' });
  }

  try {
    const { db } = getFirebaseAdmin();
    const snap = await db.collection('packages').orderBy('sortOrder', 'asc').get();

    if (snap.empty) {
      return NextResponse.json({ packages: DEFAULT_PRICING_PACKAGES, source: 'default' });
    }

    const packages = snap.docs
      .map((d) => d.data() as PricingPackage)
      .filter((p) => p.isActive);

    return NextResponse.json({ packages, source: 'firestore' });
  } catch (err) {
    console.error('Failed to fetch packages from Firestore:', err);
    return NextResponse.json({ packages: DEFAULT_PRICING_PACKAGES, source: 'fallback' });
  }
}
