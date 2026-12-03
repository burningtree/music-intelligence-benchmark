-- Two ways to leave a battle unanswered:
--   put back (put_back_at): "New battle" or changed battle preferences. The
--     battle is set aside; its pair may be dealt to the listener again later.
--   skipped (skipped_at): the listener pressed Skip. That pair is never dealt
--     to them again.
-- Neither counts. Until now "New battle" recorded a skip, so every existing
-- skip was really a put-back.
ALTER TABLE battles ADD COLUMN put_back_at timestamptz;
UPDATE battles SET put_back_at = skipped_at, skipped_at = NULL WHERE skipped_at IS NOT NULL;
