import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { publishPostToPlatforms } from '@/lib/publishers';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const nextPosts = db.posts.filter((p) => p.id !== id);
  if (nextPosts.length === db.posts.length) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  db.posts = nextPosts;
  db.bioLinks = db.bioLinks.filter((b) => b.postId !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const post = db.posts.find((p) => p.id === id);
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  const results = await publishPostToPlatforms(post, db.settings);
  post.publishResults = results;
  const anyFailed = Object.values(results).some((r) => r && !r.ok);
  post.status = anyFailed ? 'failed' : 'published';
  post.updatedAt = new Date().toISOString();
  writeDb(db);

  return NextResponse.json({ post });
}
