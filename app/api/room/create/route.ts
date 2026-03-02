import { NextResponse } from 'next/server';
import { createRoom, setOffer, roomExists } from '@/lib/kv';
import { generateCode } from '@/lib/utils';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fileName, fileSize, fileType, offer } = body;

    if (!fileName || !fileSize || !offer) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate unique code
    let code = generateCode();
    let attempts = 0;
    while (await roomExists(code) && attempts < 10) {
      code = generateCode();
      attempts++;
    }

    await createRoom(code, { fileName, fileSize, fileType });
    await setOffer(code, offer);

    return NextResponse.json({ code });
  } catch (error) {
    console.error('Error creating room:', error);
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }
}
