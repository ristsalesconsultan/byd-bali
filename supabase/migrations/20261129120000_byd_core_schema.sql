-- BYD Arista Denpasar: core schema (customer_leads, credit_simulations, test_drive_bookings, whatsapp_clicks).
-- Visitors (anon) have NO direct table access. Writes go through SECURITY DEFINER functions
-- (see 20261129120100_byd_public_rpc.sql). Only signed-in admins listed in public.admin_users can read data.

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin new.updated_at = now(); return new; end $$;

-- Admin allow-list. Add one row per staff member: insert into public.admin_users(user_id) values ('<auth.users.id>');
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as
$$ select exists (select 1 from public.admin_users a where a.user_id = auth.uid()) $$;

-- One row per customer, matched on normalised phone (E.164 without "+", e.g. 6281234567890).
create table if not exists public.customer_leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone_e164 text not null unique check (phone_e164 ~ '^628[0-9]{8,11}$'),
  email text check (email is null or (char_length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  first_source text check (first_source is null or char_length(first_source) <= 200),
  last_seen_at timestamptz not null default now(),
  crm_status text not null default 'new' check (crm_status in ('new','contacted','qualified','won','lost','spam')),
  crm_external_id text,            -- reserved for the future automotive CRM
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_simulations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customer_leads(id) on delete restrict,
  full_name text not null,                       -- snapshot at submission time
  whatsapp text not null,
  email text,
  vehicle_model text not null check (char_length(vehicle_model) <= 80),
  vehicle_variant text not null check (char_length(vehicle_variant) <= 80),
  otr_price numeric(14,0) not null check (otr_price > 0),
  dp_percent numeric(5,2) not null check (dp_percent between 0 and 90),
  dp_amount numeric(14,0) not null check (dp_amount >= 0),
  financing_amount numeric(14,0) not null check (financing_amount >= 0),
  tenor_months smallint not null check (tenor_months in (12,24,36,48,60)),
  estimated_installment numeric(14,0) not null check (estimated_installment >= 0),
  interest_assumption jsonb not null default '{}'::jsonb,   -- how the estimate was derived (dealer rate table, factors)
  is_indicative boolean not null default false,
  source_page text,
  status text not null default 'new' check (status in ('new','contacted','qualified','closed','spam')),
  simulated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.test_drive_bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customer_leads(id) on delete restrict,
  full_name text not null,
  whatsapp text not null,
  email text,
  vehicle_model text not null check (char_length(vehicle_model) <= 80),
  vehicle_variant text not null check (char_length(vehicle_variant) <= 80),
  location_type text not null check (location_type in ('showroom','home')),
  preferred_date date not null,
  preferred_time time not null,
  notes text check (notes is null or char_length(notes) <= 500),
  source_page text,
  status text not null default 'new' check (status in ('new','contacted','confirmed','completed','cancelled')),
  created_at timestamptz not null default now(),      -- submission timestamp
  updated_at timestamptz not null default now()
);

-- A WhatsApp CLICK only. It does not prove a message was sent, delivered or answered.
create table if not exists public.whatsapp_clicks (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customer_leads(id) on delete set null,   -- null = anonymous visitor
  anonymous_id text check (anonymous_id is null or char_length(anonymous_id) <= 64),
  source_page text,
  interaction_type text not null check (interaction_type in ('general_inquiry','credit_simulation','test_drive','vehicle_inquiry')),
  vehicle_model text,
  simulation_id uuid references public.credit_simulations(id) on delete set null,
  booking_id uuid references public.test_drive_bookings(id) on delete set null,
  message_content text check (message_content is null or char_length(message_content) <= 2000),
  clicked_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Optional image metadata (empty by default; the website falls back to its bundled images when no rows exist).
create table if not exists public.site_images (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('vehicle-images','hero-images','promotional-images')),
  path text not null,
  kind text not null check (kind in ('vehicle_catalog','vehicle_gallery','hero','promo','popup')),
  model_id text, variant text, campaign text, alt text,
  sort_order int not null default 0,
  width int, height int,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bucket, path)
);

create index if not exists idx_leads_created on public.customer_leads(created_at desc);
create index if not exists idx_leads_status on public.customer_leads(crm_status, created_at desc);
create index if not exists idx_sim_customer on public.credit_simulations(customer_id, created_at desc);
create index if not exists idx_sim_status on public.credit_simulations(status, created_at desc);
create index if not exists idx_td_customer on public.test_drive_bookings(customer_id, created_at desc);
create index if not exists idx_td_status_date on public.test_drive_bookings(status, preferred_date);
create index if not exists idx_wa_customer on public.whatsapp_clicks(customer_id, clicked_at desc);
create index if not exists idx_wa_anon on public.whatsapp_clicks(anonymous_id, clicked_at desc);
create index if not exists idx_wa_type on public.whatsapp_clicks(interaction_type, clicked_at desc);
create index if not exists idx_wa_sim on public.whatsapp_clicks(simulation_id) where simulation_id is not null;
create index if not exists idx_wa_booking on public.whatsapp_clicks(booking_id) where booking_id is not null;
create index if not exists idx_site_images_lookup on public.site_images(kind, model_id, sort_order) where is_active;

do $$ declare t text; begin
  foreach t in array array['customer_leads','credit_simulations','test_drive_bookings','site_images'] loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Row Level Security
alter table public.admin_users enable row level security;
alter table public.customer_leads enable row level security;
alter table public.credit_simulations enable row level security;
alter table public.test_drive_bookings enable row level security;
alter table public.whatsapp_clicks enable row level security;
alter table public.site_images enable row level security;

drop policy if exists "admins read admin_users" on public.admin_users;
create policy "admins read admin_users" on public.admin_users for select to authenticated using (public.is_admin());
drop policy if exists "admins manage customer_leads" on public.customer_leads;
create policy "admins manage customer_leads" on public.customer_leads for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage credit_simulations" on public.credit_simulations;
create policy "admins manage credit_simulations" on public.credit_simulations for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage test_drive_bookings" on public.test_drive_bookings;
create policy "admins manage test_drive_bookings" on public.test_drive_bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage whatsapp_clicks" on public.whatsapp_clicks;
create policy "admins manage whatsapp_clicks" on public.whatsapp_clicks for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads active images" on public.site_images;
create policy "public reads active images" on public.site_images for select to anon, authenticated using (is_active);
drop policy if exists "admins manage site_images" on public.site_images;
create policy "admins manage site_images" on public.site_images for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Table privileges: anon gets nothing except reading active image metadata.
revoke all on public.admin_users, public.customer_leads, public.credit_simulations,
  public.test_drive_bookings, public.whatsapp_clicks, public.site_images from anon, authenticated;
grant select on public.site_images to anon, authenticated;
grant select on public.admin_users to authenticated;
grant select, insert, update, delete on public.customer_leads, public.credit_simulations,
  public.test_drive_bookings, public.whatsapp_clicks, public.site_images to authenticated;
