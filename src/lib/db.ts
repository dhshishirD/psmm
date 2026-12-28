import fs from 'node:fs';
import path from 'node:path';
import { AppSettings, BioLink, ClickEvent, PostRecord } from './types';

interface DatabaseSchema {
  posts: PostRecord[];
  clicks: ClickEvent[];
  bioLinks: BioLink[];
  settings: AppSettings;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'smm-db.json');

function defaultSettings(): AppSettings {
  return {
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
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

function seedDatabase(): DatabaseSchema {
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
        destinationUrl: 'https://example.com/cv-checklist',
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
        destinationUrl: 'https://example.com/interview-prep',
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
        destinationUrl: 'https://example.com/cv-checklist?utm_source=pinterest',
        referer: 'https://www.pinterest.com/',
        userAgent: 'Mozilla/5.0',
        createdAt: yesterday,
      },
      {
        id: 'clk_2',
        slug: sampleSlug,
        postId: samplePostId,
        platform: 'pinterest',
        destinationUrl: 'https://example.com/cv-checklist?utm_source=pinterest',
        referer: 'https://www.pinterest.com/',
        userAgent: 'Mozilla/5.0',
        createdAt: now.toISOString(),
      },
      {
        id: 'clk_3',
        slug: sampleSlug,
        postId: samplePostId,
        platform: 'facebook',
        destinationUrl: 'https://example.com/cv-checklist?utm_source=facebook',
        referer: 'https://l.facebook.com/',
        userAgent: 'Mozilla/5.0',
        createdAt: now.toISOString(),
      },
      {
        id: 'clk_4',
        slug: sampleSlug,
        postId: samplePostId,
        platform: 'instagram',
        destinationUrl: 'https://example.com/cv-checklist?utm_source=instagram',
        referer: 'http://localhost:3000/links',
        userAgent: 'Mozilla/5.0',
        createdAt: now.toISOString(),
      },
    ],
    bioLinks: [
      {
        id: 'bio_1',
        title: '5 CV Mistakes Costing You Interviews (Free Checklist)',
        url: 'https://example.com/cv-checklist',
        slug: sampleSlug,
        postId: samplePostId,
        active: true,
        createdAt: yesterday,
      },
    ],
    settings: defaultSettings(),
  };
}

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = seedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw) as DatabaseSchema;
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}
