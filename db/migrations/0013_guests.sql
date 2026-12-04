-- Guests: anyone can try battles without an account. The first battle makes a
-- guest account (username guest-<hex>) kept by a long-lived session cookie in
-- that browser. Guests vote exactly like everyone else, see their history and
-- the systems they prefer, but their votes never enter a leaderboard. When a
-- guest registers, the same account becomes a person (username and passkey
-- added), so its history stays and its votes start counting.
ALTER TABLE users DROP CONSTRAINT users_kind_check;
ALTER TABLE users ADD CONSTRAINT users_kind_check CHECK (kind IN ('person', 'service', 'guest'));
CREATE INDEX users_guests ON users (created_at) WHERE kind = 'guest';
CREATE INDEX battles_user_voted ON battles (user_id, voted_at DESC) WHERE voted_at IS NOT NULL;
