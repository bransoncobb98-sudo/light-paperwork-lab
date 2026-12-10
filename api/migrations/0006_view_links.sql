-- View-only links: anyone with the link can look at a show but not change it.
CREATE TABLE show_links (
  token TEXT PRIMARY KEY,
  show_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  last_view INTEGER NOT NULL DEFAULT 0
);
