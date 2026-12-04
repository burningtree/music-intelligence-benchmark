-- AI judges. A service account stands for one model that judges battles
-- through an agent (its username names the model, e.g. gpt-6.2-sol). It has no
-- passkey; it signs in with API keys created by editors on the Users page.
ALTER TABLE users ADD COLUMN kind text NOT NULL DEFAULT 'person' CHECK (kind IN ('person', 'service'));
-- What a service account represents ("GPT-6.2 sol, Codex CLI"), shown to editors.
ALTER TABLE users ADD COLUMN note text NOT NULL DEFAULT '';

CREATE TABLE api_keys (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key_hash     bytea NOT NULL UNIQUE,      -- sha256 of the key; the key itself is shown once
  prefix       text NOT NULL,              -- its first characters, so editors can tell keys apart
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz,
  revoked_at   timestamptz
);
CREATE INDEX api_keys_user ON api_keys (user_id);

-- Why the listener chose as they did, in their own words (optional for people,
-- required for AI judges). Editors only.
ALTER TABLE battles ADD COLUMN comment text CHECK (char_length(comment) <= 2000);

-- Who cast the votes a board is computed from: people, or AI judges. The two are
-- never pooled (spec: automatic scores are reported apart from human preference).
ALTER TABLE leaderboards ADD COLUMN judges text NOT NULL DEFAULT 'human' CHECK (judges IN ('human', 'ai'));
