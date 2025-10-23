import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth';
import { tradeSchema } from '@/lib/validate';
import { getDb } from '@/lib/db';
import { ObjectId } from 'mongodb';
import yf from 'yahoo-finance2';

export async function POST(req: NextRequest) {
  const user = await getAuthedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = tradeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

  const quote = await yf.quote(parsed.data.symbol);
  const price = quote.regularMarketPrice ?? 0;
  const cost = price * parsed.data.quantity;
  if (user.balance < cost) return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });

  const db = await getDb();
  await db.collection('transactions').insertOne({
    userId: new ObjectId(String(user._id)),
    symbol: parsed.data.symbol,
    quantity: parsed.data.quantity,
    price,
    createdAt: new Date(),
  });
  await db.collection('users').updateOne({ _id: user._id }, { $inc: { balance: -cost } });
  return NextResponse.json({ message: 'Bought', price });
}
