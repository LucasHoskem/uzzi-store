/*
# Add stock control to products and the admin dashboard

1. New Columns
- `public.products.stock` (integer, default 0, minimum 0): units on hand for each piece.

2. Security
- `stock` has no policy of its own; the existing product policies already decide access. Anonymous roles still cannot write products (they have SELECT only), and only the administrator e-mail can insert, update, or delete through the admin policies.
- Writes go through the normal Data API with the existing administrator-only product policies.

3. Notes
- Default 0 keeps every existing piece visible with an explicit stock value the owner can adjust from the dashboard.
- The storefront does not block purchases on stock yet; checkout is still demonstrative, so decrements will be wired to real orders when payment is enabled.
*/

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0);
