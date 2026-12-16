#!/usr/bin/env bash
#
# MarkaSphere — restore a backup into a scratch database and prove it is whole.
#
#   bash restore.sh /path/to/backup-YYYYMMDDTHHMMSSZ.tar.age
#
# It never writes to the production database. It always restores into
# `markasphere_restore_test`, compares row counts against the production
# database, prints a report, and drops the scratch database unless --keep is
# passed. Any mismatch stops the run.
set -euo pipefail

BACKUP="${1:?usage: restore.sh <backup file> [--keep]}"
KEEP="${2:-}"
PROD_DB="${PROD_DB:-markasphere}"
TEST_DB="markasphere_restore_test"
APP_DIR="${APP_DIR:-/srv/markasphere}"
AGE_KEY="${AGE_KEY:-/root/.age/markasphere.key}"

log() { printf '\n\033[1m== %s\033[0m\n' "$*"; }

[ -f "$BACKUP" ] || { echo "backup not found: $BACKUP"; exit 1; }
[ -f "$AGE_KEY" ] || { echo "age key not found: $AGE_KEY"; exit 1; }

WORK="$(mktemp -d)"
cleanup() {
  if [ "$KEEP" != "--keep" ]; then
    sudo -u postgres dropdb --if-exists "$TEST_DB" || true
    log "scratch database dropped"
  else
    log "scratch database kept: $TEST_DB"
  fi
  rm -rf "$WORK"
}
trap cleanup EXIT

log "1. Decrypt and unpack"
age -d -i "$AGE_KEY" -o "$WORK/backup.tar" "$BACKUP"
tar -xf "$WORK/backup.tar" -C "$WORK"

log "2. Row counts in production (before)"
sudo -u postgres psql -d "$PROD_DB" -Atc "
  select relname || '=' || n_live_tup
  from pg_stat_user_tables order by relname" > "$WORK/counts-before.txt"
cat "$WORK/counts-before.txt"

log "3. Restore into $TEST_DB"
sudo -u postgres dropdb --if-exists "$TEST_DB"
sudo -u postgres createdb "$TEST_DB"
sudo -u postgres pg_restore -d "$TEST_DB" --no-owner --no-privileges "$WORK/db.dump"

log "4. Row counts in the restored copy"
sudo -u postgres psql -d "$TEST_DB" -Atc "
  select relname || '=' || n_live_tup
  from pg_stat_user_tables order by relname" > "$WORK/counts-after.txt"
cat "$WORK/counts-after.txt"

log "5. Compare"
if diff -u "$WORK/counts-before.txt" "$WORK/counts-after.txt" > "$WORK/diff.txt"; then
  echo "counts match"
else
  echo "MISMATCH — the restored copy does not match production:"
  cat "$WORK/diff.txt"
  exit 2
fi

log "6. Uploads archive"
tar --zstd -tf "$WORK/uploads.tar.zst" | head -5
echo "files in archive: $(tar --zstd -tf "$WORK/uploads.tar.zst" | wc -l)"
echo "files on disk:    $(find "$APP_DIR/uploads" -type f | wc -l)"

log "Report written to /tmp/markasphere-restore-report.txt"
{
  echo "backup: $BACKUP"
  echo "restored at: $(date -u +%FT%TZ)"
  echo "result: counts match"
  echo
  echo "production:"; cat "$WORK/counts-before.txt"
} > /tmp/markasphere-restore-report.txt
