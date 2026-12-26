-- M TREAT RO SYSTEMS - Incremental Admin Profiles & Client-Side RLS Policies
-- Safe to run AFTER schema.sql. Does NOT drop or recreate existing tables.
-- Execute in: Supabase -> SQL Editor -> New Query -> Run

-- 1. Ensure Data API roles have schema & table permissions (RLS still enforces row-level security)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 2. Admin Profiles Table (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.admin_profiles TO authenticated;
GRANT SELECT ON public.product_categories, public.products, public.services, public.testimonials, public.advertisements, public.website_settings TO anon, authenticated;
GRANT INSERT ON public.orders, public.customer_enquiries TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_categories, public.products, public.services, public.testimonials, public.advertisements, public.website_settings TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.orders, public.customer_enquiries TO authenticated;

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- Authenticated users can only read their own admin_profiles row.
-- No INSERT, UPDATE, or DELETE policies exist for anon/authenticated,
-- so users cannot grant themselves administrator privileges.
DROP POLICY IF EXISTS "Users can view own admin profile" ON public.admin_profiles;
CREATE POLICY "Users can view own admin profile"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- 2. Admin Read & Write Policies on Website Tables
-- Products
DROP POLICY IF EXISTS "Admin can view all products" ON public.products;
CREATE POLICY "Admin can view all products"
  ON public.products FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can insert products" ON public.products;
CREATE POLICY "Admin can insert products"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can update products" ON public.products;
CREATE POLICY "Admin can update products"
  ON public.products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can delete products" ON public.products;
CREATE POLICY "Admin can delete products"
  ON public.products FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- Services
DROP POLICY IF EXISTS "Admin can view all services" ON public.services;
CREATE POLICY "Admin can view all services"
  ON public.services FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can insert services" ON public.services;
CREATE POLICY "Admin can insert services"
  ON public.services FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can update services" ON public.services;
CREATE POLICY "Admin can update services"
  ON public.services FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can delete services" ON public.services;
CREATE POLICY "Admin can delete services"
  ON public.services FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- Testimonials / Customer Reviews
DROP POLICY IF EXISTS "Admin can view all testimonials" ON public.testimonials;
CREATE POLICY "Admin can view all testimonials"
  ON public.testimonials FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can insert testimonials" ON public.testimonials;
CREATE POLICY "Admin can insert testimonials"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can update testimonials" ON public.testimonials;
CREATE POLICY "Admin can update testimonials"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can delete testimonials" ON public.testimonials;
CREATE POLICY "Admin can delete testimonials"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- Advertisements
DROP POLICY IF EXISTS "Admin can view all advertisements" ON public.advertisements;
CREATE POLICY "Admin can view all advertisements"
  ON public.advertisements FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can insert advertisements" ON public.advertisements;
CREATE POLICY "Admin can insert advertisements"
  ON public.advertisements FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can update advertisements" ON public.advertisements;
CREATE POLICY "Admin can update advertisements"
  ON public.advertisements FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can delete advertisements" ON public.advertisements;
CREATE POLICY "Admin can delete advertisements"
  ON public.advertisements FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- Orders
DROP POLICY IF EXISTS "Admin can view orders" ON public.orders;
CREATE POLICY "Admin can view orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can update orders" ON public.orders;
CREATE POLICY "Admin can update orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can delete orders" ON public.orders;
CREATE POLICY "Admin can delete orders"
  ON public.orders FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- Customer Enquiries
DROP POLICY IF EXISTS "Admin can view enquiries" ON public.customer_enquiries;
CREATE POLICY "Admin can view enquiries"
  ON public.customer_enquiries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can update enquiries" ON public.customer_enquiries;
CREATE POLICY "Admin can update enquiries"
  ON public.customer_enquiries FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- Website Settings
DROP POLICY IF EXISTS "Admin can update website settings" ON public.website_settings;
CREATE POLICY "Admin can update website settings"
  ON public.website_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can insert website settings" ON public.website_settings;
CREATE POLICY "Admin can insert website settings"
  ON public.website_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- 3. Supabase Storage Policies for Admin (Upload, Replace/Update, Delete)
DROP POLICY IF EXISTS "Admin can upload to M Treat RO buckets" ON storage.objects;
CREATE POLICY "Admin can upload to M Treat RO buckets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('product-images', 'advertisement-posters', 'service-images', 'website-assets')
    AND EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can update M Treat RO buckets" ON storage.objects;
CREATE POLICY "Admin can update M Treat RO buckets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('product-images', 'advertisement-posters', 'service-images', 'website-assets')
    AND EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  )
  WITH CHECK (
    bucket_id IN ('product-images', 'advertisement-posters', 'service-images', 'website-assets')
    AND EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

DROP POLICY IF EXISTS "Admin can delete from M Treat RO buckets" ON storage.objects;
CREATE POLICY "Admin can delete from M Treat RO buckets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('product-images', 'advertisement-posters', 'service-images', 'website-assets')
    AND EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.user_id = (select auth.uid()) AND ap.is_active = true
    )
  );

-- 4. Authorize your Admin user (Run AFTER creating naveenkumar2k08@gmail.com in Authentication -> Users):
INSERT INTO public.admin_profiles (user_id, email, is_active)
SELECT id, email, true
FROM auth.users
WHERE email = 'naveenkumar2k08@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET is_active = true;
