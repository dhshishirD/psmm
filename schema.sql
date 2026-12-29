CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  caption TEXT NOT NULL,
  platform_captions TEXT NOT NULL DEFAULT '{}',
  media_url TEXT NOT NULL DEFAULT '',
  media_type TEXT NOT NULL DEFAULT 'none',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  destination_url TEXT NOT NULL DEFAULT '',
  campaign TEXT NOT NULL DEFAULT 'organic',
  short_slug TEXT NOT NULL,
  link_placement TEXT NOT NULL DEFAULT 'first_comment',
  first_comment_text TEXT NOT NULL DEFAULT '',
  pinterest_board_id TEXT,
  add_to_bio_links INTEGER NOT NULL DEFAULT 0,
  platforms TEXT NOT NULL DEFAULT '[]',
  scheduled_at TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  publish_results TEXT NOT NULL DEFAULT '{}',
  metrics TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(short_slug);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);

CREATE TABLE IF NOT EXISTS clicks (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  post_id TEXT,
  platform TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  referer TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_clicks_post_id ON clicks(post_id);
CREATE INDEX IF NOT EXISTS idx_clicks_created_at ON clicks(created_at);

CREATE TABLE IF NOT EXISTS bio_links (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  slug TEXT NOT NULL,
  post_id TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bio_links_slug ON bio_links(slug);

CREATE TABLE IF NOT EXISTS app_settings (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);
