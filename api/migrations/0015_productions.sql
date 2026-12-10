-- Productions: one code links a whole design and production team. The technical director (TD)
-- sets each department's budget; members link their lab shows so others can import from them.
CREATE TABLE productions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  owner_id TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}',
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE TABLE production_members (
  production_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  dept TEXT NOT NULL DEFAULT '',
  joined INTEGER NOT NULL,
  PRIMARY KEY (production_id, user_id)
);
CREATE INDEX production_members_user ON production_members(user_id);
CREATE TABLE production_shows (
  production_id TEXT NOT NULL,
  show_id TEXT NOT NULL,
  added_by TEXT NOT NULL,
  added INTEGER NOT NULL,
  PRIMARY KEY (production_id, show_id)
);
CREATE INDEX production_shows_show ON production_shows(show_id);
