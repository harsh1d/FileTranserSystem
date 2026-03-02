import { NextResponse } from 'next/server';
import { roomExists, getMeta } from '@/lib/kv';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const exists = await roomExists(code);
    if (!exists) {
      return NextResponse.json({ exists: false }, { status: 404 });
    }
    const meta = await getMeta(code);
    return NextResponse.json({ exists: true, meta });
  } catch (error) {
    console.error('Error checking room:', error);
    return NextResponse.json({ error: 'Failed to check room' }, { status: 500 });
  }
}
