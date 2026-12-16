-- ============================================
-- 002_mirror.sql — exact copy of the shapes the dashboard already expects.
--
-- Generated from supabase/migrations/20260711160000_reconcile_app_schema.sql,
-- with the DROP TABLE lines removed: this file only ever adds.
-- It also adds the four tables the dashboard repositories call that were never
-- in the Supabase schema, plus `status` on team_members.
-- ============================================

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar TEXT,
  title_en TEXT,
  slug TEXT NOT NULL UNIQUE,
  excerpt_ar TEXT DEFAULT '',
  excerpt_en TEXT DEFAULT '',
  content_ar TEXT DEFAULT '',
  content_en TEXT DEFAULT '',
  short_description_ar TEXT DEFAULT '',
  short_description_en TEXT DEFAULT '',
  category TEXT DEFAULT '',          -- string slug, NOT a foreign key
  client TEXT DEFAULT '',
  industry TEXT DEFAULT '',
  services JSONB DEFAULT '[]'::jsonb,
  technologies JSONB DEFAULT '[]'::jsonb,
  completion_date TEXT DEFAULT '',
  cover_image TEXT,
  thumbnail TEXT,
  gradient TEXT DEFAULT '',
  year TEXT DEFAULT '',
  duration TEXT DEFAULT '',
  website TEXT DEFAULT '',
  behance TEXT DEFAULT '',
  challenge_ar TEXT DEFAULT '',
  challenge_en TEXT DEFAULT '',
  solution_ar TEXT DEFAULT '',
  solution_en TEXT DEFAULT '',
  project_url TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  links JSONB DEFAULT '[]'::jsonb,
  videos JSONB DEFAULT '[]'::jsonb,
  process JSONB DEFAULT '[]'::jsonb,
  results JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  seo_keywords TEXT DEFAULT '',
  og_image TEXT DEFAULT '',
  canonical TEXT DEFAULT '',
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  published_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar TEXT,
  title_en TEXT,
  slug TEXT NOT NULL UNIQUE,
  excerpt_ar TEXT DEFAULT '',
  excerpt_en TEXT DEFAULT '',
  content_ar TEXT DEFAULT '',
  content_en TEXT DEFAULT '',
  category TEXT DEFAULT '',          -- string slug, NOT a foreign key
  cover_image TEXT,
  display_order INTEGER DEFAULT 0,
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS post_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  image TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  image TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT,
  name_en TEXT,
  position_ar TEXT DEFAULT '',
  position_en TEXT DEFAULT '',
  bio_ar TEXT DEFAULT '',
  bio_en TEXT DEFAULT '',
  photo TEXT,
  linkedin TEXT DEFAULT '',
  github TEXT DEFAULT '',
  behance TEXT DEFAULT '',
  x TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  display_order INTEGER DEFAULT 0,
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  folder TEXT DEFAULT '',
  url TEXT NOT NULL,
  path TEXT,
  size INTEGER DEFAULT 0,
  mime TEXT DEFAULT '',
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Site names / descriptions
  site_name_ar TEXT DEFAULT '',
  site_name_en TEXT DEFAULT '',
  site_description_ar TEXT DEFAULT '',
  site_description_en TEXT DEFAULT '',

  -- Contact
  company_email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  whatsapp TEXT DEFAULT '',
  google_maps_url TEXT DEFAULT '',
  address_ar TEXT DEFAULT '',
  address_en TEXT DEFAULT '',

  -- Hero
  hero_title_ar TEXT DEFAULT '',
  hero_title_en TEXT DEFAULT '',
  hero_description_ar TEXT DEFAULT '',
  hero_description_en TEXT DEFAULT '',
  hero_button_text TEXT DEFAULT '',
  hero_button_url TEXT DEFAULT '',

  -- SEO
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  keywords TEXT DEFAULT '',
  google_verification TEXT DEFAULT '',
  facebook_verification TEXT DEFAULT '',
  twitter_verification TEXT DEFAULT '',

  -- Socials (plain URLs, no _url suffix)
  facebook TEXT DEFAULT '',
  instagram TEXT DEFAULT '',
  linkedin TEXT DEFAULT '',
  behance TEXT DEFAULT '',
  dribbble TEXT DEFAULT '',
  github TEXT DEFAULT '',
  youtube TEXT DEFAULT '',
  tiktok TEXT DEFAULT '',
  x TEXT DEFAULT '',

  -- Footer
  footer_copyright TEXT DEFAULT '',
  footer_description TEXT DEFAULT '',

  -- Media assets
  logo TEXT,
  white_logo TEXT,
  favicon TEXT,
  og_image TEXT,

  -- Flexible lists consumed by the public site (PartnersSection / Section6)
  partners JSONB DEFAULT '[]'::jsonb,
  testimonials JSONB DEFAULT '[]'::jsonb,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);


-- ---------- tables the dashboard calls, missing from the Supabase schema ----------
CREATE TABLE IF NOT EXISTS project_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT DEFAULT '',
  name_en TEXT DEFAULT '',
  slug TEXT NOT NULL UNIQUE,
  description_ar TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  module TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id UUID REFERENCES media(id) ON DELETE CASCADE,
  entity_type TEXT DEFAULT '',
  entity_id UUID,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_media_usage_media ON media_usage(media_id);

-- The dashboard filters team by `status`; Supabase only had `published`.
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft';
UPDATE team_members SET status = 'published' WHERE published = true AND status = 'draft';



-- Columns the app reads that the Supabase posts table never had.
ALTER TABLE posts ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS gallery JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;
ALTER TABLE media ADD COLUMN IF NOT EXISTS module TEXT DEFAULT '';
ALTER TABLE media ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- ---------- keep updated_at honest ----------
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['projects', 'posts', 'team_members', 'site_settings'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS touch_%1$s ON %1$s', t);
    EXECUTE format(
      'CREATE TRIGGER touch_%1$s BEFORE UPDATE ON %1$s FOR EACH ROW EXECUTE FUNCTION touch_updated_at()',
      t
    );
  END LOOP;
END $$;
