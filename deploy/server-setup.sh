#!/usr/bin/env bash
# One-time server setup, run with sudo on the server:
#   sudo bash /corn/music-intelligence-benchmark/repo/deploy/server-setup.sh
# Installs PostgreSQL 18 (from apt.postgresql.org, matching development),
# creates the mib database with a random password, writes <app>/mib.env, and
# lets the app user's services run without a login session (systemd linger).
# Safe to run again: it keeps an existing database, password and mib.env.
set -euo pipefail
APP=$(cd "$(dirname "$0")/../.." && pwd)
OWNER=$(stat -c %U "$APP")
[ "$(id -u)" = 0 ] || { echo "run with sudo"; exit 1; }

if ! command -v /usr/lib/postgresql/18/bin/postgres >/dev/null; then
  apt-get install -y postgresql-common
  /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y
  apt-get install -y postgresql-18
fi
systemctl enable --now postgresql

if [ ! -f "$APP/mib.env" ]; then
  PASS=$(openssl rand -hex 24)
  sed "s/CHANGE_ME/$PASS/; s#/corn/music-intelligence-benchmark#$APP#g" "$APP/repo/deploy/mib.env.example" > "$APP/mib.env"
  chown "$OWNER:$OWNER" "$APP/mib.env"; chmod 600 "$APP/mib.env"
fi
PASS=$(sed -n 's#^DATABASE_URL=postgres://mib:\([^@]*\)@.*#\1#p' "$APP/mib.env")
PGPORT=$(sed -n 's#^DATABASE_URL=postgres://[^@]*@[^:]*:\([0-9]*\)/.*#\1#p' "$APP/mib.env")
CLUSTER_PORT=$(pg_lsclusters -h | awk '$1=="18"{print $3; exit}')
[ "$CLUSTER_PORT" = "$PGPORT" ] || echo "note: PostgreSQL 18 listens on $CLUSTER_PORT; set that port in $APP/mib.env"
sudo -u postgres psql -p "$CLUSTER_PORT" -v ON_ERROR_STOP=1 -q <<SQL
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'mib') THEN CREATE ROLE mib LOGIN PASSWORD '$PASS';
  ELSE ALTER ROLE mib LOGIN PASSWORD '$PASS'; END IF;
END \$\$;
SQL
sudo -u postgres psql -p "$CLUSTER_PORT" -tAc "SELECT 1 FROM pg_database WHERE datname='mib'" | grep -q 1 \
  || sudo -u postgres createdb -p "$CLUSTER_PORT" -O mib mib

mkdir -p "$APP/data/media" "$APP/data/generation" "$APP/bin"
chown -R "$OWNER:$OWNER" "$APP/data" "$APP/bin"
loginctl enable-linger "$OWNER"
# A current Bun for the app only (bun.lock needs a recent one); the shared one is left alone.
[ -x "$APP/tools/bun/bin/bun" ] || sudo -u "$OWNER" env BUN_INSTALL="$APP/tools/bun" bash -c "curl -fsSL https://bun.sh/install | bash"
echo "done: database mib on port $CLUSTER_PORT, settings in $APP/mib.env"
echo "next, as $OWNER: bash $APP/repo/deploy/deploy.sh"
