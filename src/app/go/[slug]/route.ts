import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { Platform } from '@/lib/types';
import { buildUtmUrl } from '@/lib/utm';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const platformParam = (req.nextUrl.searchParams.get('p') || 'bio') as Platform | 'bio';

  const db = readDb();
  const post = db.posts.find((p) => p.shortSlug === slug);
  const bioLink = db.bioLinks.find((b) => b.slug === slug);

  const rawDestination = post?.destinationUrl || bioLink?.url;
  if (!rawDestination) {
    return NextResponse.redirect(new URL('/links', req.url));
  }

  const finalUrl = buildUtmUrl(
    rawDestination,
    platformParam,
    post?.campaign || 'bio_links',
    post?.id
  );

  db.clicks.push({
    id: `clk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    slug,
    postId: post?.id || bioLink?.postId || null,
    platform: platformParam,
    destinationUrl: finalUrl,
    referer: req.headers.get('referer') || '',
    userAgent: req.headers.get('user-agent') || '',
    createdAt: new Date().toISOString(),
  });
  writeDb(db);

  return NextResponse.redirect(finalUrl, { status: 302 });
}
