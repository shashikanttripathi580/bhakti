CREATE TABLE IF NOT EXISTS track_views (
  track_id TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS catalog_items (
  id TEXT PRIMARY KEY,
  section TEXT NOT NULL CHECK (section IN ('aartis', 'stutis', 'mantras')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  deity_name TEXT NOT NULL DEFAULT '',
  aarti_title TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  mantra_preview TEXT NOT NULL DEFAULT '',
  blessing TEXT NOT NULL DEFAULT '',
  lyrics_json TEXT NOT NULL DEFAULT '[]',
  audio_kv_key TEXT NOT NULL DEFAULT '',
  image_kv_key TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_catalog_section_sort
  ON catalog_items (section, sort_order, created_at);

CREATE TABLE IF NOT EXISTS admin_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS app_users (
  user_key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  auth_provider TEXT NOT NULL DEFAULT 'name',
  platform TEXT NOT NULL DEFAULT 'android',
  app_version TEXT NOT NULL DEFAULT '',
  last_seen_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_app_users_last_seen
  ON app_users (last_seen_at DESC);
