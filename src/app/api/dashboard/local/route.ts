import { NextResponse, connection } from 'next/server';
import { getLocalDevDb, isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';

export async function GET() {
  await connection();
  if (!isLocalDevMockAllowed()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const db = getLocalDevDb();
  return NextResponse.json({
    analyses: Array.from(db.analyses.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
    payments: Array.from(db.payments.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
  });
}
