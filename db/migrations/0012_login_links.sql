-- One-time sign-in links, made by `mib login-link <username>` on the server.
-- Passkeys belong to one domain, so an account moved to a new domain (or a
-- listener who lost every passkey) signs in once with a link and adds a passkey.
CREATE TABLE login_links (
  token_hash bytea PRIMARY KEY,               -- sha256 of the token; the token is shown once
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);
