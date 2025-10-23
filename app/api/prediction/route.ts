import { NextRequest, NextResponse } from 'next/server';
import { getHistory, simplePredict } from '@/lib/stocks';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol') || 'AAPL';
  try {
    const data = await getHistory(symbol);
    const result = simplePredict(data);
    if (!result) return NextResponse.json({ error: 'Not enough data' }, { status: 400 });
    return NextResponse.json({ symbol, ...result });
  } catch {
    return NextResponse.json({ error: 'Prediction failed' }, { status: 500 });
  }
}
