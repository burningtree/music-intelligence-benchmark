-- XP: experience points for judging. A record of contribution that never
-- changes a vote's weight (spec: evaluation, XP). Kept as an append-only
-- ledger, so rules can change, rewards can be audited and reversed, and new
-- kinds of reward (achievements, streaks, challenges) need no new tables.

CREATE TABLE xp_events (
  id              bigserial PRIMARY KEY,
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind            text NOT NULL,          -- battle.judged, battle.listening, later achievement.*, xp.adjustment…
  amount          integer NOT NULL,       -- negative for a reversal
  source_id       uuid,                   -- the battle, for battle.* events
  idempotency_key text NOT NULL UNIQUE,   -- one reward per reason, e.g. battle.judged:<battle id>
  rule_version    integer NOT NULL,
  meta            jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX xp_events_user ON xp_events (user_id, created_at);
CREATE INDEX xp_events_created ON xp_events (created_at);

-- The running total, for the header and the all-time board.
ALTER TABLE users ADD COLUMN xp integer NOT NULL DEFAULT 0;

-- Rule version 1, for one voted battle (idempotent; returns the XP added):
--   battle.judged     10 XP for every valid vote, by anyone.
--   battle.listening  up to 10 XP more for listening in the web player: each
--                     song counts up to min(60 s, its length) of distinct
--                     seconds heard; the less-heard song sets the bonus. A
--                     side marked unlistenable is left out. Votes cast without
--                     the player (AI judges, MCP) have no measured listening.
CREATE FUNCTION award_battle_xp(battle uuid) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE
  b       record;
  cap_a   double precision;
  cap_b   double precision;
  share   double precision;
  bonus   integer := 0;
  gained  integer := 0;
  n       integer;
BEGIN
  SELECT bt.id, bt.user_id, bt.voted_at, bt.via, bt.unlistenable, u.kind,
         coalesce(bt.listen_a_s, 0) AS heard_a, coalesce(bt.listen_b_s, 0) AS heard_b,
         oa.duration_s AS dur_a, ob.duration_s AS dur_b
    INTO b
    FROM battles bt JOIN users u ON u.id = bt.user_id
    JOIN outputs oa ON oa.id = bt.output_a JOIN outputs ob ON ob.id = bt.output_b
   WHERE bt.id = battle AND bt.voted_at IS NOT NULL;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  INSERT INTO xp_events (user_id, kind, amount, source_id, idempotency_key, rule_version, created_at)
  VALUES (b.user_id, 'battle.judged', 10, b.id, 'battle.judged:' || b.id, 1, b.voted_at)
  ON CONFLICT (idempotency_key) DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  gained := gained + 10 * n;

  IF b.via IS NULL AND b.kind <> 'service' THEN
    cap_a := greatest(1, least(60, b.dur_a));
    cap_b := greatest(1, least(60, b.dur_b));
    share := CASE b.unlistenable
      WHEN 'both' THEN 0
      WHEN 'a' THEN least(1, b.heard_b / cap_b)
      WHEN 'b' THEN least(1, b.heard_a / cap_a)
      ELSE least(1, b.heard_a / cap_a, b.heard_b / cap_b)
    END;
    bonus := floor(10 * share + 1e-9)::integer;
    IF bonus > 0 THEN
      INSERT INTO xp_events (user_id, kind, amount, source_id, idempotency_key, rule_version, meta, created_at)
      VALUES (b.user_id, 'battle.listening', bonus, b.id, 'battle.listening:' || b.id, 1,
              jsonb_build_object('heard_a_s', round(b.heard_a::numeric, 1), 'heard_b_s', round(b.heard_b::numeric, 1),
                                 'cap_a_s', round(cap_a::numeric, 1), 'cap_b_s', round(cap_b::numeric, 1)),
              b.voted_at)
      ON CONFLICT (idempotency_key) DO NOTHING;
      GET DIAGNOSTICS n = ROW_COUNT;
      gained := gained + bonus * n;
    END IF;
  END IF;

  IF gained <> 0 THEN
    UPDATE users SET xp = xp + gained WHERE id = b.user_id;
  END IF;
  RETURN gained;
END $$;

-- Every vote cast so far earns its XP, dated when it was cast.
SELECT award_battle_xp(id) FROM battles WHERE voted_at IS NOT NULL ORDER BY voted_at;
