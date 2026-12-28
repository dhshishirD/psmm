import { NextRequest, NextResponse } from 'next/server';
import { deletePostById, getPostById, getSettings, updatePost } from '@/lib/db';
import { publishPostToPlatforms } from '@/lib/publishers';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deleted = await deletePostById(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const post = await getPostById(id);
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  const settings = await getSettings();
  const results = await publishPostToPlatforms(post, settings);
  post.publishResults = results;
  const anyFailed = Object.values(results).some((r) => r && !r.ok);
  post.status = anyFailed ? 'failed' : 'published';
  post.updatedAt = new Date().toISOString();
  await updatePost(post);

  return NextResponse.json({ post });
}
