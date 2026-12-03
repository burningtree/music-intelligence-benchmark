-- Editors who may read the admin pages (battle log). Granted only from the CLI
-- (`mib admin <username>`), never through the web.
ALTER TABLE users ADD COLUMN is_admin boolean NOT NULL DEFAULT false;
