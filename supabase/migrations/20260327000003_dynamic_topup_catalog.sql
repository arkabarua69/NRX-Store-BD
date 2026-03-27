CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS categories (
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

INSERT INTO categories (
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
    '[
      {"key":"player_uid","label":"Free Fire UID","type":"text","placeholder":"Enter your Free Fire UID","required":true,"step":2},
      {"key":"player_server","label":"Server","type":"select","required":true,"step":2,"options":[
        {"value":"BD","label":"Bangladesh"},
        {"value":"IND","label":"India"},
        {"value":"SG","label":"Singapore"},
        {"value":"ME","label":"Malaysia"},
        {"value":"BR","label":"Brazil"},
        {"value":"NA","label":"North America"},
        {"value":"OTHER","label":"Other"}
      ]},
      {"key":"player_name","label":"Player Name","type":"text","placeholder":"Optional in-game name","required":false,"step":2}
    ]'::jsonb,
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
    '[
      {"key":"player_uid","label":"PUBG Player ID","type":"text","placeholder":"Enter your PUBG player ID","required":true,"step":2},
      {"key":"player_name","label":"Character Name","type":"text","placeholder":"Optional character name","required":false,"step":2}
    ]'::jsonb,
    2
  ),
  (
    'e-football',
    'E-Football',
    'PES',
    'Coins, passes, and football account upgrades.',
    'Use a reusable dynamic checkout page for E-Football',
    'New categories like E-Football can be added from the admin panel and immediately become usable without manual code duplication.',
    'all-game-purchase',
    'badge',
    'emerald',
    '["Choose the exact offer you want to purchase.","Provide the account ID or profile information needed for delivery.","Review the payment details before confirming the order."]'::jsonb,
    '[
      {"key":"player_uid","label":"Account ID","type":"text","placeholder":"Enter your E-Football account ID","required":true,"step":2},
      {"key":"player_name","label":"Profile Name","type":"text","placeholder":"Optional profile name","required":false,"step":2}
    ]'::jsonb,
    3
  )
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE packages ADD COLUMN IF NOT EXISTS category_id UUID;
ALTER TABLE packages ADD COLUMN IF NOT EXISTS badge TEXT;
ALTER TABLE packages ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE packages ADD COLUMN IF NOT EXISTS eta_text TEXT;
ALTER TABLE packages ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE packages
SET category_id = (
  SELECT id
  FROM categories
  WHERE slug = 'free-fire'
  LIMIT 1
)
WHERE category_id IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'packages_category_id_fkey'
      AND table_name = 'packages'
  ) THEN
    ALTER TABLE packages
      ADD CONSTRAINT packages_category_id_fkey
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE packages ALTER COLUMN category_id SET NOT NULL;

ALTER TABLE orders ADD COLUMN IF NOT EXISTS category_id UUID;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS category_name TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS category_slug TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS account_details JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE orders
SET
  category_id = packages.category_id,
  category_name = categories.name,
  category_slug = categories.slug
FROM packages
LEFT JOIN categories ON categories.id = packages.category_id
WHERE orders.package_id = packages.id
  AND (orders.category_id IS NULL OR orders.category_name IS NULL OR orders.category_slug IS NULL);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'orders_category_id_fkey'
      AND table_name = 'orders'
  ) THEN
    ALTER TABLE orders
      ADD CONSTRAINT orders_category_id_fkey
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_public_read" ON categories;
CREATE POLICY "categories_public_read" ON categories
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "categories_public_manage" ON categories;
CREATE POLICY "categories_public_manage" ON categories
  FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "packages_authenticated_all" ON packages;
DROP POLICY IF EXISTS "packages_public_manage" ON packages;
CREATE POLICY "packages_public_manage" ON packages
  FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "orders_public_insert" ON orders;
DROP POLICY IF EXISTS "orders_public_read" ON orders;
DROP POLICY IF EXISTS "orders_authenticated_all" ON orders;
DROP POLICY IF EXISTS "orders_public_manage" ON orders;
CREATE POLICY "orders_public_manage" ON orders
  FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "ads_authenticated_all" ON ads;
DROP POLICY IF EXISTS "ads_public_manage" ON ads;
CREATE POLICY "ads_public_manage" ON ads
  FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "site_settings_authenticated_all" ON site_settings;
DROP POLICY IF EXISTS "site_settings_public_manage" ON site_settings;
CREATE POLICY "site_settings_public_manage" ON site_settings
  FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "blog_posts_authenticated_all" ON blog_posts;
DROP POLICY IF EXISTS "blog_posts_public_manage" ON blog_posts;
CREATE POLICY "blog_posts_public_manage" ON blog_posts
  FOR ALL TO anon USING (true) WITH CHECK (true);
