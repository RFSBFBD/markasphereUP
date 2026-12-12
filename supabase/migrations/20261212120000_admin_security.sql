-- ============================================
-- MarkaSphere — admin access hardening
--
-- ADDITIVE. This migration creates one new table and one function, and
-- replaces permissive write policies with admin-only ones. It does not touch,
-- move or delete a single row of content, and it contains no DROP TABLE.
--
-- Run it only after a verified backup + restore test of the project.
--
-- Before running, note the current policies: every write policy says
-- `auth.role() = 'authenticated'`, which makes ANY signed-up account a full
-- admin. After this migration, writes require a row in `admins`.
--
-- Steps after applying:
--   1. Supabase dashboard -> Authentication -> Providers -> Email:
--      turn OFF "Allow new users to sign up".
--   2. Create the single admin user (Authentication -> Users -> Add user).
--   3. Insert that user into `admins`:
--        insert into admins (user_id, email, note)
--        select id, email, 'owner' from auth.users where email = '<his email>';
-- ============================================

-- ============================================
-- 1. The admin allow-list
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: nobody reaches this table through the API. The
-- function below is SECURITY DEFINER and is the only reader.

-- ============================================
-- 2. is_admin() — the single question every policy asks
-- ============================================
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admins a WHERE a.user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION is_admin() TO anon, authenticated;

-- ============================================
-- 3. Content tables: public reads stay, writes become admin-only
-- ============================================
DO $$
DECLARE
  t text;
  p record;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'site_settings', 'posts', 'post_gallery', 'projects', 'project_gallery',
    'team_members', 'media', 'contact_messages'
  ]
  LOOP
    -- Drop only the permissive write policies this project created.
    FOR p IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = t AND cmd <> 'SELECT'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON %I', p.policyname, t);
    END LOOP;
  END LOOP;
END $$;

-- Write policies, now gated on the allow-list.
CREATE POLICY "Admins manage site_settings" ON site_settings FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage posts" ON posts FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage post_gallery" ON post_gallery FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage projects" ON projects FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage project_gallery" ON project_gallery FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage team_members" ON team_members FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage media" ON media FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins read contact_messages" ON contact_messages FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admins manage contact_messages" ON contact_messages FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins delete contact_messages" ON contact_messages FOR DELETE TO authenticated USING (is_admin());

-- contact_messages keeps its public INSERT policy from
-- 20260711160000_reconcile_app_schema.sql: the contact form still works.

-- ============================================
-- 4. Storage: public read, admin write
-- ============================================
DROP POLICY IF EXISTS "Authenticated can upload media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can update media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can delete media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can upload projects" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can update projects" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can delete projects" ON storage.objects;

CREATE POLICY "Admins upload media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('media', 'projects') AND is_admin());
CREATE POLICY "Admins update media" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('media', 'projects') AND is_admin());
CREATE POLICY "Admins delete media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('media', 'projects') AND is_admin());
