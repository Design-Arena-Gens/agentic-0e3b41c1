import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { loginSchema } from '@/lib/validate';
import { comparePassword, signJwt, setAuthCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const db = await getDb();
    const user = await db.collection('users').findOne({ email: parsed.data.email });
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    if (!user.verified) return NextResponse.json({ error: 'Account not verified' }, { status: 403 });

    const ok = await comparePassword(parsed.data.password, user.passwordHash);
    if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const token = signJwt({ uid: String(user._id), email: user.email });
    setAuthCookie(token);

    return NextResponse.json({ message: 'Logged in' });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
