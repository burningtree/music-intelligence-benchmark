-- Brief pools and their frozen releases (synced from benchmark/briefs/), and
-- generations recorded as failed in a manifest, so the brief explorer can show
-- which briefs are released, generated, missing or failed.
CREATE TABLE brief_pools (
  id          text PRIMARY KEY,
  title       text NOT NULL,
  description text NOT NULL DEFAULT '',
  owner       text NOT NULL DEFAULT '',
  source      jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE brief_releases (
  pool        text NOT NULL REFERENCES brief_pools(id),
  version     text NOT NULL,
  frozen      date,
  briefs      text[] NOT NULL,
  PRIMARY KEY (pool, version)
);

CREATE TABLE output_failures (
  experiment_id text NOT NULL REFERENCES experiments(id),
  system_id     text NOT NULL REFERENCES systems(id),
  brief_id      text NOT NULL REFERENCES briefs(id),
  take          int  NOT NULL,
  note          text NOT NULL DEFAULT '',
  recorded_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (experiment_id, system_id, brief_id, take)
);
