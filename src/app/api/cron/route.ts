import { NextResponse } from 'next/server';
import { getPosts, getSettings, updatePost } from '@/lib/db';
import { publishPostToPlatforms } from '@/lib/publishers';

export async function POST() {
  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  const now = Date.now();
  const duePosts = posts.filter(
    (p) =>
      p.status === 'scheduled' &&
      p.scheduledAt &&
      new Date(p.scheduledAt).getTime() <= now
  );

  const processed: string[] = [];
  for (const post of duePosts) {
    const results = await publishPostToPlatforms(post, settings);
    post.publishResults = results;
    const anyFailed = Object.values(results).some((r) => r && !r.ok);
    post.status = anyFailed ? 'failed' : 'published';
    post.updatedAt = new Date().toISOString();
    await updatePost(post);
    processed.push(post.id);
  }

  return NextResponse.json({
    checkedAt: new Date().toISOString(),
    processedCount: processed.length,
    processedIds: processed,
  });
}
