import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await getAuthedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  if (!body?.url) return NextResponse.json({ error: 'Missing url' }, { status: 400 });
  const db = await getDb();
  await db.collection('users').updateOne({ _id: user._id }, { $set: { photoUrl: body.url } });
  return NextResponse.json({ message: 'Updated' });
}
