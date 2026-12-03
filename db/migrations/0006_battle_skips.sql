-- A listener may skip a battle to get a new one. The skip is recorded (and shown
-- in the admin log); a skipped battle is never dealt again and never counts.
ALTER TABLE battles ADD COLUMN skipped_at timestamptz;
