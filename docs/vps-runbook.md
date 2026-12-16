# MarkaSphere — VPS runbook

One page, in order, with the exact commands. Target server: Hostinger **KVM 2**
(2 vCPU / 8 GB RAM / 100 GB NVMe), Ubuntu 24.04 LTS.

Architecture in one line: **Cloudflare Pages serves the app; one VPS runs Caddy,
a Node API and Postgres; a Cloudflare Worker proxies `/api/*` so cookies stay
first-party and the dashboard stays on the same domain.**

```
Pages (static)  --/api/*-->  Worker  -->  Caddy :443  -->  Fastify :8787  -->  Postgres (socket)
                                              └--> /media/*  from /srv/markasphere/uploads
```

---

## 0. Before touching the server

- [ ] Buy the VPS, choose Ubuntu 24.04 LTS, add your SSH public key at creation.
- [ ] Create a Cloudflare R2 bucket `markasphere-backups` and an API token
      (Object Read & Write, that bucket only).
- [ ] Generate the backup encryption key **on your own machine** and keep the
      private key somewhere safe (not on the server):
      `age-keygen -o markasphere.agekey` → the public key goes into
      `/etc/markasphere/backup.env`.
- [ ] Have the domain's DNS on Cloudflare.

## 1. First login and provisioning

```bash
ssh root@<server-ip>

# The database password is read from a file, never typed on a command line.
openssl rand -base64 32 > /root/.markasphere-db-password
chmod 600 /root/.markasphere-db-password

# Copy scripts/vps/provision.sh to the server, then:
DOMAIN=markasphere.com bash provision.sh
```

`provision.sh` is idempotent. It sets up: base packages, 4 GB swap, the
`deploy` user, SSH keys-only, UFW (22/80/443 only), fail2ban,
unattended-upgrades, Node 22, PostgreSQL 17 (unix socket only), the database and
role, Caddy with TLS + security headers, the `markasphere-api` systemd unit, the
nightly encrypted backup to R2, and logrotate.

Then, once:

```bash
sudo -u postgres psql -d markasphere -f /srv/markasphere/schema/001_schema.sql
sudo -u postgres psql -d markasphere -f /srv/markasphere/schema/002_seed_reference.sql
```

## 2. Fill the two secrets the scripts deliberately leave empty

```bash
# /srv/markasphere/api/.env   (mode 600, owner deploy)
DATABASE_URL=postgres:///markasphere?host=/var/run/postgresql
SESSION_SECRET=<openssl rand -base64 48>
UPLOAD_DIR=/srv/markasphere/uploads
PUBLIC_ORIGIN=https://markasphere.com
NODE_ENV=production

# /etc/markasphere/backup.env
AGE_RECIPIENT=age1...          # the public key you generated offline
R2_BUCKET=markasphere-backups
```

`rclone config` once for the R2 remote named `r2` (S3-compatible, endpoint
`<account>.r2.cloudflarestorage.com`).

## 3. Deploy the API

```bash
sudo -u deploy -H bash -lc 'cd /srv/markasphere/api && npm ci && npm run build'
sudo systemctl restart markasphere-api
sudo systemctl status markasphere-api --no-pager
curl -fsS http://127.0.0.1:8787/api/health   # {"ok":true}
```

## 4. Create the one admin user

```bash
sudo -u deploy -H bash -lc 'cd /srv/markasphere/api && node dist/cli/create-admin.js --email <his email>'
# It prints a one-time password; change it on first login.
```

There is no signup route. The only way in is this command, run on the server.

## 5. Cloudflare Worker proxy (keeps the API same-origin)

Worker route on `markasphere.com/api/*`:

```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    url.hostname = env.ORIGIN_HOST // the VPS hostname
    return fetch(new Request(url, request), { cf: { resolveOverride: env.ORIGIN_HOST } })
  }
}
```

Set `ORIGIN_HOST` as a Worker variable. Cookies then stay first-party, so the
session cookie can be `SameSite=Lax` and there is no CORS to configure.

## 6. Cloudflare Pages

- Build command `npm run build`, output `dist`, root `/`.
- Env: `VITE_API_BASE=/api`.
- The dashboard is a route of the same app: `/dashboard` (guard redirects to
  `/login`).

## 7. DNS

- `markasphere.com` → Pages (proxied).
- `origin.markasphere.com` → the VPS IP (proxied, so the real IP stays hidden
  and Cloudflare absorbs floods).

## 8. Verify (do not skip)

- [ ] `https://markasphere.com` loads the home page, both languages.
- [ ] `/dashboard` while signed out → `/login?redirect=/dashboard`.
- [ ] Wrong password 6 times → rate limited.
- [ ] Sign in as the admin → projects, posts, media, inbox load.
- [ ] Add a project, publish it, reload the public `/portfolio` → it appears.
- [ ] Add an article → it appears on `/blog` and on the home page.
- [ ] Upload an image → it appears under `/media/...` with a long cache header.
- [ ] A second account cannot reach `/dashboard` (no such route exists).
- [ ] `curl -I https://markasphere.com` → HSTS + `x-content-type-options`.
- [ ] `ss -lntp` → only 22, 80, 443 listen publicly; 5432 and 8787 are localhost.

## 9. Backups and the monthly drill

Nightly at 01:30 UTC: `pg_dump` + uploads → encrypted → R2 (14 daily, 8 weekly).

```bash
# Prove a backup restores, once a month:
rclone copy r2:markasphere-backups/daily/<newest>.tar.age /tmp/
bash scripts/vps/restore.sh /tmp/<newest>.tar.age
```

The script restores into `markasphere_restore_test`, compares row counts with
production, and drops the scratch database. A mismatch stops it and exits 2.

If a backup fails, the log is at `/var/log/markasphere-backup.log` and cron
mails root — make sure root's mail reaches a real inbox, or add an uptime check
that alerts on a missing daily file.

## 10. Rebuilding the whole server (the 30-minute path)

1. Create a new VPS with the same image, add the SSH key.
2. `bash provision.sh` with the same `DOMAIN`.
3. Restore the newest backup with `restore.sh --keep`, then:
   `sudo -u postgres pg_restore -d markasphere ...` from the same dump, and
   `tar --zstd -xf uploads.tar.zst -C /srv/markasphere`.
4. Deploy the API (step 3), point DNS at the new IP.

This is the honest trade-off of one VPS: it is a single point of failure. The
nightly off-site backup plus this runbook is what turns that into a half hour
instead of a loss.
