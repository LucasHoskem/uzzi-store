/*
# Tighten UZZI browser database privileges

1. Scope
- Keeps the public catalog readable by visitors.
- Keeps favorites and cart items available only to authenticated customers.

2. Permission Changes
- Removes anonymous access from favorites and cart items.
- Removes browser write access from products for both anonymous and authenticated roles.
- Leaves the existing row-level security policies in place as the row-level protection layer.

3. Important Notes
- This migration changes permissions only; it does not remove tables, columns, products, or customer data.
- Supabase Auth continues to own customer identities in `auth.users`.
*/

REVOKE INSERT, UPDATE, DELETE ON public.products FROM anon, authenticated;
REVOKE ALL ON public.favorites FROM anon;
REVOKE ALL ON public.cart_items FROM anon;

GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.favorites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO authenticated;
