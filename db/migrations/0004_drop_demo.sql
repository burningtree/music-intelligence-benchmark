-- The demo experiment with synthesized placeholder audio is gone; every
-- experiment is real, so the demo flags go too.
DROP INDEX IF EXISTS leaderboards_family_latest;
ALTER TABLE leaderboards DROP COLUMN demo;
CREATE INDEX leaderboards_family_latest ON leaderboards (family_code, computed_at DESC)
  WHERE family_code IS NOT NULL;
ALTER TABLE experiments DROP COLUMN demo;
ALTER TABLE tasks DROP COLUMN demo;
ALTER TABLE systems DROP COLUMN demo;
