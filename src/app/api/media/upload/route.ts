import { NextRequest, NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { sanitizeSlug } from '@/lib/utm';

interface R2Bucket {
  put: (
    key: string,
    value: ArrayBuffer,
    options?: { httpMetadata?: { contentType?: string } }
  ) => Promise<unknown>;
}

const ALLOWED_EXTS = new Set(['mp4', 'mov', 'webm', 'jpg', 'jpeg', 'png', 'webp']);

export async function POST(req: NextRequest) {
  let bucket: R2Bucket | undefined;
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as unknown as { MEDIA?: R2Bucket } | undefined;
    bucket = env?.MEDIA;
  } catch {
    bucket = undefined;
  }

  if (!bucket) {
    return NextResponse.json(
      { error: 'Direct R2 upload is only available on Cloudflare deployment (MEDIA binding).' },
      { status: 501 }
    );
  }

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 });
  }

  const parts = file.name.split('.');
  const ext = (parts.length > 1 ? parts.pop() : '')?.toLowerCase() || '';
  if (!ALLOWED_EXTS.has(ext)) {
    return NextResponse.json(
      { error: `Unsupported file type .${ext}. Use mp4, mov, webm, jpg, png, or webp.` },
      { status: 400 }
    );
  }

  // Keep under Cloudflare Worker request body limits (~95 MB)
  if (file.size > 95 * 1024 * 1024) {
    return NextResponse.json(
      { error: 'File exceeds 95 MB upload limit. Upload larger files via CLI to R2.' },
      { status: 413 }
    );
  }

  const rawBase = parts.join('.') || 'media';
  const safeBase = sanitizeSlug(rawBase) || 'asset';
  const key = `${safeBase}-${Date.now().toString(36)}.${ext}`;
  const isVideo = ext === 'mp4' || ext === 'mov' || ext === 'webm';
  const contentType =
    file.type || (isVideo ? 'video/mp4' : ext === 'png' ? 'image/png' : 'image/jpeg');

  const bytes = await file.arrayBuffer();
  await bucket.put(`smm/${key}`, bytes, {
    httpMetadata: { contentType },
  });

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).replace(/\/+$/, '');
  return NextResponse.json({
    key,
    url: `${baseUrl}/media/${key}`,
    mediaType: isVideo ? 'video' : 'image',
    size: file.size,
  });
}
