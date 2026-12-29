import { NextRequest, NextResponse } from 'next/server';
import { getPosts, getSettings, insertBioLink, insertPost } from '@/lib/db';
import { publishPostToPlatforms } from '@/lib/publishers';
import { Platform, PostRecord } from '@/lib/types';
import { sanitizeSlug, slugify } from '@/lib/utm';

export async function GET() {
  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  return NextResponse.json({ posts, settings });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    title?: string;
    caption?: string;
    platformCaptions?: Partial<Record<Platform, string>>;
    mediaUrl?: string;
    mediaType?: 'image' | 'video' | 'none';
    thumbnailUrl?: string;
    destinationUrl?: string;
    campaign?: string;
    customSlug?: string;
    linkPlacement?: 'first_comment' | 'caption';
    firstCommentText?: string;
    pinterestBoardId?: string;
    addToBioLinks?: boolean;
    platforms?: Platform[];
    scheduledAt?: string | null;
    publishNow?: boolean;
  };

  if (!body.title?.trim() || !body.caption?.trim()) {
    return NextResponse.json(
      { error: 'Title and caption are required' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const id = `post_${Date.now()}`;
  const cleanedCustom = body.customSlug ? sanitizeSlug(body.customSlug) : '';
  const shortSlug = cleanedCustom || slugify(body.title);

  const post: PostRecord = {
    id,
    title: body.title.trim(),
    caption: body.caption.trim(),
    platformCaptions: body.platformCaptions || {},
    mediaUrl: body.mediaUrl?.trim() || '',
    mediaType: body.mediaType || (body.mediaUrl ? 'image' : 'none'),
    thumbnailUrl: body.thumbnailUrl?.trim() || '',
    destinationUrl: body.destinationUrl?.trim() || '',
    campaign: body.campaign?.trim() || 'organic',
    shortSlug,
    linkPlacement: body.linkPlacement === 'caption' ? 'caption' : 'first_comment',
    firstCommentText: body.firstCommentText?.trim() || '',
    pinterestBoardId: body.pinterestBoardId?.trim() || undefined,
    addToBioLinks: Boolean(body.addToBioLinks),
    platforms: body.platforms?.length ? body.platforms : ['facebook'],
    scheduledAt: body.publishNow ? now : body.scheduledAt || null,
    status: body.publishNow ? 'publishing' : body.scheduledAt ? 'scheduled' : 'draft',
    publishResults: {},
    metrics: {},
    createdAt: now,
    updatedAt: now,
  };

  if (post.addToBioLinks && post.destinationUrl) {
    await insertBioLink({
      id: `bio_${Date.now()}`,
      title: post.title,
      url: post.destinationUrl,
      slug: post.shortSlug,
      postId: post.id,
      active: true,
      createdAt: now,
    });
  }

  if (body.publishNow) {
    const settings = await getSettings();
    const results = await publishPostToPlatforms(post, settings);
    post.publishResults = results;
    const anyFailed = Object.values(results).some((r) => r && !r.ok);
    post.status = anyFailed ? 'failed' : 'published';
  }

  await insertPost(post);

  return NextResponse.json({ post }, { status: 201 });
}
