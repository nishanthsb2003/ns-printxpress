-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =====================
-- DELIVERY USERS TABLE
-- =====================
create table if not exists delivery_users (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text unique not null,
  phone text not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- =====================
-- ORDERS TABLE
-- =====================
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  order_id text unique not null,
  customer_name text not null,
  phone text not null,
  address text not null,
  maps_link text,
  paper_size text not null check (paper_size in ('A4','A3')),
  print_type text not null check (print_type in ('bw','color')),
  side_type text not null check (side_type in ('single','double')),
  binding_type text not null check (binding_type in ('none','spiral','stapled','booklet')),
  copies integer not null default 1,
  payment_method text not null check (payment_method in ('qr','cod')),
  payment_status text not null default 'pending' check (payment_status in ('pending','verified','failed')),
  tracking_status text not null default 'order_received' check (
    tracking_status in ('order_received','payment_verified','printing','assigned_to_delivery','out_for_delivery','delivered')
  ),
  total_amount numeric(10,2) not null default 0,
  delivery_charge numeric(10,2) not null default 0,
  estimated_delivery_time text,
  assigned_delivery_user uuid references delivery_users(id),
  document_url text not null,
  payment_screenshot_url text,
  created_at timestamptz default now()
);

-- =====================
-- PRICING SETTINGS TABLE
-- =====================
create table if not exists pricing_settings (
  id uuid primary key default uuid_generate_v4(),
  a4_bw_price numeric(10,2) not null default 1.50,
  a4_color_price numeric(10,2) not null default 5.00,
  a3_price numeric(10,2) not null default 3.00,
  spiral_binding_price numeric(10,2) not null default 30.00,
  stapled_price numeric(10,2) not null default 5.00,
  booklet_binding_price numeric(10,2) not null default 50.00,
  delivery_charge_per_km numeric(10,2) not null default 10.00,
  base_delivery_charge numeric(10,2) not null default 30.00,
  updated_at timestamptz default now()
);

-- Insert default pricing
insert into pricing_settings (id) values (uuid_generate_v4())
on conflict do nothing;

-- =====================
-- APP SETTINGS TABLE
-- =====================
create table if not exists app_settings (
  id uuid primary key default uuid_generate_v4(),
  key text unique not null,
  value text not null,
  updated_at timestamptz default now()
);

-- Default settings
insert into app_settings (key, value) values
  ('support_phone', '9072881446'),
  ('whatsapp_number', '919072881446'),
  ('business_hours', 'Mon-Sat: 9AM - 8PM'),
  ('qr_image_url', ''),
  ('estimated_delivery_time', '2-4 hours'),
  ('shop_name', 'NS PrintXpress')
on conflict (key) do nothing;

-- =====================
-- ROW LEVEL SECURITY
-- =====================
alter table orders enable row level security;
alter table delivery_users enable row level security;
alter table pricing_settings enable row level security;
alter table app_settings enable row level security;

-- Orders: anyone can insert (customers), authenticated can read/update
do $$ begin
  if not exists (select 1 from pg_policies where tablename='orders' and policyname='Anyone can create orders') then
    create policy "Anyone can create orders" on orders for insert with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='orders' and policyname='Anyone can read own order by order_id') then
    create policy "Anyone can read own order by order_id" on orders for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='orders' and policyname='Authenticated can update orders') then
    create policy "Authenticated can update orders" on orders for update using (auth.role() = 'authenticated');
  end if;
  if not exists (select 1 from pg_policies where tablename='orders' and policyname='Authenticated can delete orders') then
    create policy "Authenticated can delete orders" on orders for delete using (auth.role() = 'authenticated');
  end if;
end $$;

-- Pricing: public read, authenticated write
do $$ begin
  if not exists (select 1 from pg_policies where tablename='pricing_settings' and policyname='Public can read pricing') then
    create policy "Public can read pricing" on pricing_settings for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='pricing_settings' and policyname='Authenticated can update pricing') then
    create policy "Authenticated can update pricing" on pricing_settings for update using (auth.role() = 'authenticated');
  end if;
end $$;

-- App settings: public read, authenticated write
do $$ begin
  if not exists (select 1 from pg_policies where tablename='app_settings' and policyname='Public can read app settings') then
    create policy "Public can read app settings" on app_settings for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='app_settings' and policyname='Authenticated can update app settings') then
    create policy "Authenticated can update app settings" on app_settings for update using (auth.role() = 'authenticated');
  end if;
end $$;

-- Delivery users: authenticated only
do $$ begin
  if not exists (select 1 from pg_policies where tablename='delivery_users' and policyname='Authenticated can manage delivery users') then
    create policy "Authenticated can manage delivery users" on delivery_users for all using (auth.role() = 'authenticated');
  end if;
end $$;

-- =====================
-- STORAGE BUCKETS
-- =====================
insert into storage.buckets (id, name, public) values ('documents', 'documents', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('payment-screenshots', 'payment-screenshots', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('qr-codes', 'qr-codes', true) on conflict do nothing;

-- Storage policies
do $$ begin
  if not exists (select 1 from pg_policies where tablename='objects' and policyname='Anyone can upload documents') then
    create policy "Anyone can upload documents" on storage.objects for insert with check (bucket_id = 'documents');
  end if;
  if not exists (select 1 from pg_policies where tablename='objects' and policyname='Authenticated can read documents') then
    create policy "Authenticated can read documents" on storage.objects for select using (bucket_id = 'documents' and auth.role() = 'authenticated');
  end if;
  if not exists (select 1 from pg_policies where tablename='objects' and policyname='Anyone can upload payment screenshots') then
    create policy "Anyone can upload payment screenshots" on storage.objects for insert with check (bucket_id = 'payment-screenshots');
  end if;
  if not exists (select 1 from pg_policies where tablename='objects' and policyname='Authenticated can read payment screenshots') then
    create policy "Authenticated can read payment screenshots" on storage.objects for select using (bucket_id = 'payment-screenshots' and auth.role() = 'authenticated');
  end if;
  if not exists (select 1 from pg_policies where tablename='objects' and policyname='Anyone can read QR codes') then
    create policy "Anyone can read QR codes" on storage.objects for select using (bucket_id = 'qr-codes');
  end if;
  if not exists (select 1 from pg_policies where tablename='objects' and policyname='Authenticated can upload QR codes') then
    create policy "Authenticated can upload QR codes" on storage.objects for insert with check (bucket_id = 'qr-codes' and auth.role() = 'authenticated');
  end if;
  if not exists (select 1 from pg_policies where tablename='objects' and policyname='Authenticated can update QR codes') then
    create policy "Authenticated can update QR codes" on storage.objects for update using (bucket_id = 'qr-codes' and auth.role() = 'authenticated');
  end if;
end $$;
