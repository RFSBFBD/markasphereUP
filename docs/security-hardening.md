# Security hardening — dashboard and database

Two things were wrong, and both are fixed in the branch (the database half is
prepared but **not applied**):

1. **`/dashboard` had no guard.** The dashboard shell rendered for anyone; only
   the database stood in the way.
2. **Every signed-up account was an admin.** Every write policy said
   `auth.role() = 'authenticated'`, so with public signup open, anyone holding
   the anon key (it ships in the front end) could create an account and edit or
   delete every project, post, team member and media file.

## What is in the code

- `src/router/index.js` — a guard that runs before the dashboard shell is
  created. It waits for the session, asks the database `is_admin()`, and fails
  closed: no session → `/login?redirect=…`, signed in but not an admin →
  signed out and `/login?denied=1`.
- `src/dashboard/stores/authStore.js` — `checkAdmin()` calls the
  `is_admin()` function in the database. The answer never comes from the client.
- `src/dashboard/pages/LoginPage.vue` — shows the "not authorized" message.

## What is in the database file (not applied)

`supabase/migrations/20261212120000_admin_security.sql` — additive:

- creates `admins` (the allow-list) and `is_admin()` (SECURITY DEFINER),
- replaces the permissive write policies on the eight content tables with
  admin-only ones; public reads are untouched,
- replaces the storage write policies with admin-only ones; public reads stay,
- keeps the public contact-form insert.

It contains no `DROP TABLE` and does not touch a single row of content.

## Order of operations

1. **Backup + restore test.** A full backup of the project, restored into a
   separate database, with the table list and row counts compared. Nothing
   below starts before this is verified.
2. Apply the migration.
3. Supabase → Authentication → Providers → Email: turn **off** "Allow new users
   to sign up".
4. Create the one admin user, then:
   ```sql
   insert into admins (user_id, email, note)
   select id, email, 'owner' from auth.users where email = '<his email>';
   ```
5. Check: signed out → `/dashboard` lands on `/login`; the admin account gets
   in; a second test account is refused.

## Still open

- Public signup must be closed in the Supabase dashboard; that is a setting, not
  SQL, and it cannot be done from the repository.
- The legacy `dashboard/` app at the repository root is dead code (nothing
  builds or serves it). Removing it shrinks the surface that can confuse the
  next person; it is not part of the fix above.
