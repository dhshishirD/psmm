import { NextResponse } from 'next/server';
import { getClicks, getPosts } from '@/lib/db';
import { ALL_PLATFORMS, Platform } from '@/lib/types';

export async function GET() {
  const [posts, clicks] = await Promise.all([getPosts(), getClicks()]);

  const clicksByPlatform: Record<string, number> = {
    facebook: 0,
    instagram: 0,
    youtube: 0,
    tiktok: 0,
    pinterest: 0,
    linkedin: 0,
    bio: 0,
  };

  const clicksByPost: Record<string, number> = {};

  for (const click of clicks) {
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
    linkedin: 0,
  };

  for (const post of posts) {
    for (const p of ALL_PLATFORMS) {
      const m = post.metrics?.[p.id];
      if (m) {
        viewsByPlatform[p.id] += m.views || 0;
      }
    }
  }

  return NextResponse.json({
    totalPosts: posts.length,
    publishedPosts: posts.filter((p) => p.status === 'published').length,
    scheduledPosts: posts.filter((p) => p.status === 'scheduled').length,
    totalClicks: clicks.length,
    clicksByPlatform,
    clicksByPost,
    viewsByPlatform,
    recentClicks: clicks.slice(-15).reverse(),
    posts,
  });
}
