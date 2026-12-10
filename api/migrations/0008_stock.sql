-- School props storage: each teacher keeps one list; students in their classes can see it.
CREATE TABLE stock (
  user_id TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  updated INTEGER NOT NULL
);
