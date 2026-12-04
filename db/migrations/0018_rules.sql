-- Agreeing to the community rules: required before the first battle (spec:
-- community, Community rules). One row per judge and version, so a change of
-- rules asks everyone again and the history stays.
CREATE TABLE rule_acceptances (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  version     integer NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, version)
);
