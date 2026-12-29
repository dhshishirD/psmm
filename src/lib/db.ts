import fs from 'node:fs';
import path from 'node:path';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { AppSettings, BioLink, ClickEvent, PostRecord } from './types';

interface DatabaseSchema {
  posts: PostRecord[];
  clicks: ClickEvent[];
  bioLinks: BioLink[];
  settings: AppSettings;
}

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement;
  all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  run: () => Promise<unknown>;
}

interface D1Database {
  prepare: (query: string) => D1PreparedStatement;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'smm-db.json');

function defaultSettings(): AppSettings {
  return {
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://smm.herewegrow.pro',
    n8nWebhookUrl: process.env.N8N_PUBLISH_WEBHOOK_URL || '',
    bioTitle: 'HereWeGrow Links',
    bioSubtitle: 'Career guides, CV services & latest updates',
    metaPageId: process.env.META_PAGE_ID || '',
    metaIgUserId: process.env.META_IG_USER_ID || '',
    metaAccessToken: process.env.META_ACCESS_TOKEN || '',
    youtubeClientId: process.env.YOUTUBE_CLIENT_ID || '',
    youtubeClientSecret: process.env.YOUTUBE_CLIENT_SECRET || '',
    youtubeRefreshToken: process.env.YOUTUBE_REFRESH_TOKEN || '',
    pinterestAccessToken: process.env.PINTEREST_ACCESS_TOKEN || '',
    pinterestDefaultBoardId: process.env.PINTEREST_DEFAULT_BOARD_ID || '',
    tiktokAccessToken: process.env.TIKTOK_ACCESS_TOKEN || '',
  };
}

function seedData(): DatabaseSchema {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

  const samplePostId = 'post_welcome_1';
  const sampleSlug = 'career-guide-demo';

  return {
    posts: [
      {
        id: samplePostId,
        title: '5 CV Mistakes Costing You Interviews',
        caption:
          'Most CVs get rejected in under 7 seconds. Fix these 5 layout & ATS mistakes today — read the full checklist on our site.',
        platformCaptions: {
          pinterest: '5 CV Mistakes Costing You Interviews | Free Checklist & Guide',
          instagram: 'Save this post! Link in bio for the full ATS CV checklist.',
        },
        mediaUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1080&q=80',
        mediaType: 'image',
        destinationUrl: 'https://herewegrow.pro',
        campaign: 'cv_funnel_q1',
        shortSlug: sampleSlug,
        addToBioLinks: true,
        platforms: ['facebook', 'instagram', 'pinterest'],
        scheduledAt: yesterday,
        status: 'published',
        publishResults: {
          facebook: {
            ok: true,
            mode: 'simulated',
            externalId: 'fb_sim_001',
            publishedAt: yesterday,
          },
          instagram: {
            ok: true,
            mode: 'simulated',
            externalId: 'ig_sim_001',
            publishedAt: yesterday,
          },
          pinterest: {
            ok: true,
            mode: 'simulated',
            externalId: 'pin_sim_001',
            publishedAt: yesterday,
          },
        },
        metrics: {
          facebook: { views: 1420, likes: 64, comments: 12, shares: 9 },
          instagram: { views: 2890, likes: 215, comments: 28, shares: 41 },
          pinterest: { views: 3650, likes: 48, comments: 2, shares: 19 },
        },
        createdAt: yesterday,
        updatedAt: yesterday,
      },
      {
        id: 'post_scheduled_2',
        title: 'How to Prepare for Remote Tech Interviews',
        caption:
          'Step-by-step remote interview prep guide + free question bank on our website.',
        platformCaptions: {},
        mediaUrl: '',
        mediaType: 'none',
        destinationUrl: 'https://herewegrow.pro',
        campaign: 'interview_series',
        shortSlug: 'interview-prep-demo',
        addToBioLinks: true,
        platforms: ['facebook', 'youtube', 'tiktok', 'pinterest'],
        scheduledAt: tomorrow,
        status: 'scheduled',
        publishResults: {},
        metrics: {},
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    ],
    clicks: [
      {
        id: 'clk_1',
        slug: sampleSlug,
        postId: samplePostId,
        platform: 'pinterest',
        destinationUrl: 'https://herewegrow.pro?utm_source=pinterest',
        referer: 'https://www.pinterest.com/',
        userAgent: 'Mozilla/5.0',
        createdAt: yesterday,
      },
      {
        id: 'clk_2',
        slug: sampleSlug,
        postId: samplePostId,
        platform: 'pinterest',
        destinationUrl: 'https://herewegrow.pro?utm_source=pinterest',
        referer: 'https://www.pinterest.com/',
        userAgent: 'Mozilla/5.0',
        createdAt: now.toISOString(),
      },
      {
        id: 'clk_3',
        slug: sampleSlug,
        postId: samplePostId,
        platform: 'facebook',
        destinationUrl: 'https://herewegrow.pro?utm_source=facebook',
        referer: 'https://l.facebook.com/',
        userAgent: 'Mozilla/5.0',
        createdAt: now.toISOString(),
      },
      {
        id: 'clk_4',
        slug: sampleSlug,
        postId: samplePostId,
        platform: 'instagram',
        destinationUrl: 'https://herewegrow.pro?utm_source=instagram',
        referer: 'https://smm.herewegrow.pro/links',
        userAgent: 'Mozilla/5.0',
        createdAt: now.toISOString(),
      },
    ],
    bioLinks: [
      {
        id: 'bio_1',
        title: '5 CV Mistakes Costing You Interviews (Free Checklist)',
        url: 'https://herewegrow.pro',
        slug: sampleSlug,
        postId: samplePostId,
        active: true,
        createdAt: yesterday,
      },
    ],
    settings: defaultSettings(),
  };
}

async function getD1(): Promise<D1Database | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as unknown as { DB?: D1Database } | undefined;
    return env?.DB ?? null;
  } catch {
    return null;
  }
}

function readLocalDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = seedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DatabaseSchema;
}

function writeLocalDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function rowToPost(row: Record<string, unknown>): PostRecord {
  return {
    id: String(row.id),
    title: String(row.title),
    caption: String(row.caption),
    platformCaptions: JSON.parse(String(row.platform_captions || '{}')),
    mediaUrl: String(row.media_url || ''),
    mediaType: (row.media_type as PostRecord['mediaType']) || 'none',
    thumbnailUrl: row.thumbnail_url ? String(row.thumbnail_url) : '',
    destinationUrl: String(row.destination_url || ''),
    campaign: String(row.campaign || 'organic'),
    shortSlug: String(row.short_slug || ''),
    linkPlacement:
      row.link_placement === 'caption' ? 'caption' : 'first_comment',
    firstCommentText: row.first_comment_text ? String(row.first_comment_text) : '',
    pinterestBoardId: row.pinterest_board_id ? String(row.pinterest_board_id) : undefined,
    addToBioLinks: Boolean(row.add_to_bio_links),
    platforms: JSON.parse(String(row.platforms || '[]')),
    scheduledAt: row.scheduled_at ? String(row.scheduled_at) : null,
    status: (row.status as PostRecord['status']) || 'draft',
    publishResults: JSON.parse(String(row.publish_results || '{}')),
    metrics: JSON.parse(String(row.metrics || '{}')),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

async function ensureD1Seeded(db: D1Database): Promise<void> {
  const existing = await db
    .prepare('SELECT id FROM app_settings WHERE id = ?')
    .bind('default')
    .first();
  if (existing) return;

  const seed = seedData();
  await db
    .prepare('INSERT OR IGNORE INTO app_settings (id, data) VALUES (?, ?)')
    .bind('default', JSON.stringify(seed.settings))
    .run();

  for (const p of seed.posts) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO posts (
          id, title, caption, platform_captions, media_url, media_type, thumbnail_url,
          destination_url, campaign, short_slug, link_placement, first_comment_text, pinterest_board_id,
          add_to_bio_links, platforms, scheduled_at, status,
          publish_results, metrics, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        p.id,
        p.title,
        p.caption,
        JSON.stringify(p.platformCaptions),
        p.mediaUrl,
        p.mediaType,
        p.thumbnailUrl || '',
        p.destinationUrl,
        p.campaign,
        p.shortSlug,
        p.linkPlacement || 'first_comment',
        p.firstCommentText || '',
        p.pinterestBoardId || null,
        p.addToBioLinks ? 1 : 0,
        JSON.stringify(p.platforms),
        p.scheduledAt,
        p.status,
        JSON.stringify(p.publishResults),
        JSON.stringify(p.metrics),
        p.createdAt,
        p.updatedAt
      )
      .run();
  }

  for (const c of seed.clicks) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO clicks (id, slug, post_id, platform, destination_url, referer, user_agent, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(c.id, c.slug, c.postId, c.platform, c.destinationUrl, c.referer, c.userAgent, c.createdAt)
      .run();
  }

  for (const b of seed.bioLinks) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO bio_links (id, title, url, slug, post_id, active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(b.id, b.title, b.url, b.slug, b.postId || null, b.active ? 1 : 0, b.createdAt)
      .run();
  }
}

export async function getPosts(): Promise<PostRecord[]> {
  const db = await getD1();
  if (!db) return readLocalDb().posts;
  await ensureD1Seeded(db);
  const { results } = await db
    .prepare('SELECT * FROM posts ORDER BY created_at DESC')
    .all();
  return results.map(rowToPost);
}

export async function getPostById(id: string): Promise<PostRecord | null> {
  const db = await getD1();
  if (!db) return readLocalDb().posts.find((p) => p.id === id) || null;
  await ensureD1Seeded(db);
  const row = await db.prepare('SELECT * FROM posts WHERE id = ?').bind(id).first();
  return row ? rowToPost(row) : null;
}

export async function getPostBySlug(slug: string): Promise<PostRecord | null> {
  const db = await getD1();
  if (!db) return readLocalDb().posts.find((p) => p.shortSlug === slug) || null;
  await ensureD1Seeded(db);
  const row = await db.prepare('SELECT * FROM posts WHERE short_slug = ?').bind(slug).first();
  return row ? rowToPost(row) : null;
}

export async function insertPost(p: PostRecord): Promise<void> {
  const db = await getD1();
  if (!db) {
    const local = readLocalDb();
    local.posts.unshift(p);
    writeLocalDb(local);
    return;
  }
  await ensureD1Seeded(db);
  await db
    .prepare(
      `INSERT INTO posts (
        id, title, caption, platform_captions, media_url, media_type, thumbnail_url,
        destination_url, campaign, short_slug, link_placement, first_comment_text, pinterest_board_id,
        add_to_bio_links, platforms, scheduled_at, status,
        publish_results, metrics, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      p.id,
      p.title,
      p.caption,
      JSON.stringify(p.platformCaptions),
      p.mediaUrl,
      p.mediaType,
      p.thumbnailUrl || '',
      p.destinationUrl,
      p.campaign,
      p.shortSlug,
      p.linkPlacement || 'first_comment',
      p.firstCommentText || '',
      p.pinterestBoardId || null,
      p.addToBioLinks ? 1 : 0,
      JSON.stringify(p.platforms),
      p.scheduledAt,
      p.status,
      JSON.stringify(p.publishResults),
      JSON.stringify(p.metrics),
      p.createdAt,
      p.updatedAt
    )
    .run();
}

export async function updatePost(p: PostRecord): Promise<void> {
  const db = await getD1();
  if (!db) {
    const local = readLocalDb();
    local.posts = local.posts.map((x) => (x.id === p.id ? p : x));
    writeLocalDb(local);
    return;
  }
  await db
    .prepare(
      `UPDATE posts SET status = ?, publish_results = ?, updated_at = ? WHERE id = ?`
    )
    .bind(p.status, JSON.stringify(p.publishResults), p.updatedAt, p.id)
    .run();
}

export async function deletePostById(id: string): Promise<boolean> {
  const db = await getD1();
  if (!db) {
    const local = readLocalDb();
    const before = local.posts.length;
    local.posts = local.posts.filter((p) => p.id !== id);
    local.bioLinks = local.bioLinks.filter((b) => b.postId !== id);
    writeLocalDb(local);
    return local.posts.length < before;
  }
  await ensureD1Seeded(db);
  await db.prepare('DELETE FROM bio_links WHERE post_id = ?').bind(id).run();
  await db.prepare('DELETE FROM posts WHERE id = ?').bind(id).run();
  return true;
}

export async function getClicks(): Promise<ClickEvent[]> {
  const db = await getD1();
  if (!db) return readLocalDb().clicks;
  await ensureD1Seeded(db);
  const { results } = await db
    .prepare('SELECT * FROM clicks ORDER BY created_at ASC')
    .all();
  return results.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    postId: r.post_id ? String(r.post_id) : null,
    platform: r.platform as ClickEvent['platform'],
    destinationUrl: String(r.destination_url),
    referer: String(r.referer || ''),
    userAgent: String(r.user_agent || ''),
    createdAt: String(r.created_at),
  }));
}

export async function recordClick(c: ClickEvent): Promise<void> {
  const db = await getD1();
  if (!db) {
    const local = readLocalDb();
    local.clicks.push(c);
    writeLocalDb(local);
    return;
  }
  await ensureD1Seeded(db);
  await db
    .prepare(
      `INSERT INTO clicks (id, slug, post_id, platform, destination_url, referer, user_agent, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(c.id, c.slug, c.postId, c.platform, c.destinationUrl, c.referer, c.userAgent, c.createdAt)
    .run();
}

export async function getBioLinks(): Promise<BioLink[]> {
  const db = await getD1();
  if (!db) return readLocalDb().bioLinks;
  await ensureD1Seeded(db);
  const { results } = await db
    .prepare('SELECT * FROM bio_links ORDER BY created_at DESC')
    .all();
  return results.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    url: String(r.url),
    slug: String(r.slug),
    postId: r.post_id ? String(r.post_id) : undefined,
    active: Boolean(r.active),
    createdAt: String(r.created_at),
  }));
}

export async function getBioLinkBySlug(slug: string): Promise<BioLink | null> {
  const db = await getD1();
  if (!db) return readLocalDb().bioLinks.find((b) => b.slug === slug) || null;
  await ensureD1Seeded(db);
  const r = await db.prepare('SELECT * FROM bio_links WHERE slug = ?').bind(slug).first();
  if (!r) return null;
  return {
    id: String(r.id),
    title: String(r.title),
    url: String(r.url),
    slug: String(r.slug),
    postId: r.post_id ? String(r.post_id) : undefined,
    active: Boolean(r.active),
    createdAt: String(r.created_at),
  };
}

export async function insertBioLink(b: BioLink): Promise<void> {
  const db = await getD1();
  if (!db) {
    const local = readLocalDb();
    local.bioLinks.unshift(b);
    writeLocalDb(local);
    return;
  }
  await ensureD1Seeded(db);
  await db
    .prepare(
      `INSERT INTO bio_links (id, title, url, slug, post_id, active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(b.id, b.title, b.url, b.slug, b.postId || null, b.active ? 1 : 0, b.createdAt)
    .run();
}

export async function deleteBioLinkById(id: string): Promise<void> {
  const db = await getD1();
  if (!db) {
    const local = readLocalDb();
    local.bioLinks = local.bioLinks.filter((l) => l.id !== id);
    writeLocalDb(local);
    return;
  }
  await ensureD1Seeded(db);
  await db.prepare('DELETE FROM bio_links WHERE id = ?').bind(id).run();
}

export async function getSettings(): Promise<AppSettings> {
  const db = await getD1();
  if (!db) return readLocalDb().settings;
  await ensureD1Seeded(db);
  const row = await db
    .prepare('SELECT data FROM app_settings WHERE id = ?')
    .bind('default')
    .first();
  if (!row) return defaultSettings();
  return { ...defaultSettings(), ...JSON.parse(String(row.data)) };
}

export async function saveSettings(partial: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next = { ...current, ...partial };
  const db = await getD1();
  if (!db) {
    const local = readLocalDb();
    local.settings = next;
    writeLocalDb(local);
    return next;
  }
  await db
    .prepare('INSERT OR REPLACE INTO app_settings (id, data) VALUES (?, ?)')
    .bind('default', JSON.stringify(next))
    .run();
  return next;
}
