-- GOHARDREPUBLIC — Neon Postgres schema
-- Run in Neon Console → SQL Editor, or let the API apply it automatically (CREATE TABLE IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS products (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name             text NOT NULL,
  category         text,
  price            numeric(12,2) NOT NULL DEFAULT 0,
  compare_at_price numeric(12,2),
  tag              text,
  description      text,
  image_url        text,
  stock_quantity   integer NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name     text NOT NULL,
  email             text,
  phone             text,
  whatsapp          text,
  address           text,
  state             text,
  total_amount      numeric(12,2) NOT NULL DEFAULT 0,
  status            text NOT NULL DEFAULT 'Pending',
  items             jsonb NOT NULL DEFAULT '[]'::jsonb,
  payment_reference text,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_created_at_idx ON products (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_created_at_idx   ON orders   (created_at DESC);
