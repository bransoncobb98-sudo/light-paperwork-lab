-- LTI 1.3: connect the labs to an LMS such as Schoology.
CREATE TABLE lti_platforms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  iss TEXT NOT NULL,
  client_id TEXT NOT NULL,
  auth_url TEXT NOT NULL,
  token_url TEXT NOT NULL,
  jwks_url TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE UNIQUE INDEX lti_platforms_key ON lti_platforms(iss, client_id);
CREATE TABLE lti_state (state TEXT PRIMARY KEY, nonce TEXT NOT NULL, platform_id TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE lti_users (platform_id TEXT NOT NULL, sub TEXT NOT NULL, user_id TEXT NOT NULL, PRIMARY KEY (platform_id, sub));
CREATE INDEX lti_users_user ON lti_users(user_id);
CREATE TABLE lti_contexts (platform_id TEXT NOT NULL, deployment TEXT NOT NULL, context_id TEXT NOT NULL, class_id TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', PRIMARY KEY (platform_id, deployment, context_id));
CREATE INDEX lti_contexts_class ON lti_contexts(class_id);
CREATE TABLE lti_links (platform_id TEXT NOT NULL, deployment TEXT NOT NULL, link_id TEXT NOT NULL, class_id TEXT NOT NULL, assignment_id TEXT NOT NULL DEFAULT '', lineitem TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', PRIMARY KEY (platform_id, deployment, link_id));
CREATE INDEX lti_links_assignment ON lti_links(assignment_id);
CREATE TABLE lti_codes (code_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, dest TEXT NOT NULL DEFAULT '{}', expires INTEGER NOT NULL);
CREATE TABLE lti_dl (id TEXT PRIMARY KEY, platform_id TEXT NOT NULL, deployment TEXT NOT NULL, user_id TEXT NOT NULL, class_id TEXT NOT NULL, return_url TEXT NOT NULL, data TEXT NOT NULL DEFAULT '', expires INTEGER NOT NULL);
