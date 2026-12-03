-- Declarations synced from benchmark/*.yaml by `mib sync`. YAML is the source of truth.
CREATE TABLE families (
  code        text PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL,
  area        text NOT NULL,
  status      text NOT NULL,
  phase       text NOT NULL,
  sort        int  NOT NULL,
  summary     text NOT NULL,
  spec        text NOT NULL,
  tracks      text[] NOT NULL DEFAULT '{}'
);

CREATE TABLE systems (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  provider    text NOT NULL,
  weights     text NOT NULL,
  demo        boolean NOT NULL DEFAULT false,
  meta        jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE tasks (
  id          text PRIMARY KEY,
  family_code text NOT NULL REFERENCES families(code),
  title       text NOT NULL,
  protocol    text NOT NULL,
  demo        boolean NOT NULL DEFAULT false,
  config      jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE protocols (
  id          text PRIMARY KEY,
  config      jsonb NOT NULL
);

CREATE TABLE briefs (
  id          text PRIMARY KEY,
  pool        text NOT NULL,
  title       text NOT NULL,
  prompt      text NOT NULL,
  sha256      text NOT NULL,
  meta        jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE experiments (
  id          text PRIMARY KEY,
  task_id     text NOT NULL REFERENCES tasks(id),
  status      text NOT NULL,
  demo        boolean NOT NULL DEFAULT false,
  systems     text[] NOT NULL,
  config      jsonb NOT NULL DEFAULT '{}'
);

-- Generated audio, imported by `mib import`. Audio bytes live in object storage.
CREATE TABLE outputs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experiment_id text NOT NULL REFERENCES experiments(id),
  system_id     text NOT NULL REFERENCES systems(id),
  brief_id      text NOT NULL REFERENCES briefs(id),
  take          int  NOT NULL,
  source_sha256 text NOT NULL,
  audio_key     text NOT NULL,
  duration_s    double precision NOT NULL,
  lufs          double precision,
  meta          jsonb NOT NULL DEFAULT '{}',
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (experiment_id, system_id, brief_id, take)
);
CREATE INDEX outputs_brief ON outputs (experiment_id, brief_id);

-- Accounts: passkeys only.
CREATE TABLE users (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username     text NOT NULL,
  webauthn_id  bytea NOT NULL UNIQUE,
  bio          text NOT NULL DEFAULT '',
  avatar_key   text,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_username ON users (lower(username));

CREATE TABLE credentials (
  id            bytea PRIMARY KEY,
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  data          jsonb NOT NULL,          -- go-webauthn Credential
  name          text NOT NULL DEFAULT 'Passkey',
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_used_at  timestamptz
);
CREATE INDEX credentials_user ON credentials (user_id);

CREATE TABLE sessions (
  token_hash  bytea PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);

-- Short-lived WebAuthn registration / login challenges.
CREATE TABLE ceremonies (
  id          text PRIMARY KEY,
  kind        text NOT NULL,
  username    text,
  user_id     uuid,
  data        jsonb NOT NULL,
  expires_at  timestamptz NOT NULL
);

-- Listening battles and votes.
CREATE TABLE battles (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experiment_id text NOT NULL REFERENCES experiments(id),
  user_id       uuid NOT NULL REFERENCES users(id),
  brief_id      text NOT NULL REFERENCES briefs(id),
  output_a      uuid NOT NULL REFERENCES outputs(id),
  output_b      uuid NOT NULL REFERENCES outputs(id),
  created_at    timestamptz NOT NULL DEFAULT now(),
  voted_at      timestamptz,
  choice        text CHECK (choice IN ('a','b','tie','both_bad')),
  reasons       text[] NOT NULL DEFAULT '{}',
  listen_a_s    double precision,
  listen_b_s    double precision
);
CREATE INDEX battles_user ON battles (user_id, created_at DESC);
CREATE INDEX battles_voted ON battles (experiment_id) WHERE voted_at IS NOT NULL;

-- Ratings computed by workers; the API only serves them.
CREATE TABLE leaderboards (
  id            bigserial PRIMARY KEY,
  experiment_id text NOT NULL REFERENCES experiments(id),
  computed_at   timestamptz NOT NULL DEFAULT now(),
  method        text NOT NULL,
  votes         int NOT NULL,
  rows          jsonb NOT NULL
);
CREATE INDEX leaderboards_latest ON leaderboards (experiment_id, computed_at DESC);

-- Background jobs shared by Go and Python (claimed with FOR UPDATE SKIP LOCKED).
CREATE TABLE jobs (
  id          bigserial PRIMARY KEY,
  kind        text NOT NULL,
  payload     jsonb NOT NULL DEFAULT '{}',
  status      text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','done','failed')),
  attempts    int NOT NULL DEFAULT 0,
  error       text,
  run_after   timestamptz NOT NULL DEFAULT now(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX jobs_queue ON jobs (status, run_after) WHERE status = 'queued';
