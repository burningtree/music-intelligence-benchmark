-- Judge profiles: links on public profiles, a privacy setting for favourite
-- models, the judge questionnaire asked after signing up, and achievements
-- (spec: evaluation, XP). Questionnaire answers are private: shown only to
-- their judge, used only in aggregate.

-- Up to six web or social links (X, Spotify, RateYourMusic…), shown on the profile.
ALTER TABLE users ADD COLUMN links text[] NOT NULL DEFAULT '{}';

-- Favourite models on the public profile: every system (full), only totals by
-- kind of weights (aggregate), or nothing (hidden). The judge always sees all.
ALTER TABLE users ADD COLUMN taste_visibility text NOT NULL DEFAULT 'full'
  CHECK (taste_visibility IN ('full', 'aggregate', 'hidden'));

-- When the judge answered or dismissed the questionnaire; until then it is offered.
ALTER TABLE users ADD COLUMN onboarded_at timestamptz;

-- Every saved set of answers, never updated: the latest is current, and a vote
-- can be matched with the profile its judge had when voting.
CREATE TABLE judge_profiles (
  id            bigserial PRIMARY KEY,
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  questionnaire text NOT NULL,          -- judge-v1: stable question and answer ids
  answers       jsonb NOT NULL,         -- {"music": ["producer"], "creating": "hobbyist", …}
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX judge_profiles_user ON judge_profiles (user_id, created_at DESC);

-- Earned once each; the list of achievements and their XP lives in the API (achievements.go).
CREATE TABLE achievements (
  user_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code      text NOT NULL,
  earned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, code)
);

-- Earn an achievement and its XP, once (returns whether it was new).
CREATE FUNCTION award_achievement(p_user uuid, p_code text, p_xp integer, p_at timestamptz) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE
  n integer;
BEGIN
  INSERT INTO achievements (user_id, code, earned_at) VALUES (p_user, p_code, p_at) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n = 0 THEN
    RETURN false;
  END IF;
  IF p_xp > 0 THEN
    INSERT INTO xp_events (user_id, kind, amount, idempotency_key, rule_version, created_at)
    VALUES (p_user, 'achievement.' || p_code, p_xp, 'achievement.' || p_code || ':' || p_user, 1, p_at)
    ON CONFLICT (idempotency_key) DO NOTHING;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n > 0 THEN
      UPDATE users SET xp = xp + p_xp WHERE id = p_user;
    END IF;
  END IF;
  RETURN true;
END $$;

-- Battle milestones already reached, dated at the vote that reached them
-- (the same XP as achievements.go: 1 → 25, 10 → 25, 100 → 100, 1000 → 250).
SELECT award_achievement(v.user_id, 'votes.' || m.n, m.xp, v.voted_at)
  FROM (SELECT user_id, voted_at, row_number() OVER (PARTITION BY user_id ORDER BY voted_at) AS rn
          FROM battles WHERE voted_at IS NOT NULL) v
  JOIN (VALUES (1, 25), (10, 25), (100, 100), (1000, 250)) AS m(n, xp) ON v.rn = m.n
 ORDER BY v.voted_at;
