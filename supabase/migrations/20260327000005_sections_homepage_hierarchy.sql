CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.sections (slug, title, description, sort_order)
VALUES
  ('free-fire-service', 'Free Fire Service', 'Homepage section for Free Fire-related top up products.', 1),
  ('all-game-purchase', 'All Game Purchase', 'Homepage section for all game top up and recharge categories.', 2),
  ('app-premium', 'App Premium', 'Homepage section for premium apps and subscriptions.', 3),
  ('featured-services', 'Featured Services', 'Reusable section for future featured services.', 4)
ON CONFLICT (slug) DO UPDATE
SET
  title = EXCLUDED.title,
  description = EXCLUDED.description;

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS section_id UUID;

UPDATE public.categories
SET section_key = 'all-game-purchase'
WHERE section_key IS NULL
   OR btrim(section_key) = '';

INSERT INTO public.sections (slug, title, sort_order)
SELECT DISTINCT
  categories.section_key,
  INITCAP(REPLACE(categories.section_key, '-', ' ')),
  100 + ROW_NUMBER() OVER (ORDER BY categories.section_key)
FROM public.categories
WHERE categories.section_key IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM public.sections
    WHERE public.sections.slug = categories.section_key
  )
ON CONFLICT (slug) DO NOTHING;

UPDATE public.categories
SET section_id = sections.id
FROM public.sections AS sections
WHERE public.categories.section_id IS NULL
  AND sections.slug = public.categories.section_key;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.categories
    WHERE section_id IS NULL
  ) THEN
    RAISE EXCEPTION 'Some categories are still missing section_id after the homepage hierarchy backfill.';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'categories_section_id_fkey'
      AND table_schema = 'public'
      AND table_name = 'categories'
  ) THEN
    ALTER TABLE public.categories
      ADD CONSTRAINT categories_section_id_fkey
      FOREIGN KEY (section_id) REFERENCES public.sections(id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE public.categories
  ALTER COLUMN section_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sections_sort_order
  ON public.sections(sort_order);

CREATE INDEX IF NOT EXISTS idx_categories_section_id_sort_order
  ON public.categories(section_id, sort_order);

ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sections_public_read" ON public.sections;
CREATE POLICY "sections_public_read" ON public.sections
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "sections_public_manage" ON public.sections;
CREATE POLICY "sections_public_manage" ON public.sections
  FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "categories_public_manage" ON public.categories;
CREATE POLICY "categories_public_manage" ON public.categories
  FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "packages_public_manage" ON public.packages;
CREATE POLICY "packages_public_manage" ON public.packages
  FOR ALL TO anon USING (true) WITH CHECK (true);
