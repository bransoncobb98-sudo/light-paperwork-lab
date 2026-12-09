-- Rubrics on assignments and per-criterion scores on turn-ins.
ALTER TABLE assignments ADD COLUMN rubric TEXT NOT NULL DEFAULT '[]';
ALTER TABLE submissions ADD COLUMN scores TEXT NOT NULL DEFAULT '[]';
