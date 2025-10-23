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

  const db = await getDb();
  const userId = new ObjectId(String(user._id));
  const holdings = await db.collection('transactions').aggregate([
    { $match: { userId, symbol: parsed.data.symbol } },
    { $group: { _id: '$symbol', qty: { $sum: '$quantity' } } }
  ]).toArray();
  const qty = holdings[0]?.qty ?? 0;
  if (qty < parsed.data.quantity) return NextResponse.json({ error: 'Insufficient holdings' }, { status: 400 });

  const quote = await yf.quote(parsed.data.symbol);
  const price = quote.regularMarketPrice ?? 0;
  const proceeds = price * parsed.data.quantity;

  await db.collection('transactions').insertOne({
    userId,
    symbol: parsed.data.symbol,
    quantity: -parsed.data.quantity,
    price,
    createdAt: new Date(),
  });
  await db.collection('users').updateOne({ _id: user._id }, { $inc: { balance: proceeds } });
  return NextResponse.json({ message: 'Sold', price });
}
