import { NextRequest, NextResponse } from 'next/server';
import { getHistory } from '@/lib/stocks';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol') || 'AAPL';
  try {
    const data = await getHistory(symbol);
    return NextResponse.json({ symbol, data });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}
