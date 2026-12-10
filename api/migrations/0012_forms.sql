-- Forms the ensemble fill in without an account: conflicts and contact details (SM Lab),
-- and measurements (Costume Lab). Answers wait here until the owner adds or dismisses them.
CREATE TABLE forms (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  show_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  app TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  people TEXT NOT NULL DEFAULT '[]',
  extra TEXT NOT NULL DEFAULT '{}',
  open INTEGER NOT NULL DEFAULT 1,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX forms_show ON forms(show_id, kind);
CREATE TABLE form_responses (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  person_id TEXT NOT NULL DEFAULT '',
  person_name TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX form_responses_form ON form_responses(form_id, created);
