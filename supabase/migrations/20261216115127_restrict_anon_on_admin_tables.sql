/*
# Restrict anonymous access to new admin workspace tables

1. Summary
- The default privileges of this project granted the `anon` role broad privileges on the new tables. Row level security already blocks every anonymous read and write (no `anon` policies exist), but privileges are tightened anyway for defense in depth, matching the earlier privilege tightening applied to `products`, `favorites`, and `cart_items`.

2. Security
- `coupons`, `orders`, `order_items`, `profiles`: revoke all privileges from `anon`; keep the authenticated grants with the admin-only and owner-scoped RLS policies.
- No data is changed; no policies are modified.
*/

REVOKE ALL ON public.coupons FROM anon;
REVOKE ALL ON public.orders FROM anon;
REVOKE ALL ON public.order_items FROM anon;
REVOKE ALL ON public.profiles FROM anon;
