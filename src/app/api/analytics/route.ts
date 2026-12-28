import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';
import { ALL_PLATFORMS, Platform } from '@/lib/types';

export async function GET() {
  const db = readDb();

  const clicksByPlatform: Record<string, number> = {
    facebook: 0,
    instagram: 0,
    youtube: 0,
    tiktok: 0,
    pinterest: 0,
    bio: 0,
  };

  const clicksByPost: Record<string, number> = {};

  for (const click of db.clicks) {
    clicksByPlatform[click.platform] = (clicksByPlatform[click.platform] || 0) + 1;
    if (click.postId) {
      clicksByPost[click.postId] = (clicksByPost[click.postId] || 0) + 1;
    }
  }

  const viewsByPlatform: Record<Platform, number> = {
    facebook: 0,
    instagram: 0,
    youtube: 0,
    tiktok: 0,
    pinterest: 0,
  };

  for (const post of db.posts) {
    for (const p of ALL_PLATFORMS) {
      const m = post.metrics?.[p.id];
      if (m) {
        viewsByPlatform[p.id] += m.views || 0;
      }
    }
  }

  return NextResponse.json({
    totalPosts: db.posts.length,
    publishedPosts: db.posts.filter((p) => p.status === 'published').length,
    scheduledPosts: db.posts.filter((p) => p.status === 'scheduled').length,
    totalClicks: db.clicks.length,
    clicksByPlatform,
    clicksByPost,
    viewsByPlatform,
    recentClicks: db.clicks.slice(-15).reverse(),
    posts: db.posts,
  });
}
