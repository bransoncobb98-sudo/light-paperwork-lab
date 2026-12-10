-- SM Lab distribution lists: a log of emails sent (for daily limits) and unsubscribes per show.
CREATE TABLE mail_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  show_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  at INTEGER NOT NULL,
  n INTEGER NOT NULL
);
CREATE INDEX mail_log_at ON mail_log(at);
CREATE INDEX mail_log_user ON mail_log(user_id, at);
CREATE TABLE mail_optout (
  email TEXT NOT NULL,
  show_id TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (email, show_id)
);
