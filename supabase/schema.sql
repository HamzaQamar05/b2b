-- Taplr MVP Supabase schema
-- Run this in Supabase SQL Editor.

create extension if not exists pgcrypto;

do $$ begin
  create type queue_status as enum ('waiting','ready','seated','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type booking_status as enum ('pending','confirmed','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type review_type as enum ('google','private');
exception when duplicate_object then null; end $$;

do $$ begin
  create type feedback_tag as enum ('positive','concern');
exception when duplicate_object then null; end $$;

do $$ begin
  create type resource_status as enum ('available','occupied','reserved');
exception when duplicate_object then null; end $$;

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  address text,
  rating numeric default 4.8,
  promo_title text default 'Happy Hour — 4pm to 7pm',
  promo_subtitle text default '20% off all services today. No code needed.',
  created_at timestamptz default now()
);

create table if not exists queue_entries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  customer_name text not null,
  phone text not null,
  party_size int default 1,
  notes text,
  status queue_status default 'waiting',
  created_at timestamptz default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  customer_name text not null,
  phone text not null,
  service_name text not null,
  booking_time timestamptz not null,
  status booking_status default 'pending',
  created_at timestamptz default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  customer_name text,
  rating int not null check (rating between 1 and 5),
  review_type review_type default 'google',
  message text,
  created_at timestamptz default now()
);

create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  tag feedback_tag default 'positive',
  message text not null,
  created_at timestamptz default now()
);

create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  label text not null,
  kind text default 'table',
  status resource_status default 'available',
  updated_at timestamptz default now()
);

create table if not exists scan_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  created_at timestamptz default now()
);

alter table businesses enable row level security;
alter table queue_entries enable row level security;
alter table bookings enable row level security;
alter table reviews enable row level security;
alter table feedback enable row level security;
alter table resources enable row level security;
alter table scan_events enable row level security;

-- Demo policies: public read for demo pages. Writes go through Next.js server routes using service role.
do $$ begin
  create policy "public read businesses" on businesses for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read queue_entries" on queue_entries for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read bookings" on bookings for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read reviews" on reviews for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read feedback" on feedback for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read resources" on resources for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public read scan_events" on scan_events for select using (true);
exception when duplicate_object then null; end $$;

-- Realtime publications
alter publication supabase_realtime add table queue_entries;
alter publication supabase_realtime add table bookings;
alter publication supabase_realtime add table reviews;
alter publication supabase_realtime add table feedback;
alter publication supabase_realtime add table resources;
alter publication supabase_realtime add table scan_events;
