/*
# Create the UZZI administrator workspace

1. New Tables
- `public.profiles` mirrors the minimum customer identity data needed for the administrative customer list.
- `public.coupons` stores coupon codes, discount rules, limits, expiration, and active status.
- `public.orders` stores future purchase records, totals, customer reference, and fulfillment status.
- `public.order_items` stores the product snapshot and quantity for each purchase.

2. Modified Tables
- `public.products` receives authenticated administrator-only insert, update, and delete policies while remaining publicly readable when active.

3. Security
- Adds `public.is_uzzi_admin()` which recognizes only the authorized administrator e-mail from the authenticated JWT.
- Enables RLS on every new table.
- Customer records and purchases are readable by their owner or the administrator; coupons are administrator-only.
- Product writes are administrator-only.
- Customer profile synchronization runs from `auth.users` through a locked SECURITY DEFINER trigger with a fixed search path.
- No password, service key, or secret is stored in this migration.

4. Important Notes
- The e-mail allowlist is an authorization boundary; the browser check in the dashboard is only a user experience check.
- The administrator account must exist in Supabase Auth with the chosen password. This migration never creates or stores a password.
- The current storefront checkout is demonstrative, so `orders` and `order_items` start empty until a real checkout flow creates validated records.
*/

CREATE OR REPLACE FUNCTION public.is_uzzi_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT lower(coalesce(auth.jwt() ->> 'email', '')) = 'contato.byuzzi@gmail.com';
$$;

REVOKE EXECUTE ON FUNCTION public.is_uzzi_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_uzzi_admin() TO authenticated;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_sign_in_at timestamptz
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "Customers can read own profile or admins can read all" ON public.profiles;
CREATE POLICY "Customers can read own profile or admins can read all"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can insert profiles" ON public.profiles;
CREATE POLICY "Only admins can insert profiles"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can update profiles" ON public.profiles;
CREATE POLICY "Only admins can update profiles"
ON public.profiles FOR UPDATE
TO authenticated
USING (public.is_uzzi_admin())
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can delete profiles" ON public.profiles;
CREATE POLICY "Only admins can delete profiles"
ON public.profiles FOR DELETE
TO authenticated
USING (public.is_uzzi_admin());

CREATE OR REPLACE FUNCTION public.sync_uzzi_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, avatar_url, last_sign_in_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.last_sign_in_at
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
    last_sign_in_at = EXCLUDED.last_sign_in_at,
    updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.sync_uzzi_profile() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS sync_uzzi_profile_after_auth_user_change ON auth.users;
CREATE TRIGGER sync_uzzi_profile_after_auth_user_change
AFTER INSERT OR UPDATE OF email, raw_user_meta_data, last_sign_in_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.sync_uzzi_profile();

CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric(10, 2) NOT NULL CHECK (discount_value > 0),
  minimum_subtotal numeric(10, 2) NOT NULL DEFAULT 0 CHECK (minimum_subtotal >= 0),
  expires_at timestamptz,
  usage_limit integer CHECK (usage_limit IS NULL OR usage_limit > 0),
  usage_count integer NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupons TO authenticated;

DROP POLICY IF EXISTS "Admins can read coupons" ON public.coupons;
CREATE POLICY "Admins can read coupons"
ON public.coupons FOR SELECT
TO authenticated
USING (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Admins can create coupons" ON public.coupons;
CREATE POLICY "Admins can create coupons"
ON public.coupons FOR INSERT
TO authenticated
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Admins can update coupons" ON public.coupons;
CREATE POLICY "Admins can update coupons"
ON public.coupons FOR UPDATE
TO authenticated
USING (public.is_uzzi_admin())
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Admins can delete coupons" ON public.coupons;
CREATE POLICY "Admins can delete coupons"
ON public.coupons FOR DELETE
TO authenticated
USING (public.is_uzzi_admin());

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled')),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  shipping_address jsonb,
  subtotal numeric(10, 2) NOT NULL CHECK (subtotal >= 0),
  shipping_amount numeric(10, 2) NOT NULL DEFAULT 0 CHECK (shipping_amount >= 0),
  total numeric(10, 2) NOT NULL CHECK (total >= 0),
  coupon_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_user_id_created_at_idx
  ON public.orders (user_id, created_at DESC);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
GRANT SELECT, UPDATE ON public.orders TO authenticated;

DROP POLICY IF EXISTS "Customers can read own orders or admins can read all" ON public.orders;
CREATE POLICY "Customers can read own orders or admins can read all"
ON public.orders FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can create orders from the dashboard" ON public.orders;
CREATE POLICY "Only admins can create orders from the dashboard"
ON public.orders FOR INSERT
TO authenticated
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can update orders" ON public.orders;
CREATE POLICY "Only admins can update orders"
ON public.orders FOR UPDATE
TO authenticated
USING (public.is_uzzi_admin())
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can delete orders" ON public.orders;
CREATE POLICY "Only admins can delete orders"
ON public.orders FOR DELETE
TO authenticated
USING (public.is_uzzi_admin());

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id bigint REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.order_items TO authenticated;

DROP POLICY IF EXISTS "Customers can read own order items or admins can read all" ON public.order_items;
CREATE POLICY "Customers can read own order items or admins can read all"
ON public.order_items FOR SELECT
TO authenticated
USING (
  public.is_uzzi_admin()
  OR EXISTS (
    SELECT 1
    FROM public.orders
    WHERE public.orders.id = public.order_items.order_id
      AND public.orders.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Only admins can create order items" ON public.order_items;
CREATE POLICY "Only admins can create order items"
ON public.order_items FOR INSERT
TO authenticated
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can update order items" ON public.order_items;
CREATE POLICY "Only admins can update order items"
ON public.order_items FOR UPDATE
TO authenticated
USING (public.is_uzzi_admin())
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Only admins can delete order items" ON public.order_items;
CREATE POLICY "Only admins can delete order items"
ON public.order_items FOR DELETE
TO authenticated
USING (public.is_uzzi_admin());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE
TO authenticated
USING (public.is_uzzi_admin())
WITH CHECK (public.is_uzzi_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE
TO authenticated
USING (public.is_uzzi_admin());
