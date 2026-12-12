#!/usr/bin/env bash
#
# MarkaSphere — VPS provisioning.
#
# Target: Ubuntu 24.04 LTS on Hostinger KVM 2 (2 vCPU / 8 GB RAM / 100 GB NVMe).
# Run once as root on a fresh server:   bash provision.sh
#
# It is idempotent: every step checks before it acts, so a second run finishes
# what a failed first run left behind. It never contains secrets — the database
# password and the R2 keys are read from files the operator creates.
#
# What it does NOT do: it does not deploy the app, does not create the admin
# user, and does not touch DNS. Those are steps 7-9 of docs/vps-runbook.md.
set -euo pipefail

DOMAIN="${DOMAIN:-markasphere.com}"
APP_USER="deploy"
APP_DIR="/srv/markasphere"
DB_NAME="markasphere"
DB_USER="markasphere_app"
NODE_MAJOR="22"
PG_MAJOR="17"
SWAP_GB="4"

log() { printf '\n\033[1m== %s\033[0m\n' "$*"; }

[ "$(id -u)" -eq 0 ] || { echo "run as root"; exit 1; }

log "1. Base packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y
apt-get install -y curl ca-certificates gnupg lsb-release ufw fail2ban \
  unattended-upgrades logrotate htop rclone zstd git build-essential

log "2. Timezone and swap"
timedatectl set-timezone Africa/Cairo || true
if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l "${SWAP_GB}G" /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

log "3. Deploy user"
if ! id "$APP_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "" "$APP_USER"
  usermod -aG sudo "$APP_USER"
fi
install -d -m 700 -o "$APP_USER" -g "$APP_USER" "/home/$APP_USER/.ssh"
if [ -f /root/.ssh/authorized_keys ]; then
  cp /root/.ssh/authorized_keys "/home/$APP_USER/.ssh/authorized_keys"
  chown "$APP_USER:$APP_USER" "/home/$APP_USER/.ssh/authorized_keys"
  chmod 600 "/home/$APP_USER/.ssh/authorized_keys"
fi

log "4. SSH hardening (keys only)"
install -d -m 755 /etc/ssh/sshd_config.d
cat >/etc/ssh/sshd_config.d/99-markasphere.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
X11Forwarding no
MaxAuthTries 3
ClientAliveInterval 300
EOF
systemctl reload ssh || systemctl reload sshd

log "5. Firewall"
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
# 5432 (Postgres) and 8787 (the API) are never opened: Postgres listens on a
# unix socket only, and the API is reached through Caddy on localhost.

log "6. fail2ban"
cat >/etc/fail2ban/jail.d/markasphere.local <<'EOF'
[sshd]
enabled = true
maxretry = 4
bantime = 1h
findtime = 10m
EOF
systemctl enable --now fail2ban

log "7. Automatic security updates"
cat >/etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF
systemctl enable --now unattended-upgrades

log "8. Node ${NODE_MAJOR} LTS"
if ! command -v node >/dev/null || [ "$(node -v | cut -c2- | cut -d. -f1)" -lt "$NODE_MAJOR" ]; then
  install -d -m 755 /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \
    | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_${NODE_MAJOR}.x nodistro main" \
    >/etc/apt/sources.list.d/nodesource.list
  apt-get update -y
  apt-get install -y nodejs
fi

log "9. PostgreSQL ${PG_MAJOR}"
if ! command -v psql >/dev/null; then
  install -d -m 755 /usr/share/postgresql-common/pgdg
  curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc \
    | gpg --dearmor -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.gpg
  echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.gpg] http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" \
    >/etc/apt/sources.list.d/pgdg.list
  apt-get update -y
  apt-get install -y "postgresql-${PG_MAJOR}" "postgresql-client-${PG_MAJOR}"
fi

# Socket only: no listener on a public interface.
PG_CONF="/etc/postgresql/${PG_MAJOR}/main/postgresql.conf"
if [ -f "$PG_CONF" ]; then
  sed -i "s/^#\?listen_addresses.*/listen_addresses = ''/" "$PG_CONF"
  sed -i "s/^#\?shared_buffers.*/shared_buffers = 1GB/" "$PG_CONF"
  sed -i "s/^#\?effective_cache_size.*/effective_cache_size = 3GB/" "$PG_CONF"
  sed -i "s/^#\?work_mem.*/work_mem = 16MB/" "$PG_CONF"
  sed -i "s/^#\?maintenance_work_mem.*/maintenance_work_mem = 256MB/" "$PG_CONF"
  systemctl restart postgresql
fi

log "10. Database and role (password read from a file, never echoed)"
if ! sudo -u postgres psql -tAc "select 1 from pg_roles where rolname='${DB_USER}'" | grep -q 1; then
  if [ ! -f /root/.markasphere-db-password ]; then
    echo "Create /root/.markasphere-db-password first (one line, mode 600)." >&2
    exit 1
  fi
  DB_PASS="$(cat /root/.markasphere-db-password)"
  sudo -u postgres psql -v ON_ERROR_STOP=1 \
    -c "create role ${DB_USER} login password '${DB_PASS}';"
  unset DB_PASS
fi
sudo -u postgres psql -tAc "select 1 from pg_database where datname='${DB_NAME}'" | grep -q 1 \
  || sudo -u postgres createdb -O "$DB_USER" "$DB_NAME"

log "11. Caddy"
if ! command -v caddy >/dev/null; then
  apt-get install -y debian-keyring debian-archive-keyring apt-transport-https
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
    | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
    >/etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

install -d -m 755 "$APP_DIR" "$APP_DIR/uploads"
chown -R "$APP_USER:$APP_USER" "$APP_DIR"

cat >/etc/caddy/Caddyfile <<EOF
${DOMAIN}, www.${DOMAIN} {
	encode zstd gzip

	# Uploaded media: long cache, served straight from disk.
	handle_path /media/* {
		root * ${APP_DIR}/uploads
		file_server
		header Cache-Control "public, max-age=31536000, immutable"
	}

	# The API, reachable only through this proxy.
	handle /api/* {
		reverse_proxy 127.0.0.1:8787
	}

	# The SPA is served by Cloudflare Pages; this is only the fallback for a
	# direct hit on the origin (health checks, debugging).
	handle {
		respond "MarkaSphere API" 200
	}

	header {
		Strict-Transport-Security "max-age=31536000; includeSubDomains"
		X-Content-Type-Options "nosniff"
		Referrer-Policy "strict-origin-when-cross-origin"
		-Server
	}
}
EOF
systemctl reload caddy || systemctl restart caddy

log "12. systemd unit for the API"
cat >/etc/systemd/system/markasphere-api.service <<EOF
[Unit]
Description=MarkaSphere API
After=network.target postgresql.service
Wants=postgresql.service

[Service]
Type=simple
User=${APP_USER}
WorkingDirectory=${APP_DIR}/api
EnvironmentFile=${APP_DIR}/api/.env
ExecStart=/usr/bin/node dist/server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=${APP_DIR}/uploads
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable markasphere-api.service

log "13. Nightly backup (dump + uploads, encrypted, to R2)"
install -d -m 755 /etc/markasphere
cat >/etc/markasphere/backup.sh <<'EOS'
#!/usr/bin/env bash
# Nightly: dump Postgres, archive uploads, encrypt, upload to Cloudflare R2.
set -euo pipefail
source /etc/markasphere/backup.env
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

sudo -u postgres pg_dump -Fc "$DB_NAME" > "$WORK/db.dump"
tar --zstd -cf "$WORK/uploads.tar.zst" -C "$APP_DIR" uploads
tar -cf - -C "$WORK" db.dump uploads.tar.zst | age -r "$AGE_RECIPIENT" -o "$WORK/backup-$STAMP.tar.age"
rclone copy "$WORK/backup-$STAMP.tar.age" "r2:$R2_BUCKET/daily/"

# Retention: 14 daily, 8 weekly.
rclone delete "r2:$R2_BUCKET/daily/" --min-age 14d || true
if [ "$(date +%u)" = "7" ]; then
  rclone copy "$WORK/backup-$STAMP.tar.age" "r2:$R2_BUCKET/weekly/"
  rclone delete "r2:$R2_BUCKET/weekly/" --min-age 56d || true
fi
EOS
chmod 750 /etc/markasphere/backup.sh
cat >/etc/markasphere/backup.env <<EOF
DB_NAME=${DB_NAME}
APP_DIR=${APP_DIR}
R2_BUCKET=markasphere-backups
AGE_RECIPIENT=REPLACE_WITH_AGE_PUBLIC_KEY
EOF
chmod 600 /etc/markasphere/backup.env
cat >/etc/cron.d/markasphere-backup <<'EOF'
30 1 * * * root /etc/markasphere/backup.sh >> /var/log/markasphere-backup.log 2>&1
EOF

log "14. logrotate"
cat >/etc/logrotate.d/markasphere <<EOF
/var/log/markasphere-*.log {
  weekly
  rotate 8
  compress
  missingok
  notifempty
}
EOF

log "Done. Next: docs/vps-runbook.md steps 7-9 (deploy, admin user, DNS)."
echo "Postgres listens on a unix socket only. The API is on 127.0.0.1:8787 behind Caddy."
