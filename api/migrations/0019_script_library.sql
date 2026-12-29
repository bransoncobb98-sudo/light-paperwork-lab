-- Script Library: a theatre program's own scripts (copies, labels, checkouts) and the rental
-- materials it gets from licensors (numbered books, who has each one, the return date).
CREATE TABLE sl_libs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,          -- join code for the team
  owner_id TEXT NOT NULL,
  settings TEXT NOT NULL DEFAULT '{}',
  cseq INTEGER NOT NULL DEFAULT 0,    -- next copy tag number
  rseq INTEGER NOT NULL DEFAULT 0,    -- next rental number
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE TABLE sl_members (
  lib_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,                 -- manager | editor | viewer
  joined INTEGER NOT NULL,
  PRIMARY KEY (lib_id, user_id)
);
CREATE INDEX sl_members_user ON sl_members (user_id);
CREATE TABLE sl_titles (
  id TEXT PRIMARY KEY,
  lib_id TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL DEFAULT '{}',
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX sl_titles_lib ON sl_titles (lib_id);
CREATE TABLE sl_copies (
  id TEXT PRIMARY KEY,
  lib_id TEXT NOT NULL,
  title_id TEXT NOT NULL,
  tag TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'ok',   -- ok | worn | lost | retired
  data TEXT NOT NULL DEFAULT '{}',    -- condition, note, and the current checkout
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX sl_copies_title ON sl_copies (title_id);
CREATE UNIQUE INDEX sl_copies_tag ON sl_copies (lib_id, tag);
CREATE TABLE sl_loans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lib_id TEXT NOT NULL,
  copy_id TEXT NOT NULL,
  title_id TEXT NOT NULL,
  who TEXT NOT NULL,                  -- cleared a year after the copy comes back
  grp TEXT NOT NULL DEFAULT '',
  out INTEGER NOT NULL,
  due TEXT NOT NULL DEFAULT '',
  back INTEGER,
  by_out TEXT NOT NULL DEFAULT '',
  by_back TEXT NOT NULL DEFAULT ''
);
CREATE INDEX sl_loans_copy ON sl_loans (copy_id, out);
CREATE INDEX sl_loans_lib ON sl_loans (lib_id, back);
CREATE TABLE sl_rentals (
  id TEXT PRIMARY KEY,
  lib_id TEXT NOT NULL,
  num TEXT NOT NULL,
  status TEXT NOT NULL,               -- ordered | here | out | collected | shipped | closed
  data TEXT NOT NULL DEFAULT '{}',
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX sl_rentals_lib ON sl_rentals (lib_id, status);
