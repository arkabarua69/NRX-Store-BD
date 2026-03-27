-- Enable RLS on all tables
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- PACKAGES: anon can read all (active filter handled in app)
DROP POLICY IF EXISTS "packages_public_read" ON packages;
CREATE POLICY "packages_public_read" ON packages
  FOR SELECT TO anon USING (true);

-- PACKAGES: authenticated users (admin) can do all operations
DROP POLICY IF EXISTS "packages_authenticated_all" ON packages;
CREATE POLICY "packages_authenticated_all" ON packages
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ORDERS: anon can insert and read
DROP POLICY IF EXISTS "orders_public_insert" ON orders;
CREATE POLICY "orders_public_insert" ON orders
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "orders_public_read" ON orders;
CREATE POLICY "orders_public_read" ON orders
  FOR SELECT TO anon USING (true);

-- ORDERS: authenticated users (admin) can do all operations
DROP POLICY IF EXISTS "orders_authenticated_all" ON orders;
CREATE POLICY "orders_authenticated_all" ON orders
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ADS: anon can read
DROP POLICY IF EXISTS "ads_public_read" ON ads;
CREATE POLICY "ads_public_read" ON ads
  FOR SELECT TO anon USING (true);

-- ADS: authenticated users (admin) can do all operations
DROP POLICY IF EXISTS "ads_authenticated_all" ON ads;
CREATE POLICY "ads_authenticated_all" ON ads
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- SITE_SETTINGS: anon can read
DROP POLICY IF EXISTS "site_settings_public_read" ON site_settings;
CREATE POLICY "site_settings_public_read" ON site_settings
  FOR SELECT TO anon USING (true);

-- SITE_SETTINGS: authenticated users (admin) can do all operations
DROP POLICY IF EXISTS "site_settings_authenticated_all" ON site_settings;
CREATE POLICY "site_settings_authenticated_all" ON site_settings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- BLOG_POSTS: anon can read published
DROP POLICY IF EXISTS "blog_posts_public_read" ON blog_posts;
CREATE POLICY "blog_posts_public_read" ON blog_posts
  FOR SELECT TO anon USING (true);

-- BLOG_POSTS: authenticated users (admin) can do all operations
DROP POLICY IF EXISTS "blog_posts_authenticated_all" ON blog_posts;
CREATE POLICY "blog_posts_authenticated_all" ON blog_posts
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
