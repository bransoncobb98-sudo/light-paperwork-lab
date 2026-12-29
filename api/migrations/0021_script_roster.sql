-- Script Library roster: students (and staff) a manager adds with an ID number, so they can check
-- scripts out and in with the number instead of typing their name.
CREATE TABLE sl_people (
  id TEXT PRIMARY KEY,
  lib_id TEXT NOT NULL,
  sid TEXT NOT NULL,                  -- the ID number they type or scan
  name TEXT NOT NULL,
  grp TEXT NOT NULL DEFAULT '',       -- class or period
  created INTEGER NOT NULL
);
CREATE UNIQUE INDEX sl_people_sid ON sl_people (lib_id, sid);
