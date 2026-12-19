-- Sign-in links carry their own one-time token instead of the 6-digit code.
ALTER TABLE login_codes ADD COLUMN link_hash TEXT;
-- Rate-limit rows are keyed by a hash of the network address now; clear the old ones.
DELETE FROM ip_limits;
-- Venue submitters' emails are no longer stored; keep only what's needed.
UPDATE venues SET submitted_email='' WHERE submitted_by IS NULL;
