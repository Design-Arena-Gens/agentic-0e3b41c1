import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { getHoldings } from '@/lib/trading';

export async function GET() {
  const user = await getAuthedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = await getDb();
  const holdings = await getHoldings(db, new ObjectId(String(user._id)));
  return NextResponse.json({ balance: user.balance, holdings });
}
