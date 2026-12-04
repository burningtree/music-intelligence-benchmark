-- A judge may show their judge-profile answers on their public profile. Off
-- by default: answers stay private until the judge chooses otherwise. Either
-- way they are used in aggregate.
ALTER TABLE users ADD COLUMN profile_public boolean NOT NULL DEFAULT false;
