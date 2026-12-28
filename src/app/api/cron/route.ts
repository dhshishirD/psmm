import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { publishPostToPlatforms } from '@/lib/publishers';

export async function POST() {
  const db = readDb();
  const now = Date.now();
  const duePosts = db.posts.filter(
    (p) =>
      p.status === 'scheduled' &&
      p.scheduledAt &&
      new Date(p.scheduledAt).getTime() <= now
  );

  const processed: string[] = [];
  for (const post of duePosts) {
    const results = await publishPostToPlatforms(post, db.settings);
    post.publishResults = results;
    const anyFailed = Object.values(results).some((r) => r && !r.ok);
    post.status = anyFailed ? 'failed' : 'published';
    post.updatedAt = new Date().toISOString();
    processed.push(post.id);
  }

  if (processed.length > 0) {
    writeDb(db);
  }

  return NextResponse.json({
    checkedAt: new Date().toISOString(),
    processedCount: processed.length,
    processedIds: processed,
  });
}
