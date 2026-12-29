import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminPassword,
  getCronSecret,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from '@/lib/auth';
import { getPosts, getSettings, updatePost } from '@/lib/db';
import { publishPostToPlatforms } from '@/lib/publishers';

async function isAuthorized(req: NextRequest): Promise<boolean> {
  const cronSecret = getCronSecret();
  const adminPassword = getAdminPassword();

  // Allow logged-in admin cookie (e.g. clicking "Run Due Queue" on dashboard)
  const sessionCookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (await verifySessionToken(sessionCookie, adminPassword)) {
    return true;
  }

  // Allow external cron pinger with CRON_SECRET
  if (cronSecret) {
    const authHeader = req.headers.get('authorization');
    const querySecret = req.nextUrl.searchParams.get('secret');
    if (authHeader === `Bearer ${cronSecret}` || querySecret === cronSecret) {
      return true;
    }
  }

  return false;
}

async function runDuePosts() {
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

export async function GET(req: NextRequest) {
  if (!(await isAuthorized(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return runDuePosts();
}

export async function POST(req: NextRequest) {
  if (!(await isAuthorized(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return runDuePosts();
}
