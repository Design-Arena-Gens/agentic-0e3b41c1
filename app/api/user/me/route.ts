import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth';

export async function GET() {
  const user = await getAuthedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ email: user.email, balance: user.balance, verified: user.verified, photoUrl: user.photoUrl });
}
