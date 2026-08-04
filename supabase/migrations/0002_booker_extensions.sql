-- Booker extensions migration. Run after 0001_init.sql.
-- Adds: configurable service zones, the student laundry system, the
-- competitive quote/bidding system, business team accounts, and
-- admin-configurable social links.

-- ---------------------------------------------------------------------
-- Service zones (admin-controlled communities within each parish)
-- ---------------------------------------------------------------------
create table service_zones (
  id uuid primary key default uuid_generate_v4(),
  parish parish not null,
  community text not null,
  status zone_status not null default 'coming_soon',
  unique (parish, community)
);

-- ---------------------------------------------------------------------
-- Student laundry
-- ---------------------------------------------------------------------
create table educational_institutions (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  parish parish not null,
  eligible boolean not null default true
);

create table student_profiles (
  user_id uuid primary key references profiles (id) on delete cascade,
  institution_id uuid references educational_institutions (id),
  residence text check (residence in ('on_campus', 'off_campus')),
  campus_pickup_point text,
  verified boolean not null default false
);

create table student_packages (
  id uuid primary key default uuid_generate_v4(),
  institution_id uuid references educational_institutions (id),
  name text not null, -- e.g. "Semester Laundry Package"
  price_jmd numeric(12, 2) not null,
  loads_included int not null,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true
);

-- ---------------------------------------------------------------------
-- Quote requests & competitive bidding
-- ("real-time competitive costing" — multiple Booker Pros price the
-- same job, the customer picks who to accept)
-- ---------------------------------------------------------------------
create table quote_requests (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references profiles (id) on delete cascade,
  category_slug text not null,
  service_id uuid references services (id),
  title text not null,
  description text,
  urgency text not null default 'flexible' check (urgency in ('flexible', 'this_week', 'urgent')),
  parish parish not null,
  community text,
  status quote_request_status not null default 'open',
  accepted_quote_id uuid,
  created_at timestamptz not null default now()
);

create table quotes (
  id uuid primary key default uuid_generate_v4(),
  request_id uuid not null references quote_requests (id) on delete cascade,
  provider_id uuid not null references provider_profiles (id),
  amount_jmd numeric(12, 2) not null,
  note text,
  eta_hours int,
  created_at timestamptz not null default now()
);

create table quote_items (
  id uuid primary key default uuid_generate_v4(),
  quote_id uuid not null references quotes (id) on delete cascade,
  description text not null,
  amount_jmd numeric(12, 2) not null
);

alter table quote_requests
  add constraint quote_requests_accepted_quote_fk
  foreign key (accepted_quote_id) references quotes (id);

-- ---------------------------------------------------------------------
-- Business accounts (renaming/extending the corporate_* tables from
-- 0001_init.sql to match Booker Business terminology, plus team members)
-- ---------------------------------------------------------------------
alter table corporate_accounts rename to business_accounts;
alter table corporate_locations rename to business_locations;

create table business_members (
  id uuid primary key default uuid_generate_v4(),
  business_account_id uuid not null references business_accounts (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  permission text not null default 'member' check (permission in ('owner', 'approver', 'member')),
  unique (business_account_id, user_id)
);

-- ---------------------------------------------------------------------
-- Social links (admin-configurable, hidden in the app until set)
-- ---------------------------------------------------------------------
create table social_links (
  platform text primary key check (platform in ('instagram', 'tiktok', 'facebook', 'youtube', 'linkedin', 'x')),
  url text
);

-- ---------------------------------------------------------------------
-- Row Level Security for the new tables
-- ---------------------------------------------------------------------
alter table student_profiles enable row level security;
alter table quote_requests enable row level security;
alter table quotes enable row level security;
alter table business_members enable row level security;

create policy "student_profiles_owner_or_admin" on student_profiles
  for all using (auth.uid() = user_id or is_admin(auth.uid()));

create policy "quote_requests_visible_to_participants" on quote_requests
  for select using (
    auth.uid() = customer_id
    or is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.user_id = auth.uid())
  );
create policy "quote_requests_insert_own" on quote_requests
  for insert with check (auth.uid() = customer_id);
create policy "quote_requests_update_own_or_admin" on quote_requests
  for update using (auth.uid() = customer_id or is_admin(auth.uid()));

create policy "quotes_visible_to_participants" on quotes
  for select using (
    is_admin(auth.uid())
    or exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid())
    or exists (select 1 from quote_requests qr where qr.id = request_id and qr.customer_id = auth.uid())
  );
create policy "quotes_insert_own_provider" on quotes
  for insert with check (exists (select 1 from provider_profiles pp where pp.id = provider_id and pp.user_id = auth.uid()));

create policy "business_members_visible_to_members_or_admin" on business_members
  for all using (
    is_admin(auth.uid())
    or auth.uid() = user_id
    or exists (select 1 from business_members m2 where m2.business_account_id = business_account_id and m2.user_id = auth.uid() and m2.permission = 'owner')
  );

-- Seed the launch zones (admin can add more communities via the dashboard)
insert into service_zones (parish, community, status) values
  ('May Pen', 'May Pen', 'available'), ('May Pen', 'Denbigh', 'available'), ('May Pen', 'Mineral Heights', 'available'),
  ('May Pen', 'Glenmuir', 'available'), ('May Pen', 'Palmers Cross', 'available'), ('May Pen', 'Four Paths', 'available'),
  ('May Pen', 'Hayes', 'available'),
  ('Mandeville', 'Mandeville', 'available'), ('Mandeville', 'Ingleside', 'available'), ('Mandeville', 'Knockpatrick', 'available'),
  ('Mandeville', 'Spur Tree', 'available'), ('Mandeville', 'Hatfield', 'available'), ('Mandeville', 'Greenvale', 'available'),
  ('Mandeville', 'Kingsland', 'available'), ('Mandeville', 'Williamsfield', 'available'),
  ('St. Catherine', 'Spanish Town', 'waitlist'), ('St. Catherine', 'Portmore', 'waitlist'), ('St. Catherine', 'Old Harbour', 'waitlist');

insert into educational_institutions (name, parish, eligible) values
  ('Northern Caribbean University', 'Mandeville', true),
  ('Bethlehem Moravian College', 'Mandeville', true),
  ('Knox Community College', 'Mandeville', true);
