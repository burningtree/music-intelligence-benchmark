-- The capability registry (benchmark/capabilities.yaml), loaded by `mib sync`:
-- features (what a catalog entry can do) and specs (its measurable properties).
CREATE TABLE capabilities (
  id         text PRIMARY KEY,
  kind       text NOT NULL CHECK (kind IN ('feature', 'spec')),
  grp        text NOT NULL,
  label      text NOT NULL,
  definition text NOT NULL,
  families   text[] NOT NULL DEFAULT '{}',
  type       text,
  unit       text,
  sort       integer NOT NULL
);
CREATE TABLE capability_groups (
  id    text PRIMARY KEY,
  label text NOT NULL,
  sort  integer NOT NULL
);

-- A judge's relation to a catalog entry: using it, tried it or wants to try
-- it, and whether they would like MIB to benchmark it. Shown only as counts on
-- the model's page, never per person, and never mixed with benchmark results.
CREATE TABLE model_interest (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  model_id   text NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  status     text CHECK (status IN ('using', 'tried', 'want')),
  request    boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, model_id)
);
CREATE INDEX model_interest_model ON model_interest (model_id);
