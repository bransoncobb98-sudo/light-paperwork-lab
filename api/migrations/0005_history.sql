-- Revision history: saved versions of each show (automatic every 10 minutes of work, plus named ones).
CREATE TABLE show_versions (
  id TEXT PRIMARY KEY,
  show_id TEXT NOT NULL,
  rev INTEGER NOT NULL DEFAULT 0,
  user_id TEXT NOT NULL DEFAULT '',
  saved INTEGER NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  auto INTEGER NOT NULL DEFAULT 1,
  summary TEXT NOT NULL DEFAULT '{}',
  data TEXT NOT NULL
);
CREATE INDEX show_versions_show ON show_versions(show_id, saved DESC);
