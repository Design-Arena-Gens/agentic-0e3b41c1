import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { signupSchema } from '@/lib/validate';
import { hashPassword, signJwt, setAuthCookie } from '@/lib/auth';
import { ObjectId } from 'mongodb';

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashOtp(otp: string) {
  // lightweight hash acceptable for OTP (short lived)
  return Buffer.from(otp).toString('base64');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const db = await getDb();
    const existing = await db.collection('users').findOne({ email: parsed.data.email });
    if (existing) return NextResponse.json({ error: 'Email already registered' }, { status: 400 });

    const passwordHash = await hashPassword(parsed.data.password);
    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const balance = Number(process.env.DEMO_START_BALANCE || 100000);

    const insertRes = await db.collection('users').insertOne({
      email: parsed.data.email,
      passwordHash,
      verified: false,
      otpHash,
      otpExpiresAt,
      balance,
      createdAt: new Date(),
    });

    // In real system, send OTP via email/SMS. For demo, return debug if enabled
    const debugOtp = process.env.OTP_DEBUG === 'true' ? otp : undefined;

    return NextResponse.json({ message: 'Signup successful. Verify OTP.', debugOtp });
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
