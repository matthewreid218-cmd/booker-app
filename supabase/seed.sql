-- Seed data for Booker. Run after 0001_init.sql and 0002_booker_extensions.sql.
-- This mirrors src/lib/data/categories.ts, services.ts and trades.ts so the
-- app behaves identically whether reading from the demo adapter or from a
-- live Supabase project.

insert into service_categories (slug, name, tagline, status, sort_order) values
  ('laundry', 'Booker Laundry', 'Wash, dry and fold, picked up and delivered.', 'available', 1),
  ('home', 'Booker Home', 'Electricians, plumbers, handyman work and repairs.', 'pilot', 2),
  ('yard', 'Booker Yard', 'Gardening, lawn care and yard cleanup.', 'coming_soon', 3),
  ('clean', 'Booker Clean', 'House cleaning, deep cleaning and move in or out.', 'coming_soon', 4),
  ('move', 'Booker Move', 'Movers, deliveries and furniture collection.', 'coming_soon', 5),
  ('care', 'Booker Care', 'Babysitting, elder support, tutors and drivers.', 'waitlist', 6),
  ('business', 'Booker Business', 'Recurring commercial service contracts for businesses.', 'available', 7);
-- Booker Business status is stored as 'available' here because the
-- category_status enum has no enquiries_open value yet — add one with
-- `alter type category_status add value 'enquiries_open';` if you want an
-- exact match to the app's UI label, then update this row.

with laundry as (select id from service_categories where slug = 'laundry')
insert into services (category_id, slug, name, description, pricing_model, base_price_jmd, minimum_charge_jmd, estimated_duration_minutes, instant_booking, requires_quote)
select laundry.id, v.slug, v.name, v.description, v.pricing_model::pricing_model, v.base_price_jmd, v.minimum_charge_jmd, v.duration, v.instant, v.quote
from laundry, (values
  ('standard-load', 'Standard Laundry', 'Wash, dry and fold, with pickup and delivery. Standard 24 hour turnaround.', 'fixed', 5500, 5500, 1440, true, false),
  ('wash-only', 'Wash Only', 'Washing without drying. Choose return or collection method.', 'fixed', 3000, 3000, 480, true, false),
  ('wash-and-dry', 'Wash and Dry', 'Washing and drying. Folding optional.', 'fixed', 4200, 4200, 720, true, false),
  ('full-care', 'Full Care', 'Wash, dry and fold, with pickup and delivery included.', 'fixed', 5800, 5800, 1440, true, false),
  ('two-load-bundle', 'Two Load Bundle', 'Two regular loads. Wash, dry and fold.', 'fixed', 10500, 10500, 1440, true, false),
  ('bulky-items', 'Bulky Items', 'Comforters, blankets, curtains, bedding and other large items.', 'quote', 3500, 3500, 1440, false, true),
  ('baby-and-sensitive-care', 'Baby & Sensitive Care', 'Fragrance free, dye free and hypoallergenic options, priced by step.', 'per_unit', null, null, 1440, true, false)
) as v(slug, name, description, pricing_model, base_price_jmd, minimum_charge_jmd, duration, instant, quote);

with home as (select id from service_categories where slug = 'home')
insert into services (category_id, slug, name, description, pricing_model, base_price_jmd, minimum_charge_jmd, estimated_duration_minutes, instant_booking, requires_quote)
select home.id, v.slug, v.name, v.description, v.pricing_model::pricing_model, v.base_price_jmd, v.minimum_charge_jmd, v.duration, v.instant, v.quote
from home, (values
  ('electrical-wiring', 'Wire Running & Circuit Work', 'New circuit runs, outlet and switch installs, panel troubleshooting. Licensed electrician required.', 'hourly', 4500, 4500, 120, false, true),
  ('ac-installation', 'AC Installation & Servicing', 'Split-unit installation, gas recharge, and routine servicing.', 'quote', 12000, 12000, 180, false, true),
  ('plumbing-repair', 'Plumbing Repair', 'Leak repair, fixture install, drain clearing.', 'hourly', 4000, 4000, 90, false, true),
  ('handyman', 'General Handyman', 'Furniture assembly, mounting, small repairs and other odd jobs.', 'hourly', 3000, 3000, 60, false, true)
) as v(slug, name, description, pricing_model, base_price_jmd, minimum_charge_jmd, duration, instant, quote);

-- Pressing add-ons on Standard Laundry
with pressing as (select id from services where slug = 'standard-load' limit 1)
insert into service_addons (service_id, name, price_jmd, unit)
select pressing.id, v.name, v.price, v.unit from pressing, (values
  ('Additional load', 5500, 'per load'),
  ('Shirt pressing', 400, 'per shirt'),
  ('Pants or suit piece pressing', 500, 'per item'),
  ('Uniform pressing', 450, 'per item'),
  ('Lab coat pressing', 500, 'per item')
) as v(name, price, unit);

-- Baby & Sensitive Care itemized steps
with baby as (select id from services where slug = 'baby-and-sensitive-care' limit 1)
insert into service_addons (service_id, name, price_jmd, unit)
select baby.id, v.name, v.price, v.unit from baby, (values
  ('Washing', 2200, 'fragrance-free, dye-free wash'),
  ('Drying', 1800, 'low-heat, allergen-conscious dry'),
  ('Ironing', 1500, 'gentle press'),
  ('Special handling', 1000, 'separated wash & sanitized packaging')
) as v(name, price, unit);

-- Home services call-out / surcharge add-ons
with elec as (select id from services where slug = 'electrical-wiring' limit 1)
insert into service_addons (service_id, name, price_jmd, unit)
select elec.id, 'Call-out fee', 1500, 'flat' from elec;

with plumb as (select id from services where slug = 'plumbing-repair' limit 1)
insert into service_addons (service_id, name, price_jmd, unit)
select plumb.id, v.name, v.price, v.unit from plumb, (values
  ('Call-out fee', 1500, 'flat'),
  ('Emergency / active leak surcharge', 2000, 'flat')
) as v(name, price, unit);

insert into app_settings (key, value) values
  ('gct_rate', '0.15'),
  ('processing_fee_rate', '0.025'),
  ('express_surcharge_rate', '0.30'),
  ('booker_whatsapp_number', '"18763396481"'),
  ('booker_email', '"bookerplatformjamaica@gmail.com"');

insert into social_links (platform, url) values
  ('instagram', null), ('tiktok', null), ('facebook', null),
  ('youtube', null), ('linkedin', null), ('x', null);
