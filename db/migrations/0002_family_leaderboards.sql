-- Family leaderboards: one ranking per benchmark family, pooled over the votes of
-- all its experiments. Demo experiments get their own board so placeholder audio
-- never mixes with real results. A row now belongs to an experiment or a family.
ALTER TABLE leaderboards ALTER COLUMN experiment_id DROP NOT NULL;
ALTER TABLE leaderboards ADD COLUMN family_code text REFERENCES families(code);
ALTER TABLE leaderboards ADD COLUMN demo boolean NOT NULL DEFAULT false;
ALTER TABLE leaderboards ADD COLUMN experiments text[] NOT NULL DEFAULT '{}';
ALTER TABLE leaderboards ADD CONSTRAINT leaderboards_scope
  CHECK ((experiment_id IS NULL) <> (family_code IS NULL));
CREATE INDEX leaderboards_family_latest ON leaderboards (family_code, demo, computed_at DESC)
  WHERE family_code IS NOT NULL;
