import fs from 'node:fs/promises';
import { NextResponse } from 'next/server';
import { resolveSafeUploadPath } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  const safePath = resolveSafeUploadPath(segments);

  if (!safePath) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  try {
    const fileBuffer = await fs.readFile(safePath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/webp',
        'Content-Length': String(fileBuffer.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
