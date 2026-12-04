-- OAuth 2.1 for MCP clients (ChatGPT and others): a chat app registers itself,
-- a signed-in person approves it on the site and picks the account it acts as
-- (themselves; editors may also pick an AI judge), and the app gets a token.

-- Apps that registered themselves (RFC 7591 dynamic client registration).
CREATE TABLE oauth_clients (
  id            text PRIMARY KEY,
  name          text NOT NULL DEFAULT '',
  redirect_uris text[] NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- One-time codes from the consent page, exchanged for tokens within minutes.
CREATE TABLE oauth_codes (
  code_hash      bytea PRIMARY KEY,
  client_id      text NOT NULL REFERENCES oauth_clients(id) ON DELETE CASCADE,
  user_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- the account the app acts as
  granted_by     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- who approved it
  redirect_uri   text NOT NULL,
  code_challenge text NOT NULL,                                          -- PKCE, S256
  scope          text NOT NULL DEFAULT '',
  expires_at     timestamptz NOT NULL,
  used_at        timestamptz
);

-- A connection: an access token and its refresh token (rotated on use).
CREATE TABLE oauth_tokens (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id          text NOT NULL REFERENCES oauth_clients(id) ON DELETE CASCADE,
  user_id            uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  granted_by         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  access_hash        bytea NOT NULL UNIQUE,
  refresh_hash       bytea NOT NULL UNIQUE,
  scope              text NOT NULL DEFAULT '',
  created_at         timestamptz NOT NULL DEFAULT now(),
  access_expires_at  timestamptz NOT NULL,
  refresh_expires_at timestamptz NOT NULL,
  last_used_at       timestamptz,
  revoked_at         timestamptz
);
CREATE INDEX oauth_tokens_granted_by ON oauth_tokens (granted_by);
CREATE INDEX oauth_tokens_user ON oauth_tokens (user_id);

-- How a vote was cast: NULL in the web player, 'mcp' through a chat app. A
-- person's MCP votes were chosen by a model listening for them, so they can be
-- told apart from votes cast by ear.
ALTER TABLE battles ADD COLUMN via text CHECK (via IN ('mcp'));
