-- Sound Lab shares accounts and classes with Light Lab. Each show and assignment belongs to one app.
ALTER TABLE shows ADD COLUMN app TEXT NOT NULL DEFAULT 'light';
ALTER TABLE assignments ADD COLUMN app TEXT NOT NULL DEFAULT 'light';
