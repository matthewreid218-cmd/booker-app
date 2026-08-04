-- Booker core schema
-- Run with: supabase db push  (after `supabase init` and `supabase link`)
-- or paste into the Supabase SQL editor for a hosted project.

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type user_role as enum ('customer', 'provider', 'admin');
create type category_status as enum ('available', 'pilot', 'coming_soon', 'waitlist');
create type pricing_model as enum ('fixed', 'hourly', 'per_unit', 'quote');
create type booking_stage as enum (
  'booking_confirmed', 'searching_for_booker', 'booker_assigned', 'booker_en_route',
  'picked_up', 'sorting', 'washing', 'drying', 'folding', 'pressing', 'quality_check',
  'out_for_delivery', 'delivered', 'customer_confirmed', 'completed', 'cancelled',
  'no_provider_available', 'manual_review_required', 'waitlisted'
);
create type payment_method as enum ('card', 'bank_transfer', 'cash', 'wallet', 'corporate_invoice');
create type payment_status as enum ('pending', 'authorized', 'paid', 'failed', 'refunded', 'partially_refunded');
create type verification_status as enum ('pending', 'verified', 'rejected', 'not_required');
create type background_check_status as enum ('not_started', 'in_progress', 'passed', 'failed');
create type parish as enum ('May Pen', 'Mandeville', 'St. Catherine');
create type zone_status as enum ('available', 'limited_pilot', 'coming_soon', 'waitlist');
create type quote_request_status as enum ('open', 'quoted', 'accepted', 'closed', 'cancelled');

-- ---------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  phone text,
  email text unique not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table roles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles (id) on delete cascade,
  role user_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create table addresses (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references profiles (id) on delete cascade,
  label text not null,
  line1 text not null,
  community text not null,
  parish parish not null,
  access_notes text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);
create index addresses_customer_id_idx on addresses (customer_id);

-- ---------------------------------------------------------------------
-- Service catalogue
-- ---------------------------------------------------------------------
create table service_categories (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  tagline text,
  status category_status not null default 'coming_soon',
  sort_order int not null default 0
);

create table services (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid not null references service_categories (id) on delete cascade,
  slug text unique not null,
  name text not null,
  description text,
  pricing_model pricing_model not null,
  base_price_jmd numeric(12, 2),
  minimum_charge_jmd numeric(12, 2),
  estimated_duration_minutes int not null default 60,
  service_radius_km numeric(6, 2),
  instant_booking boolean not null default true,
  requires_quote boolean not null default false,
  created_at timestamptz not null default now()
);
create index services_category_id_idx on services (category_id);

create table service_addons (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid not null references services (id) on delete cascade,
  name text not null,
  price_jmd numeric(12, 2) not null,
  unit text
);

create table service_questions (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid not null references services (id) on delete cascade,
  question text not null,
  sort_order int not null default 0
);

create table service_areas (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid not null references services (id) on delete cascade,
  parish parish not null,
  operating_hours jsonb,
  unique (service_id, parish)
);

-- ---------------------------------------------------------------------
-- Providers
-- ---------------------------------------------------------------------
create table provider_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references profiles (id) on delete cascade,
  display_name text not null,
  parish parish not null,
  service_radius_km numeric(6, 2) not null default 10,
  rating numeric(3, 2) not null default 0,
  completion_rate numeric(4, 3) not null default 0,
  on_time_rate numeric(4, 3) not null default 0,
  response_time_minutes int not null default 0,
  cancellation_rate numeric(4, 3) not null default 0,
  active_jobs int not null default 0,
  identity_status verification_status not null default 'pending',
  certificates_status verification_status not null default 'not_required',
  proof_of_address_status verification_status not null default 'pending',
  references_status verification_status not null default 'pending',
  background_check_status background_check_status not null default 'not_started',
  google_calendar_connected boolean not null default false,
  created_at timestamptz not null default now()
);

create table provider_services (
  provider_id uuid not null references provider_profiles (id) on delete cascade,
  service_id uuid not null references services (id) on delete cascade,
  primary key (provider_id, service_id)
);

create table provider_credentials (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references provider_profiles (id) on delete cascade,
  credential_type text not null,
  file_path text not null, -- Supabase Storage object path, never a public URL
  status verification_status not null default 'pending',
  uploaded_at timestamptz not null default now()
);

create table provider_equipment (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references provider_profiles (id) on delete cascade,
  name text not null
);

create table provider_availability (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references provider_profiles (id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null
);

create table provider_calendar_connections (
  provider_id uuid primary key references provider_profiles (id) on delete cascade,
  google_refresh_token_encrypted text, -- encrypt at the application layer before insert
  google_calendar_id text,
  connected_at timestamptz,
  disconnected_at timestamptz
);

-- ---------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------
create table bookings (
  id uuid primary key default uuid_generate_v4(),
  booking_number text unique not null,
  customer_id uuid not null references profiles (id) on delete cascade,
  service_id uuid not null references services (id),
  address_id uuid not null references addresses (id),
  provider_id uuid references provider_profiles (id),
  scheduled_for timestamptz not null,
  stage booking_stage not null default 'booking_confirmed',
  express_service boolean not null default false,
  baby_and_sensitive boolean not null default false,
  baby_and_sensitive_options jsonb,
  pressing_shirts int not null default 0,
  pressing_pants int not null default 0,
  bulky_items int not null default 0,
  loads int not null default 1,
  subtotal_jmd numeric(12, 2) not null,
  addons_jmd numeric(12, 2) not null default 0,
  express_fee_jmd numeric(12, 2) not null default 0,
  promo_discount_jmd numeric(12, 2) not null default 0,
  wallet_credit_jmd numeric(12, 2) not null default 0,
  gct_jmd numeric(12, 2) not null default 0,
  processing_fee_jmd numeric(12, 2) not null default 0,
  total_jmd numeric(12, 2) not null,
  payment_method payment_method not null,
  payment_status payment_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index bookings_customer_id_idx on bookings (customer_id);
create index bookings_provider_id_idx on bookings (provider_id);
create index bookings_scheduled_for_idx on bookings (scheduled_for);
-- Prevents the same provider from being double booked at the same instant.
create unique index bookings_provider_slot_uidx on bookings (provider_id, scheduled_for)
  where provider_id is not null and stage not in ('cancelled', 'no_provider_available');

create table booking_items (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id) on delete cascade,
  addon_id uuid references service_addons (id),
  quantity int not null default 1,
  price_jmd numeric(12, 2) not null
);

create table booking_answers (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id) on delete cascade,
  question text not null,
  answer text
);

create table booking_assignments (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id) on delete cascade,
  provider_id uuid not null references provider_profiles (id),
  match_score numeric(5, 2),
  assigned_by uuid references profiles (id), -- null when assigned automatically
  assigned_at timestamptz not null default now()
);

create table booking_status_events (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id) on delete cascade,
  stage booking_stage not null,
  note text,
  actor_role user_role not null,
  actor_id uuid references profiles (id),
  created_at timestamptz not null default now()
);
create index booking_status_events_booking_id_idx on booking_status_events (booking_id);

create table booking_locations (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  recorded_at timestamptz not null default now()
);
create index booking_locations_booking_id_idx on booking_locations (booking_id);

-- ---------------------------------------------------------------------
-- Messaging
-- ---------------------------------------------------------------------
create table messages (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id) on delete cascade,
  sender_id uuid not null references profiles (id),
  body text,
  is_system_message boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index messages_booking_id_idx on messages (booking_id);

create table message_attachments (
  id uuid primary key default uuid_generate_v4(),
  message_id uuid not null references messages (id) on delete cascade,
  file_path text not null
);

-- ---------------------------------------------------------------------
-- Payments, payouts, wallet
-- ---------------------------------------------------------------------
create table payments (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id),
  amount_jmd numeric(12, 2) not null,
  method payment_method not null,
  status payment_status not null default 'pending',
  provider_reference text, -- Stripe payment intent id, etc.
  created_at timestamptz not null default now()
);

create table refunds (
  id uuid primary key default uuid_generate_v4(),
  payment_id uuid not null references payments (id) on delete cascade,
  amount_jmd numeric(12, 2) not null,
  reason text,
  created_at timestamptz not null default now()
);

create table provider_earnings (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references provider_profiles (id) on delete cascade,
  booking_id uuid not null references bookings (id),
  gross_jmd numeric(12, 2) not null,
  commission_jmd numeric(12, 2) not null,
  net_jmd numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

create table payouts (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references provider_profiles (id) on delete cascade,
  amount_jmd numeric(12, 2) not null,
  batch_week date not null,
  status text not null default 'pending',
  paid_at timestamptz
);

create table wallet_accounts (
  customer_id uuid primary key references profiles (id) on delete cascade,
  balance_jmd numeric(12, 2) not null default 0
);

create table wallet_transactions (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references profiles (id) on delete cascade,
  amount_jmd numeric(12, 2) not null,
  type text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Referrals & promotions
-- ---------------------------------------------------------------------
create table referrals (
  id uuid primary key default uuid_generate_v4(),
  referrer_id uuid not null references profiles (id),
  referred_email text not null,
  code text unique not null,
  qualified boolean not null default false,
  created_at timestamptz not null default now()
);

create table promotions (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  discount_jmd numeric(12, 2),
  discount_percent numeric(5, 2),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit int,
  active boolean not null default true
);

-- ---------------------------------------------------------------------
-- Reviews, support, disputes
-- ---------------------------------------------------------------------
create table reviews (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null unique references bookings (id) on delete cascade,
  customer_id uuid not null references profiles (id),
  provider_id uuid not null references provider_profiles (id),
  overall int not null check (overall between 1 and 5),
  punctuality int check (punctuality between 1 and 5),
  communication int check (communication between 1 and 5),
  quality int check (quality between 1 and 5),
  professionalism int check (professionalism between 1 and 5),
  value int check (value between 1 and 5),
  comment text,
  provider_response text,
  is_private boolean not null default false,
  created_at timestamptz not null default now()
);

create table support_tickets (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid references bookings (id),
  customer_id uuid not null references profiles (id),
  subject text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table disputes (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings (id),
  raised_by uuid not null references profiles (id),
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Notifications, corporate, recurring, risk, audit
-- ---------------------------------------------------------------------
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table corporate_accounts (
  id uuid primary key default uuid_generate_v4(),
  company_name text not null,
  billing_email text not null,
  created_at timestamptz not null default now()
);

create table corporate_locations (
  id uuid primary key default uuid_generate_v4(),
  corporate_account_id uuid not null references corporate_accounts (id) on delete cascade,
  address_id uuid not null references addresses (id)
);

create table recurring_bookings (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references profiles (id),
  service_id uuid not null references services (id),
  frequency text not null, -- weekly, biweekly, monthly
  next_run_at timestamptz not null
);

create table risk_flags (
  id uuid primary key default uuid_generate_v4(),
  subject_type text not null, -- 'customer' | 'provider' | 'booking'
  subject_id uuid not null,
  reason text not null,
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);

create table audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid references profiles (id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
-- Enable RLS on every table that holds personal or financial data.
alter table profiles enable row level security;
alter table addresses enable row level security;
alter table bookings enable row level security;
alter table booking_answers enable row level security;
alter table booking_status_events enable row level security;
alter table booking_locations enable row level security;
alter table messages enable row level security;
alter table payments enable row level security;
alter table refunds enable row level security;
alter table provider_earnings enable row level security;
alter table payouts enable row level security;
alter table wallet_accounts enable row level security;
alter table wallet_transactions enable row level security;
alter table reviews enable row level security;
alter table support_tickets enable row level security;
alter table disputes enable row level security;
alter table notifications enable row level security;
alter table provider_credentials enable row level security;

-- Helper: is the current user an admin?
create or replace function is_admin(uid uuid) returns boolean as $$
  select exists (select 1 from roles where user_id = uid and role = 'admin');
$$ language sql stable security definer;

-- Profiles: a person can read and update their own profile; admins can read all.
create policy "profiles_select_own_or_admin" on profiles
  for select using (auth.uid() = id or is_admin(auth.uid()));
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);

-- Addresses: only the owning customer or an admin.
create policy "addresses_owner_or_admin" on addresses
  for all using (auth.uid() = customer_id or is_admin(auth.uid()));

-- Bookings: the customer who booked, the assigned provider, or an admin.
create policy "bookings_visible_to_participants" on bookings
  for select using (
    auth.uid() = customer_id
    or is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid())
  );
create policy "bookings_insert_own" on bookings
  for insert with check (auth.uid() = customer_id);
create policy "bookings_update_participants" on bookings
  for update using (
    auth.uid() = customer_id
    or is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid())
  );

-- Messages: only participants in the booking, or an admin (for moderation).
create policy "messages_participants_or_admin" on messages
  for all using (
    is_admin(auth.uid())
    or exists (
      select 1 from bookings b
      left join provider_profiles pp on pp.id = b.provider_id
      where b.id = booking_id and (b.customer_id = auth.uid() or pp.user_id = auth.uid())
    )
  );

-- Payments, refunds, earnings, payouts, wallet: never exposed to unrelated users.
create policy "payments_owner_or_admin" on payments
  for select using (
    is_admin(auth.uid())
    or exists (select 1 from bookings b where b.id = booking_id and b.customer_id = auth.uid())
  );
create policy "wallet_owner_or_admin" on wallet_accounts
  for all using (auth.uid() = customer_id or is_admin(auth.uid()));
create policy "wallet_txn_owner_or_admin" on wallet_transactions
  for all using (auth.uid() = customer_id or is_admin(auth.uid()));
create policy "provider_earnings_owner_or_admin" on provider_earnings
  for select using (
    is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid())
  );
create policy "payouts_owner_or_admin" on payouts
  for select using (
    is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid())
  );

-- Provider credentials (ID documents, certificates): provider themself and admins only.
create policy "provider_credentials_owner_or_admin" on provider_credentials
  for all using (
    is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid())
  );

-- Notifications: only the recipient.
create policy "notifications_owner" on notifications
  for all using (auth.uid() = user_id);

-- Support tickets and disputes: the customer who raised it, or an admin.
create policy "support_tickets_owner_or_admin" on support_tickets
  for all using (auth.uid() = customer_id or is_admin(auth.uid()));
create policy "disputes_owner_or_admin" on disputes
  for all using (auth.uid() = raised_by or is_admin(auth.uid()));

-- Reviews: publicly readable overall scores, but private feedback restricted.
create policy "reviews_public_unless_private" on reviews
  for select using (
    not is_private or auth.uid() = customer_id or is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid())
  );
create policy "reviews_insert_own_booking" on reviews
  for insert with check (auth.uid() = customer_id);
