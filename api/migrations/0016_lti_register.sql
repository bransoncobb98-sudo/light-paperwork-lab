-- One-link LMS setup (LTI Dynamic Registration). The site admin makes a one-time setup link and gives it to a
-- school's LMS admin, who pastes it into Moodle, Canvas or Brightspace. Only a hash of the link's secret is kept.
CREATE TABLE lti_regs (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  note TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  platform_id TEXT NOT NULL DEFAULT ''
);
-- Some LMSs (Brightspace) want a different audience on the grade-token request than the token address itself.
ALTER TABLE lti_platforms ADD COLUMN token_aud TEXT NOT NULL DEFAULT '';
