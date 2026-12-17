/*
# Create the atomic order placement function (real checkout with stock control)

1. New Functions
- `public.place_uzzi_order(p_items jsonb, p_customer_name text, p_customer_phone text, p_coupon_code text) RETURNS uuid`
  - SECURITY DEFINER, fixed `search_path = public`, so it can write orders on behalf of the signed-in customer without giving browsers direct write access.
  - Requires a signed-in customer (`auth.uid()`); the order owner comes from the session, never from parameters.
  - Prices are read from `public.products` on the server, never trusted from the browser.
  - Validates every quantity (integer 1–100), rejects inactive products, and rejects items whose requested quantity exceeds current stock.
  - Applies a coupon only when it is active, unexpired, above its minimum subtotal, and under its usage limit; discount is recomputed server-side and the coupon usage counter is incremented.
  - Creates one `orders` row (status `pending`, totals computed server-side) and one `order_items` row per product.
  - Decrements `products.stock` per item in the same transaction, guarded by `stock >= quantity`, so two customers buying the last unit cannot both succeed.
  - If anything fails, the whole order is rolled back — stock is never decremented without a matching order.

2. Security
- `REVOKE EXECUTE ... FROM PUBLIC, anon`; `GRANT EXECUTE ... TO authenticated`.
- Browsers still cannot INSERT into `orders` or `order_items` directly (existing admin-only policies remain); the function is the only customer write path.
- No password or secret is stored; generic short error codes are raised and mapped to friendly messages in the interface.

3. Notes
- Shipping is recorded as 0 for now; real freight calculation arrives with the payment integration.
- Payment is not processed yet: the order is created with status `pending`, appears in the admin dashboard under "Compras", and stock is already reserved by the decrement.
*/

CREATE OR REPLACE FUNCTION public.place_uzzi_order(
  p_items jsonb,
  p_customer_name text,
  p_customer_phone text DEFAULT NULL,
  p_coupon_code text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_customer_email text;
  v_order_id uuid;
  v_merged jsonb := '{}'::jsonb;
  v_item jsonb;
  v_product_id bigint;
  v_quantity integer;
  v_product public.products%ROWTYPE;
  v_subtotal numeric(10, 2) := 0;
  v_discount numeric(10, 2) := 0;
  v_coupon public.coupons%ROWTYPE;
  v_coupon_found boolean := false;
  v_coupon_key text;
  v_coupon_value jsonb;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'not_signed_in';
  END IF;

  SELECT email INTO v_customer_email FROM auth.users WHERE id = v_user;
  IF v_customer_email IS NULL THEN
    RAISE EXCEPTION 'not_signed_in';
  END IF;

  IF p_customer_name IS NULL OR length(btrim(p_customer_name)) < 2 OR length(btrim(p_customer_name)) > 120 THEN
    RAISE EXCEPTION 'invalid_customer';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 OR jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'invalid_items';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_product_id := (v_item ->> 'product_id')::bigint;
    v_quantity := (v_item ->> 'quantity')::integer;

    IF v_product_id IS NULL OR v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 100 THEN
      RAISE EXCEPTION 'invalid_quantity';
    END IF;

    v_merged := jsonb_set(
      v_merged,
      ARRAY[v_product_id::text],
      to_jsonb(coalesce((v_merged ->> v_product_id::text)::integer, 0) + v_quantity),
      true
    );
  END LOOP;

  FOR v_coupon_key, v_coupon_value IN SELECT key, value FROM jsonb_each(v_merged) LOOP
    v_product_id := v_coupon_key::bigint;
    v_quantity := v_coupon_value::text::integer;

    SELECT * INTO v_product FROM public.products WHERE id = v_product_id;
    IF NOT FOUND OR NOT v_product.is_active THEN
      RAISE EXCEPTION 'product_unavailable';
    END IF;

    IF v_product.stock < v_quantity THEN
      RAISE EXCEPTION 'insufficient_stock';
    END IF;

    v_subtotal := v_subtotal + (v_product.price * v_quantity);
  END LOOP;

  IF p_coupon_code IS NOT NULL AND length(btrim(p_coupon_code)) > 0 THEN
    SELECT * INTO v_coupon FROM public.coupons WHERE code = upper(btrim(p_coupon_code));
    IF FOUND
      AND v_coupon.is_active
      AND (v_coupon.expires_at IS NULL OR v_coupon.expires_at > now())
      AND v_subtotal >= v_coupon.minimum_subtotal
      AND (v_coupon.usage_limit IS NULL OR v_coupon.usage_count < v_coupon.usage_limit) THEN
      v_coupon_found := true;
      IF v_coupon.discount_type = 'percentage' THEN
        v_discount := round(v_subtotal * v_coupon.discount_value / 100, 2);
      ELSE
        v_discount := least(v_coupon.discount_value, v_subtotal);
      END IF;
    END IF;
  END IF;

  INSERT INTO public.orders (
    user_id, status, customer_name, customer_email, customer_phone,
    subtotal, shipping_amount, total, coupon_code
  ) VALUES (
    v_user,
    'pending',
    btrim(p_customer_name),
    v_customer_email,
    CASE WHEN p_customer_phone IS NULL OR length(btrim(p_customer_phone)) = 0 OR length(btrim(p_customer_phone)) > 40 THEN NULL ELSE btrim(p_customer_phone) END,
    v_subtotal,
    0,
    v_subtotal - v_discount,
    CASE WHEN v_coupon_found THEN v_coupon.code ELSE NULL END
  )
  RETURNING id INTO v_order_id;

  FOR v_coupon_key, v_coupon_value IN SELECT key, value FROM jsonb_each(v_merged) LOOP
    v_product_id := v_coupon_key::bigint;
    v_quantity := v_coupon_value::text::integer;

    SELECT * INTO v_product FROM public.products WHERE id = v_product_id;

    INSERT INTO public.order_items (order_id, product_id, product_name, unit_price, quantity)
    VALUES (v_order_id, v_product.id, v_product.name, v_product.price, v_quantity);

    UPDATE public.products
    SET stock = stock - v_quantity
    WHERE id = v_product.id AND stock >= v_quantity;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'insufficient_stock';
    END IF;
  END LOOP;

  IF v_coupon_found THEN
    UPDATE public.coupons
    SET usage_count = usage_count + 1, updated_at = now()
    WHERE id = v_coupon.id;
  END IF;

  RETURN v_order_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.place_uzzi_order(jsonb, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_uzzi_order(jsonb, text, text, text) TO authenticated;
