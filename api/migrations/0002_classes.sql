-- Classes, assignments and turned-in work with teacher review.
CREATE TABLE classes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created INTEGER NOT NULL,
  archived INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX classes_teacher ON classes(teacher_id);

CREATE TABLE enrollments (
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined INTEGER NOT NULL,
  PRIMARY KEY (class_id, user_id)
);
CREATE INDEX enrollments_user ON enrollments(user_id);

CREATE TABLE assignments (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due TEXT NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL
);
CREATE INDEX assignments_class ON assignments(class_id, created);

-- One submission per student per assignment ('' = not tied to an assignment); resubmitting replaces the copy.
CREATE TABLE submissions (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  assignment_id TEXT NOT NULL DEFAULT '',
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  show_id TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL,
  meta TEXT NOT NULL DEFAULT '{}',
  submitted INTEGER NOT NULL,
  versions INTEGER NOT NULL DEFAULT 1,
  grade TEXT NOT NULL DEFAULT '',
  feedback TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '[]',
  returned INTEGER NOT NULL DEFAULT 0,
  reviewed INTEGER NOT NULL DEFAULT 0,
  UNIQUE (class_id, assignment_id, user_id)
);
CREATE INDEX submissions_class ON submissions(class_id);
CREATE INDEX submissions_user ON submissions(user_id);
