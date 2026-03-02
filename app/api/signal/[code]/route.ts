import { NextResponse } from 'next/server';
import {
  getOffer,
  getAnswer,
  setAnswer,
  addIceCandidate,
  getIceCandidates,
  roomExists,
} from '@/lib/kv';

/** GET /api/signal/[code]?type=offer|answer|ice&role=sender|receiver */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const role = searchParams.get('role') as 'sender' | 'receiver' | null;

    if (!(await roomExists(code))) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (type === 'offer') {
      const offer = await getOffer(code);
      return NextResponse.json({ offer });
    }

    if (type === 'answer') {
      const answer = await getAnswer(code);
      return NextResponse.json({ answer });
    }

    if (type === 'ice' && role) {
      const candidates = await getIceCandidates(code, role);
      return NextResponse.json({ candidates });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Signal GET error:', error);
    return NextResponse.json({ error: 'Signal error' }, { status: 500 });
  }
}

/** PUT /api/signal/[code]  body: { type, data, role? } */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const { type, data, role } = body;

    if (!(await roomExists(code))) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (type === 'answer') {
      await setAnswer(code, data);
      return NextResponse.json({ ok: true });
    }

    if (type === 'ice' && role) {
      await addIceCandidate(code, role, data);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Signal PUT error:', error);
    return NextResponse.json({ error: 'Signal error' }, { status: 500 });
  }
}
