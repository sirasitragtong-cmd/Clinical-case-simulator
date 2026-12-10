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
CREATE INDEX IF NOT EXISTS learn_user_history ON learn_attempts(user_id,status,submitted DESC);
CREATE INDEX IF NOT EXISTS learn_user_quota ON learn_attempts(user_id,day,mode);
CREATE INDEX IF NOT EXISTS learn_results ON learn_attempts(event_id,status,eligible,score_bp);
CREATE UNIQUE INDEX IF NOT EXISTS learn_one_practice ON learn_attempts(user_id,mode) WHERE status='active' AND mode IN ('training','orientation');
