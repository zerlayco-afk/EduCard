-- EduCard core schema. Applied once by scripts/migrate.mjs (or paste into the Supabase SQL editor).
create extension if not exists citext;
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- accounts
create table users (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  password_hash text not null,
  full_name text not null,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  referral_code text not null unique,
  referred_by uuid references users(id) on delete set null,
  signup_ip text,
  disabled_at timestamptz,
  created_at timestamptz not null default now()
);

create table sessions (
  id text primary key,                 -- sha256 of the cookie token; the token itself is never stored
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  user_agent text,
  created_at timestamptz not null default now()
);
create index sessions_user_idx on sessions(user_id);

create table rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  count int not null default 0
);

-- ---------------------------------------------------------------- partners
create table categories (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null default '',
  icon text not null default 'store',
  sort int not null default 0,
  active boolean not null default true
);

insert into categories (slug, name, description, icon, sort) values
  ('restaurants',   'Restaurants',   'From quick lunches to dinners out with friends.', 'utensils', 1),
  ('cafes',         'Cafés',         'Coffee, study sessions and sweet breaks.',         'coffee',   2),
  ('clothing',      'Clothing',      'Fashion, footwear and everyday essentials.',       'shirt',    3),
  ('gyms',          'Gyms',          'Fitness clubs, studios and sports centres.',       'dumbbell', 4),
  ('cinemas',       'Cinemas',       'New releases and movie nights for less.',          'clapperboard', 5),
  ('entertainment', 'Entertainment', 'Bowling, escape rooms, games and more.',           'sparkles', 6);

create table partners (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  category text not null references categories(slug) on update cascade,
  description text not null default '',
  discount_pct int not null check (discount_pct between 1 and 100),
  discount_terms text not null default '',
  address text not null default '',
  district text not null default '',
  city text not null default 'Baku',
  lat double precision,
  lng double precision,
  phone text,
  website text,
  instagram text,
  image_url text,
  logo_url text,
  is_demo boolean not null default false,  -- demonstration entries are labelled everywhere and never presented as signed partners
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index partners_category_idx on partners(category) where active;

create table favourites (
  user_id uuid not null references users(id) on delete cascade,
  partner_id uuid not null references partners(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, partner_id)
);

create table partner_applications (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text not null,
  phone text not null,
  email text,
  category text not null,
  address text not null,
  web_or_instagram text,
  proposed_discount int not null check (proposed_discount between 1 and 100),
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'rejected')),
  admin_note text,
  ip text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  handled boolean not null default false,
  ip text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- membership & payments
create table memberships (
  user_id uuid primary key references users(id) on delete cascade,
  card_number text not null unique,     -- printed on the digital card, e.g. EDU 4821 0937 5512
  status text not null default 'active' check (status in ('active', 'expired', 'revoked')),
  activated_at timestamptz not null default now(),
  expires_at timestamptz,               -- null = no expiry (MEMBERSHIP_VALID_DAYS empty)
  order_id uuid,
  updated_at timestamptz not null default now()
);

create table payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  provider text not null,
  amount_minor int not null check (amount_minor > 0),  -- qəpik; set on the server, never from the browser
  currency text not null default 'AZN',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded', 'expired')),
  provider_ref text,
  card_mask text,
  failure_reason text,
  test_mode boolean not null default false,
  paid_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payment_orders_user_idx on payment_orders(user_id, created_at desc);

-- Every provider notification, verified or not. One verified row per provider transaction (idempotency).
create table payment_events (
  id bigserial primary key,
  provider text not null,
  order_id uuid references payment_orders(id) on delete set null,
  event_key text,
  verified boolean not null,
  outcome text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create unique index payment_events_idem on payment_events(provider, event_key) where verified and event_key is not null;

-- ---------------------------------------------------------------- referrals
-- One row per referred customer. A reward is only created after that customer's payment is verified.
create table referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references users(id) on delete cascade,
  referred_id uuid not null unique references users(id) on delete cascade,
  status text not null default 'signed_up' check (status in ('signed_up', 'purchased', 'rewarded', 'rejected', 'reversed')),
  reject_reason text,
  order_id uuid references payment_orders(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (referrer_id <> referred_id)
);
create index referrals_referrer_idx on referrals(referrer_id, created_at desc);

-- Reward ledger. Balance = sum(amount_minor) of rows that are available. Payouts are negative rows.
create table reward_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  kind text not null check (kind in ('referral', 'payout', 'adjustment', 'reversal')),
  amount_minor int not null,
  status text not null default 'pending' check (status in ('pending', 'available', 'void')),
  available_at timestamptz,
  referral_id uuid references referrals(id) on delete set null,
  payout_id uuid,
  note text,
  created_at timestamptz not null default now()
);
create unique index reward_ledger_one_per_referral on reward_ledger(referral_id) where kind = 'referral';
create index reward_ledger_user_idx on reward_ledger(user_id);

-- Customers ask; an admin pays out manually (outside the app) and records it. Nothing is paid automatically.
create table payout_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  amount_minor int not null check (amount_minor > 0),
  method text not null check (method in ('membership_credit', 'withdrawal')),
  details text,
  status text not null default 'requested' check (status in ('requested', 'completed', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
