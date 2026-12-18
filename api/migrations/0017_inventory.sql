-- Theatre inventory: a shared stock list for every department, with checkouts, rentals and loans
-- (with online agreements signed by the renter), things borrowed from other theatres, and invoices.
CREATE TABLE inv_orgs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,          -- join code for the team
  pub TEXT UNIQUE,                    -- public catalog code, or NULL when the catalog is off
  owner_id TEXT NOT NULL,
  settings TEXT NOT NULL DEFAULT '{}',
  iseq INTEGER NOT NULL DEFAULT 0,    -- next item tag number
  rseq INTEGER NOT NULL DEFAULT 0,    -- next rental number
  nseq INTEGER NOT NULL DEFAULT 0,    -- next invoice number
  pbytes INTEGER NOT NULL DEFAULT 0,  -- photo bytes kept in the database
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE TABLE inv_members (
  org_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,                 -- manager | editor | viewer
  joined INTEGER NOT NULL,
  PRIMARY KEY (org_id, user_id)
);
CREATE INDEX inv_members_user ON inv_members (user_id);
CREATE TABLE inv_items (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  tag TEXT NOT NULL,
  dept TEXT NOT NULL,
  name TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1,
  state TEXT NOT NULL DEFAULT 'ok',   -- ok | repair | lost | retired
  public INTEGER NOT NULL DEFAULT 0,
  data TEXT NOT NULL DEFAULT '{}',
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX inv_items_org ON inv_items (org_id, dept);
CREATE UNIQUE INDEX inv_items_tag ON inv_items (org_id, tag);
CREATE TABLE inv_photos (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  type TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  data TEXT,                          -- base64, when photos are kept in the database
  thumb TEXT,
  created INTEGER NOT NULL
);
CREATE INDEX inv_photos_item ON inv_photos (item_id);
CREATE TABLE inv_rentals (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  num TEXT NOT NULL,
  kind TEXT NOT NULL,                 -- rent | loan | borrow
  status TEXT NOT NULL,               -- request | draft | sent | signed | out | returned | closed | cancelled
  token TEXT UNIQUE,                  -- the renter's agreement link
  data TEXT NOT NULL DEFAULT '{}',
  sig TEXT,                           -- renter's signature record
  lsig TEXT,                          -- lender's signature record
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX inv_rentals_org ON inv_rentals (org_id, status);
CREATE TABLE inv_invoices (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  rental_id TEXT,
  num TEXT NOT NULL,
  status TEXT NOT NULL,               -- draft | sent | void
  token TEXT UNIQUE,
  data TEXT NOT NULL DEFAULT '{}',
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX inv_invoices_org ON inv_invoices (org_id);
CREATE TABLE inv_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  org_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  at INTEGER NOT NULL,
  who TEXT NOT NULL,
  what TEXT NOT NULL
);
CREATE INDEX inv_log_item ON inv_log (item_id, at);
