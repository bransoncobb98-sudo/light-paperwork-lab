-- Shared shows: a share code, collaborators, a revision counter for merging, a turn lock, and group turn-ins.
ALTER TABLE shows ADD COLUMN rev INTEGER NOT NULL DEFAULT 0;
CREATE TABLE show_shares (
  show_id TEXT PRIMARY KEY REFERENCES shows(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  mode TEXT NOT NULL DEFAULT 'live',          -- live | turns
  lock_user TEXT,
  lock_at INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL
);
CREATE TABLE show_members (
  show_id TEXT NOT NULL REFERENCES shows(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined INTEGER NOT NULL,
  seen INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (show_id, user_id)
);
CREATE INDEX show_members_user ON show_members(user_id);
ALTER TABLE submissions ADD COLUMN group_key TEXT NOT NULL DEFAULT '';
