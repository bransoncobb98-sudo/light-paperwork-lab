-- Google Classroom links: which Classroom course a class posts to, and which Classroom assignment an assignment became.
ALTER TABLE classes ADD COLUMN gc_course TEXT NOT NULL DEFAULT '';
ALTER TABLE assignments ADD COLUMN gc_work TEXT NOT NULL DEFAULT '';
