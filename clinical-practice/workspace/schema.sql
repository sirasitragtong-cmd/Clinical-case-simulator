CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('guest','student','teacher','system','academic','super')),
  created TEXT NOT NULL,
  login TEXT UNIQUE,
  password_hash TEXT,
  profession TEXT NOT NULL DEFAULT 'pharmacy',
  year INTEGER,
  recovery_hash TEXT
);
--> statement-breakpoint
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX sessions_user ON sessions(user_id);
--> statement-breakpoint
CREATE TABLE auth_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX auth_limits_expiry ON auth_limits(expires);
--> statement-breakpoint
CREATE TABLE privacy_requests (id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),kind TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'open',created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS classes (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id), name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
 join_code TEXT NOT NULL UNIQUE, invite_expiry INTEGER NOT NULL, invite_uses INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS memberships (
 class_id TEXT NOT NULL REFERENCES classes(id), user_id TEXT NOT NULL REFERENCES users(id), created INTEGER NOT NULL,
 PRIMARY KEY(class_id,user_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS membership_lookup ON memberships(user_id,class_id);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS join_limits (user_id TEXT PRIMARY KEY, window INTEGER NOT NULL, tries INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS questions (
 id TEXT PRIMARY KEY, family TEXT NOT NULL, owner_id TEXT NOT NULL REFERENCES users(id), scope TEXT NOT NULL DEFAULT 'private' CHECK(scope IN ('central','private')),
 state TEXT NOT NULL CHECK(state IN ('draft','review','published','returned','retired')), format TEXT NOT NULL CHECK(format IN ('mcq','branch','voice')),
 title TEXT NOT NULL, disease TEXT NOT NULL DEFAULT '', skill TEXT NOT NULL, content_json TEXT NOT NULL, synthetic INTEGER NOT NULL DEFAULT 0,
 rights INTEGER NOT NULL DEFAULT 0, consent INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 1, reviewer_id TEXT REFERENCES users(id),
 source_url TEXT NOT NULL DEFAULT '', section TEXT NOT NULL DEFAULT '', review_note TEXT NOT NULL DEFAULT '',
 created INTEGER NOT NULL, updated INTEGER NOT NULL, UNIQUE(family,version),
 CHECK(state!='published' OR (synthetic=0 AND reviewer_id IS NOT NULL AND reviewer_id<>owner_id AND rights=1 AND length(source_url)>0 AND length(section)>0 AND (scope='private' OR consent=1)))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS question_scope_state ON questions(scope,state,format);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS staff_events_audit (id TEXT PRIMARY KEY, actor_id TEXT NOT NULL, action TEXT NOT NULL, target_id TEXT NOT NULL, reason TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS staff_audit_created ON staff_events_audit(created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS events (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, scope TEXT NOT NULL CHECK(scope IN ('official','classroom')), class_id TEXT REFERENCES classes(id),
 arena TEXT NOT NULL CHECK(arena IN ('disease','skill','integrated')), starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL,
 release_at INTEGER NOT NULL, seconds INTEGER NOT NULL CHECK(seconds BETWEEN 5 AND 3600), question_ids TEXT NOT NULL, creator_id TEXT NOT NULL REFERENCES users(id),
 safety_required INTEGER NOT NULL DEFAULT 0, season TEXT, designated INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'published',
 created INTEGER NOT NULL, CHECK(starts_at<ends_at AND ends_at<=release_at), CHECK((scope='official' AND class_id IS NULL) OR (scope='classroom' AND class_id IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS event_window ON events(scope,status,starts_at,ends_at);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS official_season_arena ON events(season,arena) WHERE designated=1 AND scope='official' AND status='published';
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS guidelines (id TEXT PRIMARY KEY, title TEXT NOT NULL, organization TEXT NOT NULL, version TEXT NOT NULL, source_url TEXT NOT NULL, section TEXT NOT NULL,
 summary TEXT NOT NULL, updated INTEGER NOT NULL, next_review INTEGER NOT NULL, reviewer_id TEXT NOT NULL REFERENCES users(id), status TEXT NOT NULL DEFAULT 'current');
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS academic_issues (
 id TEXT PRIMARY KEY, reporter_id TEXT NOT NULL REFERENCES users(id), attempt_id TEXT NOT NULL, question_id TEXT NOT NULL REFERENCES questions(id), reason TEXT NOT NULL,
 source_url TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open', resolution TEXT NOT NULL DEFAULT '', reviewer_id TEXT REFERENCES users(id), created INTEGER NOT NULL, updated INTEGER NOT NULL,
 UNIQUE(reporter_id,attempt_id,question_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS academic_issues_state ON academic_issues(status,updated);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS learn_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('training','competition','orientation')),
  event_id TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','submitted','abandoned')),
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  submitted INTEGER,
  score_bp INTEGER,
  eligible INTEGER NOT NULL DEFAULT 0,
  safety TEXT,
  xp INTEGER NOT NULL DEFAULT 0,
  day TEXT NOT NULL,
  units INTEGER NOT NULL DEFAULT 0,
  client_key TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  UNIQUE(user_id,client_key),
  UNIQUE(user_id,event_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS learn_user_history ON learn_attempts(user_id,status,submitted DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS learn_user_quota ON learn_attempts(user_id,day,mode);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS learn_results ON learn_attempts(event_id,status,eligible,score_bp);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS learn_one_practice ON learn_attempts(user_id,mode) WHERE status='active' AND mode IN ('training','orientation');
