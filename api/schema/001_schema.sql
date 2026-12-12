-- ============================================
-- MarkaSphere — schema for the VPS stack.
--
-- Same tables and columns as the Supabase migrations, so the front end and the
-- content keep their shape. Two differences, both deliberate:
--   1. No RLS. The database is never exposed to a browser: the only client is
--      the API on the same machine, over a unix socket. Authorisation lives in
--      server/policies.js instead, in one readable file.
--   2. Two new tables, `users` and `sessions`, because auth is ours now.
--
-- Safe to run on an empty database. It never drops anything.
-- ============================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- people who can sign in ----------
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT DEFAULT '',
  is_admin BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);

-- ---------- server-side sessions ----------
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,                       -- random 32 bytes, hex
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  ip TEXT DEFAULT '',
  user_agent TEXT DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Content tables (projects, posts, team, media, settings, galleries) live in
-- 002_mirror.sql: they are an exact copy of the shapes the dashboard expects.

-- ---------- messages from the public contact form ----------
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  subject TEXT DEFAULT '',
  message TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_contact_created ON contact_messages(created_at DESC);
