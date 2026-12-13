-- =====================================================================
-- Yacht International — Supabase schema, Row Level Security & seed data
--
-- How to run: Supabase Dashboard → SQL Editor → paste this whole file → Run.
-- The script is idempotent: running it again will not duplicate seed rows
-- or overwrite prices that Chris has already edited.
--
-- Admin access: the FIRST user created in Authentication → Users becomes the
-- admin automatically. Add more admins with:
--   insert into public.admins (email) values ('someone@example.com');
-- (Also disable public sign-ups: Authentication → Providers → Email → "Allow new users to sign up" off.)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Admin allow-list
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- First user to be created becomes the admin (bootstrap convenience).
create or replace function public.bootstrap_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.admins) then
    insert into public.admins (email) values (lower(new.email)) on conflict do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_bootstrap_admin on auth.users;
create trigger on_auth_user_created_bootstrap_admin
  after insert on auth.users
  for each row execute function public.bootstrap_first_admin();

-- If users already exist when this script runs for the first time, promote the oldest one.
insert into public.admins (email)
select lower(email) from auth.users
where email is not null and not exists (select 1 from public.admins)
order by created_at asc
limit 1
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------

-- Yachts (fleet). `specs` holds the long-tail dossier data (beam, draft, tanks, cabins, speeds…).
create table if not exists public.yachts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null default 'fly' check (category in ('sport', 'coupe', 'fly', 'trideck')),
  base_price numeric(12, 2) not null default 0 check (base_price >= 0),
  length_meters numeric(5, 2) not null default 0,
  engines text not null default '',
  max_speed numeric(5, 1) not null default 0,
  ce_category text not null default 'B' check (ce_category in ('A', 'B', 'C', 'D')),
  is_featured boolean not null default false,
  status text not null default 'active' check (status in ('active', 'sold', 'off_market')),
  images text[] not null default '{}',
  specs jsonb not null default '{}'::jsonb,
  description_en text not null default '',
  description_de text not null default '',
  description_ar text not null default '',
  created_at timestamptz not null default now()
);

-- MAERSK shipping destinations.
create table if not exists public.shipping_destinations (
  id uuid primary key default gen_random_uuid(),
  country_name text not null,
  port_name text not null,
  freight_price numeric(12, 2) not null default 0 check (freight_price >= 0),
  delivery_weeks integer not null default 12 check (delivery_weeks > 0),
  is_active boolean not null default true,
  -- extra columns used by the public estimator
  slug text unique,
  country_code text not null default '',
  handling_price numeric(12, 2) not null default 0 check (handling_price >= 0),
  duty_rate_percent numeric(5, 2) not null default 0 check (duty_rate_percent >= 0),
  transit_weeks integer not null default 6 check (transit_weeks >= 0),
  sort_order integer not null default 0
);

-- Configurator add-ons: hull colours, interiors, engines (per yacht) and navigation suites.
create table if not exists public.config_addons (
  id uuid primary key default gen_random_uuid(),
  group_type text not null check (group_type in ('hull_color', 'interior', 'engine', 'navigation')),
  label_en text not null,
  label_de text not null default '',
  label_ar text not null default '',
  price_delta numeric(12, 2) not null default 0,
  hex_color text,
  -- extra columns used by the public configurator
  key text not null,                                   -- stable id, e.g. 'obsidian', 'std', 'pro'
  model_slug text,                                     -- engines only: which yacht the option belongs to
  price_mode text not null default 'fixed' check (price_mode in ('fixed', 'percent')),
  sort_order integer not null default 0,
  meta jsonb not null default '{}'::jsonb
);

create unique index if not exists config_addons_unique_key
  on public.config_addons (group_type, key, coalesce(model_slug, ''));

-- Single-row site settings (id is always 1).
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  eu_markup_percent numeric(5, 2) not null default 62 check (eu_markup_percent >= 0),
  dubai_daily_charter_rate numeric(10, 2) not null default 2900,
  marbella_daily_charter_rate numeric(10, 2) not null default 3400,
  croatia_daily_charter_rate numeric(10, 2) not null default 2800,
  whatsapp_number text not null default '4915115846203'
);

-- Leads coming from the Configurator and the Concierge.
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  client_name text not null default '',
  email text not null default '',
  phone_whatsapp text not null default '',
  selected_yacht text not null default '',
  configuration_summary jsonb not null default '{}'::jsonb,
  estimated_total numeric(14, 2) not null default 0,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  source text not null default 'configurator' check (source in ('configurator', 'concierge'))
);

create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists yachts_status_idx on public.yachts (status);

-- ---------------------------------------------------------------------
-- 2. Row Level Security
-- ---------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.yachts enable row level security;
alter table public.shipping_destinations enable row level security;
alter table public.config_addons enable row level security;
alter table public.site_settings enable row level security;
alter table public.inquiries enable row level security;

-- admins: only admins can see the list; changes happen from the SQL editor.
drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select to authenticated using (public.is_admin());

-- yachts: the public sees active vessels, admins see and change everything.
drop policy if exists "yachts public read" on public.yachts;
create policy "yachts public read" on public.yachts for select to anon, authenticated
  using (status = 'active' or public.is_admin());
drop policy if exists "yachts admin write" on public.yachts;
create policy "yachts admin write" on public.yachts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- shipping destinations
drop policy if exists "shipping public read" on public.shipping_destinations;
create policy "shipping public read" on public.shipping_destinations for select to anon, authenticated
  using (is_active or public.is_admin());
drop policy if exists "shipping admin write" on public.shipping_destinations;
create policy "shipping admin write" on public.shipping_destinations for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- configurator add-ons
drop policy if exists "addons public read" on public.config_addons;
create policy "addons public read" on public.config_addons for select to anon, authenticated using (true);
drop policy if exists "addons admin write" on public.config_addons;
create policy "addons admin write" on public.config_addons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- site settings
drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "settings admin write" on public.site_settings;
create policy "settings admin write" on public.site_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- inquiries: anyone may submit a NEW lead (never read, change or delete); only admins manage them.
drop policy if exists "inquiries public insert" on public.inquiries;
create policy "inquiries public insert" on public.inquiries for insert to anon, authenticated
  with check (
    status = 'new'
    and char_length(client_name) <= 200
    and char_length(email) <= 320
    and char_length(phone_whatsapp) <= 64
    and char_length(selected_yacht) <= 200
    and estimated_total >= 0
  );
drop policy if exists "inquiries admin read" on public.inquiries;
create policy "inquiries admin read" on public.inquiries for select to authenticated using (public.is_admin());
drop policy if exists "inquiries admin update" on public.inquiries;
create policy "inquiries admin update" on public.inquiries for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "inquiries admin delete" on public.inquiries;
create policy "inquiries admin delete" on public.inquiries for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- 3. Storage bucket for yacht photos (public read, admin write)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('yacht-images', 'yacht-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = true;

drop policy if exists "yacht images public read" on storage.objects;
create policy "yacht images public read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'yacht-images');
drop policy if exists "yacht images admin insert" on storage.objects;
create policy "yacht images admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'yacht-images' and public.is_admin());
drop policy if exists "yacht images admin update" on storage.objects;
create policy "yacht images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'yacht-images' and public.is_admin());
drop policy if exists "yacht images admin delete" on storage.objects;
create policy "yacht images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'yacht-images' and public.is_admin());

-- ---------------------------------------------------------------------
-- 4. Seed data (mirrors the website's built-in defaults)
-- ---------------------------------------------------------------------

-- Site settings
insert into public.site_settings (id, eu_markup_percent, dubai_daily_charter_rate, marbella_daily_charter_rate, croatia_daily_charter_rate, whatsapp_number)
values (1, 62, 2900, 3400, 2800, '4915115846203')
on conflict (id) do nothing;

-- Yachts
insert into public.yachts
  (name, slug, category, base_price, length_meters, engines, max_speed, ce_category, is_featured, status, images, specs, description_en, description_de, description_ar)
values
  ('Carbon Sport Cruiser', 'yi38', 'sport', 148000, 11.6, '2 × Volvo Penta V8-300', 38, 'B', true, 'active',
   array['/fleet/carbon-sport-cruiser.webp'],
   '{"code":"YI-38","beam_m":3.75,"draft_m":0.95,"displacement_t":9.8,"fuel_l":900,"water_l":300,"guests_day":12,"guests_night":4,"cabins":2,"berths":4,"crew_cabins":0,"cruise_kn":30,"range_nm":260,"shipping_factor":1,"method":"flatrack","image_position":"50% 45%","engine_hp":300}',
   'A carbon-reinforced sport cruiser engineered for fast, effortless Mediterranean day-runs.',
   'Ein carbonverstärkter Sportkreuzer für schnelle, mühelose Tagesfahrten im Mittelmeer.',
   'قارب رياضي معزّز بألياف الكربون، صُمّم لرحلات نهارية سريعة وسلسة في المتوسط.'),
  ('Horizon Coupe', 'yi48', 'coupe', 265000, 14.6, '2 × Volvo Penta D8 Inboard', 32, 'B', false, 'active',
   array['/fleet/horizon-coupe.jpg'],
   '{"code":"YI-48","beam_m":4.3,"draft_m":1.15,"displacement_t":17.5,"fuel_l":1600,"water_l":500,"guests_day":14,"guests_night":6,"cabins":3,"berths":6,"crew_cabins":0,"cruise_kn":26,"range_nm":300,"shipping_factor":1.6,"method":"roro","image_position":"48% 42%","engine_hp":600}',
   'A hardtop coupé with panoramic glazing and joystick docking for relaxed coastal cruising.',
   'Ein Hardtop-Coupé mit Panoramaverglasung und Joystick-Anlegen für entspanntes Küstenfahren.',
   'كوبيه بسقف صلب وزجاج بانورامي ورسوّ بعصا تحكم لرحلات ساحلية هادئة.'),
  ('Mediterranean Flybridge', 'yi58', 'fly', 430000, 17.7, '2 × MAN i6-800', 31, 'A', true, 'active',
   array['/fleet/mediterranean-flybridge.webp'],
   '{"code":"YI-58","beam_m":4.95,"draft_m":1.35,"displacement_t":31,"fuel_l":3000,"water_l":800,"guests_day":16,"guests_night":7,"cabins":3,"berths":7,"crew_cabins":1,"cruise_kn":25,"range_nm":330,"shipping_factor":2.35,"method":"roro","image_position":"50% 48%","engine_hp":800}',
   'The flybridge benchmark: three cabins, crew quarters and a vast entertaining flybridge.',
   'Der Flybridge-Maßstab: drei Kabinen, Crewquartier und eine großzügige Flybridge für Gäste.',
   'المعيار في فئة الفلاي بريدج: ثلاث مقصورات وغرفة طاقم وسطح علوي فسيح للاستقبال.'),
  ('Sovereign Tri-Deck', 'yi68', 'trideck', 690000, 20.8, '2 × MAN V8-1000', 29, 'A', true, 'active',
   array['/fleet/sovereign-tri-deck.jpg'],
   '{"code":"YI-68","beam_m":5.6,"draft_m":1.6,"displacement_t":48,"fuel_l":4800,"water_l":1100,"guests_day":20,"guests_night":10,"cabins":5,"berths":10,"crew_cabins":2,"cruise_kn":24,"range_nm":380,"shipping_factor":3.4,"method":"roro","image_position":"42% 48%","engine_hp":1000}',
   'A tri-deck statement yacht with sky lounge, beach club and full crew accommodation.',
   'Eine Tri-Deck-Yacht mit Sky Lounge, Beach Club und vollwertiger Crewunterbringung.',
   'يخت ثلاثي الطوابق مع صالة علوية ونادٍ شاطئي وأماكن إقامة كاملة للطاقم.')
on conflict (slug) do nothing;

-- MAERSK shipping destinations (freight/handling are for the smallest yacht; larger yachts scale up)
insert into public.shipping_destinations
  (slug, country_name, country_code, port_name, freight_price, handling_price, duty_rate_percent, transit_weeks, delivery_weeks, is_active, sort_order)
values
  ('hamburg',  'Germany',              'DE', 'Hamburg',  16900, 4200, 1.7, 6, 12, true, 1),
  ('dubai',    'United Arab Emirates', 'AE', 'Dubai',    11400, 3600, 5.0, 3, 10, true, 2),
  ('marbella', 'Spain',                'ES', 'Marbella', 15800, 4400, 1.7, 5, 11, true, 3),
  ('miami',    'United States',        'US', 'Miami',    19600, 5200, 1.5, 6, 12, true, 4)
on conflict (slug) do nothing;

-- Hull colours (price_delta = % of the yacht's base price)
insert into public.config_addons (group_type, key, label_en, label_de, label_ar, price_delta, price_mode, hex_color, sort_order, meta) values
  ('hull_color', 'obsidian',  'Midnight Obsidian', 'Midnight Obsidian', 'أوبسيديان منتصف الليل', 2.4, 'percent', '#0d111c', 1, '{"light":"#2a3142","dark":"#05070c"}'),
  ('hull_color', 'alabaster', 'Pearl Alabaster',   'Pearl Alabaster',   'أبيض لؤلؤي',            0,   'percent', '#eef0f3', 2, '{"light":"#ffffff","dark":"#b9bec8"}'),
  ('hull_color', 'champagne', 'Champagne Gold',    'Champagne Gold',    'ذهبي شامبانيا',          3.6, 'percent', '#c9a75a', 3, '{"light":"#f3e5ab","dark":"#8a6d1d"}'),
  ('hull_color', 'adriatic',  'Adriatic Navy',     'Adriatic Navy',     'كحلي أدرياتيكي',         2.0, 'percent', '#14284a', 4, '{"light":"#2f4f80","dark":"#0a1428"}')
on conflict do nothing;

-- Interiors (price_delta = % of the yacht's base price)
insert into public.config_addons (group_type, key, label_en, label_de, label_ar, price_delta, price_mode, hex_color, sort_order, meta) values
  ('interior', 'cream',  'Italian Cream Leather & Teak', 'Italienisches Cremeleder & Teak', 'جلد إيطالي كريمي وخشب الساج', 0,   'percent', '#efe4cf', 1, '{"swatches":["#efe4cf","#b07a45"]}'),
  ('interior', 'cognac', 'Cognac & Walnut',              'Cognac & Nussbaum',               'كونياك وخشب الجوز',            2.2, 'percent', '#8a4b24', 2, '{"swatches":["#8a4b24","#4a2c1a"]}'),
  ('interior', 'carbon', 'Carbon & Slate',               'Carbon & Schiefer',               'كربون وحجر الأردواز',          3.0, 'percent', '#1c1f26', 3, '{"swatches":["#1c1f26","#5b6270"]}')
on conflict do nothing;

-- Navigation suites (fixed EUR price)
insert into public.config_addons (group_type, key, label_en, label_de, label_ar, price_delta, price_mode, sort_order, meta) values
  ('navigation', 'essential', 'Essential Helm',          'Essential Helm',          'قيادة أساسية',      0,     'fixed', 1, '{"hardware":"Garmin GPSMAP 8616 · Dual Glass Helm · Autopilot"}'),
  ('navigation', 'pro',       'Offshore Pro',            'Offshore Pro',            'أوفشور برو',        18500, 'fixed', 2, '{"hardware":"Raymarine Axiom 2 XL Pro · Quantum 2 Doppler Radar · AIS · Starlink Maritime"}'),
  ('navigation', 'bridge',    'Signature Glass Bridge',  'Signature Glass Bridge',  'جسر زجاجي متكامل',  39000, 'fixed', 3, '{"hardware":"Garmin Black Box Glass Bridge · FLIR M364C Thermal · Open-Array Radar · Starlink Maritime"}')
on conflict do nothing;

-- Engine options per yacht (fixed EUR price on top of the base yacht; label = engine name, tier = key)
insert into public.config_addons (group_type, key, model_slug, label_en, label_de, label_ar, price_delta, price_mode, sort_order, meta) values
  ('engine', 'std',         'yi38', 'Volvo Penta V8-300',              'Volvo Penta V8-300',              'Volvo Penta V8-300',              0,      'fixed', 1, '{"hp":300}'),
  ('engine', 'performance', 'yi38', 'Volvo Penta V8-350',              'Volvo Penta V8-350',              'Volvo Penta V8-350',              11800,  'fixed', 2, '{"hp":350}'),
  ('engine', 'signature',   'yi38', 'Mercury Diesel 4.2L V8-370',      'Mercury Diesel 4.2L V8-370',      'Mercury Diesel 4.2L V8-370',      26500,  'fixed', 3, '{"hp":370}'),
  ('engine', 'std',         'yi48', 'Volvo Penta D8 Inboard',          'Volvo Penta D8 Inboard',          'Volvo Penta D8 Inboard',          0,      'fixed', 1, '{"hp":600}'),
  ('engine', 'performance', 'yi48', 'Volvo Penta IPS 800 · Joystick',  'Volvo Penta IPS 800 · Joystick',  'Volvo Penta IPS 800 · Joystick',  34000,  'fixed', 2, '{"hp":600}'),
  ('engine', 'signature',   'yi48', 'Volvo Penta IPS 950 · Joystick',  'Volvo Penta IPS 950 · Joystick',  'Volvo Penta IPS 950 · Joystick',  58000,  'fixed', 3, '{"hp":725}'),
  ('engine', 'std',         'yi58', 'MAN i6-800',                      'MAN i6-800',                      'MAN i6-800',                      0,      'fixed', 1, '{"hp":800}'),
  ('engine', 'performance', 'yi58', 'MAN V8-1000',                     'MAN V8-1000',                     'MAN V8-1000',                     62000,  'fixed', 2, '{"hp":1000}'),
  ('engine', 'signature',   'yi58', 'Volvo Penta IPS 1350 · DPS',      'Volvo Penta IPS 1350 · DPS',      'Volvo Penta IPS 1350 · DPS',      79000,  'fixed', 3, '{"hp":1000}'),
  ('engine', 'std',         'yi68', 'MAN V8-1000',                     'MAN V8-1000',                     'MAN V8-1000',                     0,      'fixed', 1, '{"hp":1000}'),
  ('engine', 'performance', 'yi68', 'MAN V12-1400',                    'MAN V12-1400',                    'MAN V12-1400',                    128000, 'fixed', 2, '{"hp":1400}'),
  ('engine', 'signature',   'yi68', 'MAN V12-1650',                    'MAN V12-1650',                    'MAN V12-1650',                    165000, 'fixed', 3, '{"hp":1650}')
on conflict do nothing;


-- ---------------------------------------------------------------------------
-- Concierge chat: let a visitor add their contact details to the lead they just created.
-- The public cannot UPDATE inquiries directly; this function only fills contact fields of a
-- fresh ('new', < 1 day old) lead whose random id the visitor already knows.
-- ---------------------------------------------------------------------------
create or replace function public.attach_inquiry_contact(p_id uuid, p_name text, p_email text, p_phone text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.inquiries
     set client_name = left(coalesce(nullif(trim(p_name), ''), client_name), 200),
         email = left(coalesce(nullif(trim(p_email), ''), email), 320),
         phone_whatsapp = left(coalesce(nullif(trim(p_phone), ''), phone_whatsapp), 64)
   where id = p_id
     and status = 'new'
     and created_at > now() - interval '1 day';
$$;
revoke all on function public.attach_inquiry_contact(uuid, text, text, text) from public;
grant execute on function public.attach_inquiry_contact(uuid, text, text, text) to anon, authenticated;


-- ---------------------------------------------------------------------------
-- Instant alerts for the admin
-- 1) Realtime: the open dashboard hears new inquiries immediately (RLS still applies: admins only).
-- 2) push_subscriptions: phones / browsers that enabled notifications (read by the server with the
--    service-role key to send Web Push; admins may only manage their own devices).
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'inquiries'
  ) then
    alter publication supabase_realtime add table public.inquiries;
  end if;
end $$;

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  user_email text not null default '',
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;

drop policy if exists "push admin all" on public.push_subscriptions;
create policy "push admin all" on public.push_subscriptions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
