import { NextResponse } from 'next/server';
import { isFirebaseAdminConfigured, verifyBearerToken } from '@/lib/firebase/admin';
import { sendWelcomeEmail } from '@/lib/services/email-service';

export async function POST(req: Request) {
  try {
    if (isFirebaseAdminConfigured()) {
      const decoded = await verifyBearerToken(req.headers.get('authorization'));
      if (!decoded) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const { fullName, email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const res = await sendWelcomeEmail({
      to: email,
      fullName: fullName || 'Anggota PERSONA',
    });

    return NextResponse.json(res);
  } catch (err) {
    console.error('Welcome email error:', err);
    return NextResponse.json({ sent: false }, { status: 500 });
  }
}
