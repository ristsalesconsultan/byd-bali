-- BYD Arista Denpasar website: leads, bookings, WhatsApp clicks, image metadata, storage.
-- Public visitors have NO direct table access. All writes go through the `submit-lead`
-- Edge Function (service role). Only admins (public.admin_users) can read customer data.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- Admin allow-list (add rows manually: insert into public.admin_users(user_id) values ('<auth.users.id>');)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admin_users a where a.user_id = auth.uid()) $$;

-- Customers: one row per WhatsApp number (E.164 without "+", e.g. 6281234567890)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone_e164 text not null unique check (phone_e164 ~ '^628[0-9]{8,11}$'),
  email text check (email is null or char_length(email) <= 254),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_simulations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  full_name text not null,
  whatsapp text not null,
  email text,
  vehicle_model text not null,
  vehicle_variant text not null,
  otr_price numeric(14,0) not null check (otr_price > 0),
  dp_percent numeric(5,2) not null check (dp_percent >= 0 and dp_percent <= 90),
  dp_amount numeric(14,0) not null check (dp_amount >= 0),
  financing_amount numeric(14,0) not null check (financing_amount >= 0),
  tenor_months smallint not null check (tenor_months in (12,24,36,48,60)),
  estimated_installment numeric(14,0) not null check (estimated_installment >= 0),
  is_indicative boolean not null default false,
  simulated_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','contacted','qualified','closed','spam')),
  source_page text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.test_drive_bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  full_name text not null,
  whatsapp text not null,
  email text,
  vehicle_model text not null,
  vehicle_variant text not null,
  location_type text not null check (location_type in ('showroom','home')),
  preferred_date date not null,
  preferred_time time not null,
  notes text check (notes is null or char_length(notes) <= 500),
  status text not null default 'new' check (status in ('new','contacted','confirmed','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A WhatsApp CLICK only. It does not prove a message was sent, delivered or answered.
create table if not exists public.whatsapp_interactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  full_name text,
  whatsapp text,
  email text,
  page text,
  interaction_type text not null check (interaction_type in ('general_inquiry','credit_simulation','test_drive','vehicle_inquiry')),
  vehicle_model text,
  simulation_id uuid references public.credit_simulations(id) on delete set null,
  booking_id uuid references public.test_drive_bookings(id) on delete set null,
  message_content text check (message_content is null or char_length(message_content) <= 2000),
  clicked_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Image metadata; files live in Storage buckets.
create table if not exists public.site_images (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('vehicle-images','hero-images','promotional-images')),
  path text not null,
  kind text not null check (kind in ('vehicle_catalog','vehicle_gallery','hero','promo','popup')),
  model_id text,            -- e.g. atto-1, atto-3, dolphin, sealion-7, seal, m6, m6-dm, titan-7-dm
  variant text,
  campaign text,
  alt text,
  sort_order int not null default 0,
  width int, height int,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bucket, path)
);

create index if not exists idx_credit_sim_customer on public.credit_simulations(customer_id, created_at desc);
create index if not exists idx_credit_sim_status on public.credit_simulations(status, created_at desc);
create index if not exists idx_td_customer on public.test_drive_bookings(customer_id, created_at desc);
create index if not exists idx_td_status_date on public.test_drive_bookings(status, preferred_date);
create index if not exists idx_wa_customer on public.whatsapp_interactions(customer_id, clicked_at desc);
create index if not exists idx_wa_type on public.whatsapp_interactions(interaction_type, clicked_at desc);
create index if not exists idx_site_images_lookup on public.site_images(kind, model_id, sort_order) where is_active;

do $$ declare t text; begin
  foreach t in array array['customers','credit_simulations','test_drive_bookings','site_images'] loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Row Level Security: enabled everywhere; no anon/authenticated policy except the ones below.
alter table public.admin_users enable row level security;
alter table public.customers enable row level security;
alter table public.credit_simulations enable row level security;
alter table public.test_drive_bookings enable row level security;
alter table public.whatsapp_interactions enable row level security;
alter table public.site_images enable row level security;

drop policy if exists "admins manage customers" on public.customers;
create policy "admins manage customers" on public.customers for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage credit_simulations" on public.credit_simulations;
create policy "admins manage credit_simulations" on public.credit_simulations for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage test_drive_bookings" on public.test_drive_bookings;
create policy "admins manage test_drive_bookings" on public.test_drive_bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage whatsapp_interactions" on public.whatsapp_interactions;
create policy "admins manage whatsapp_interactions" on public.whatsapp_interactions for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins read admin_users" on public.admin_users;
create policy "admins read admin_users" on public.admin_users for select to authenticated using (public.is_admin());
drop policy if exists "public reads active images" on public.site_images;
create policy "public reads active images" on public.site_images for select to anon, authenticated using (is_active);
drop policy if exists "admins manage site_images" on public.site_images;
create policy "admins manage site_images" on public.site_images for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Storage buckets (public read for website images, admin-only write)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('vehicle-images','vehicle-images',true,10485760,array['image/jpeg','image/png','image/webp','image/avif']),
  ('hero-images','hero-images',true,10485760,array['image/jpeg','image/png','image/webp','image/avif']),
  ('promotional-images','promotional-images',true,10485760,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read site images" on storage.objects;
create policy "public read site images" on storage.objects for select to anon, authenticated
  using (bucket_id in ('vehicle-images','hero-images','promotional-images'));
drop policy if exists "admin insert site images" on storage.objects;
create policy "admin insert site images" on storage.objects for insert to authenticated
  with check (bucket_id in ('vehicle-images','hero-images','promotional-images') and public.is_admin());
drop policy if exists "admin update site images" on storage.objects;
create policy "admin update site images" on storage.objects for update to authenticated
  using (bucket_id in ('vehicle-images','hero-images','promotional-images') and public.is_admin())
  with check (bucket_id in ('vehicle-images','hero-images','promotional-images') and public.is_admin());
drop policy if exists "admin delete site images" on storage.objects;
create policy "admin delete site images" on storage.objects for delete to authenticated
  using (bucket_id in ('vehicle-images','hero-images','promotional-images') and public.is_admin());
