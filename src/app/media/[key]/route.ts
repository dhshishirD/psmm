import { NextRequest, NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';

interface R2ObjectBody {
  body: ReadableStream;
  size: number;
  httpMetadata?: { contentType?: string };
}

interface R2Bucket {
  get: (key: string, options?: { range?: { offset: number; length: number } }) => Promise<R2ObjectBody | null>;
}

function guessContentType(key: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  if (!key || key.includes('..') || key.includes('/')) {
    return NextResponse.json({ error: 'Invalid media key' }, { status: 400 });
  }

  let bucket: R2Bucket | undefined;
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as unknown as { MEDIA?: R2Bucket } | undefined;
    bucket = env?.MEDIA;
  } catch {
    bucket = undefined;
  }

  if (!bucket) {
    return NextResponse.json({ error: 'R2 MEDIA binding unavailable' }, { status: 500 });
  }

  const r2Key = `smm/${key}`;
  const rangeHeader = req.headers.get('range');
  const contentType = guessContentType(key);

  if (rangeHeader) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader);
    if (match) {
      const start = Number(match[1]);
      const fullObj = await bucket.get(r2Key);
      if (!fullObj) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      const total = fullObj.size;
      const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
      const length = end - start + 1;
      await fullObj.body.cancel();

      const ranged = await bucket.get(r2Key, { range: { offset: start, length } });
      if (!ranged) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }

      return new NextResponse(ranged.body, {
        status: 206,
        headers: {
          'Content-Type': ranged.httpMetadata?.contentType || contentType,
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Content-Length': String(length),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }
  }

  const object = await bucket.get(r2Key);
  if (!object) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return new NextResponse(object.body, {
    status: 200,
    headers: {
      'Content-Type': object.httpMetadata?.contentType || contentType,
      'Content-Length': String(object.size),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
