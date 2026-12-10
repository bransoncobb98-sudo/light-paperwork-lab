-- Public use: per-network rate limits and the contact form.
CREATE TABLE ip_limits (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  start INTEGER NOT NULL
);
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  created INTEGER NOT NULL,
  user_id TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  page TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL
);
