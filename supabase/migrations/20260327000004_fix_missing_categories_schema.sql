CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  badge TEXT,
  description TEXT,
  hero_title TEXT,
  hero_subtitle TEXT,
  section_key TEXT NOT NULL DEFAULT 'all-game-purchase',
  icon_key TEXT NOT NULL DEFAULT 'gem',
  theme_tone TEXT NOT NULL DEFAULT 'rose',
  instructions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  form_fields_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS category_id UUID;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS badge TEXT;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS eta_text TEXT;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'packages_category_id_fkey'
      AND table_name = 'packages'
  ) THEN
    ALTER TABLE public.packages
      ADD CONSTRAINT packages_category_id_fkey
      FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS category_id UUID;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS category_name TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS category_slug TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS account_details JSONB NOT NULL DEFAULT '{}'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'orders_category_id_fkey'
      AND table_name = 'orders'
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_category_id_fkey
      FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;
  END IF;
END $$;

INSERT INTO public.categories (
  slug,
  name,
  badge,
  description,
  hero_title,
  hero_subtitle,
  section_key,
  icon_key,
  theme_tone,
  instructions_json,
  form_fields_json,
  sort_order
)
VALUES
  (
    'free-fire',
    'Free Fire',
    'FF',
    'Instant Free Fire packages and membership offers.',
    'Complete your Free Fire top up in 3 clear steps',
    'Select the package, fill in your player details, and confirm the order with a clean step-by-step checkout.',
    'free-fire-service',
    'flame',
    'rose',
    '["Choose the correct Free Fire package before moving to the next step.","Double-check your UID and server information.","Submit the payment number and transaction ID used for the order."]'::jsonb,
    '[{"key":"player_uid","label":"Free Fire UID","type":"text","placeholder":"Enter your Free Fire UID","required":true,"step":2},{"key":"player_server","label":"Server","type":"select","required":true,"step":2,"options":[{"value":"BD","label":"Bangladesh"},{"value":"IND","label":"India"},{"value":"SG","label":"Singapore"},{"value":"OTHER","label":"Other"}]},{"key":"player_name","label":"Player Name","type":"text","placeholder":"Optional in-game name","required":false,"step":2}]'::jsonb,
    1
  ),
  (
    'pubg-mobile',
    'PUBG Mobile',
    'UC',
    'PUBG Mobile UC and related battle pass offers.',
    'Buy PUBG Mobile UC through the same guided 3-step flow',
    'Every package, form field, and instruction on this page is loaded dynamically from the database for PUBG Mobile.',
    'all-game-purchase',
    'gamepad',
    'sky',
    '["Pick the correct UC package for your account.","Use the PUBG character ID or account ID that should receive the purchase.","Complete payment and confirm the order after reviewing everything."]'::jsonb,
    '[{"key":"player_uid","label":"PUBG Player ID","type":"text","placeholder":"Enter your PUBG player ID","required":true,"step":2},{"key":"player_name","label":"Character Name","type":"text","placeholder":"Optional character name","required":false,"step":2}]'::jsonb,
    2
  ),
  (
    'e-football',
    'E-Football',
    'PES',
    'Coins, passes, and football account upgrades.',
    'Use a reusable dynamic checkout page for E-Football',
    'New categories can be added from the admin panel and immediately become usable without manual code duplication.',
    'all-game-purchase',
    'badge',
    'emerald',
    '["Choose the exact offer you want to purchase.","Provide the account ID or profile information needed for delivery.","Review the payment details before confirming the order."]'::jsonb,
    '[{"key":"player_uid","label":"Account ID","type":"text","placeholder":"Enter your E-Football account ID","required":true,"step":2},{"key":"player_name","label":"Profile Name","type":"text","placeholder":"Optional profile name","required":false,"step":2}]'::jsonb,
    3
  )
ON CONFLICT (slug) DO NOTHING;

UPDATE public.packages
SET category_id = (
  SELECT id
  FROM public.categories
  WHERE slug = 'free-fire'
  LIMIT 1
)
WHERE category_id IS NULL;

UPDATE public.orders
SET
  category_id = packages.category_id,
  category_name = categories.name,
  category_slug = categories.slug
FROM public.packages
LEFT JOIN public.categories ON categories.id = packages.category_id
WHERE orders.package_id = packages.id
  AND (orders.category_id IS NULL OR orders.category_name IS NULL OR orders.category_slug IS NULL);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "categories_public_manage" ON public.categories;
CREATE POLICY "categories_public_manage" ON public.categories
  FOR ALL TO anon USING (true) WITH CHECK (true);
