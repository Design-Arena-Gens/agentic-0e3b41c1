import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { otpSchema } from '@/lib/validate';
import { signJwt, setAuthCookie } from '@/lib/auth';

function hashOtp(otp: string) {
  return Buffer.from(otp).toString('base64');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = otpSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const db = await getDb();
    const user = await db.collection('users').findOne({ email: parsed.data.email });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (!user.otpHash || !user.otpExpiresAt || new Date(user.otpExpiresAt).getTime() < Date.now()) {
      return NextResponse.json({ error: 'OTP expired' }, { status: 400 });
    }

    if (user.otpHash !== hashOtp(parsed.data.otp)) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    await db.collection('users').updateOne({ _id: user._id }, { $set: { verified: true }, $unset: { otpHash: '', otpExpiresAt: '' } });

    const token = signJwt({ uid: String(user._id), email: user.email });
    setAuthCookie(token);

    return NextResponse.json({ message: 'Verified' });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
