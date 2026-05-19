-- =============================================
-- Attendance Tracker - Supabase Schema
-- Run this in your Supabase SQL Editor
-- =============================================

-- People table
create table if not exists people (
  id bigint primary key generated always as identity,
  name text not null,
  created_at timestamptz default now()
);

-- Columns table
create table if not exists columns (
  id text primary key,
  label text not null,
  type text not null check (type in ('attendance', 'text')),
  fixed boolean default false,
  position int default 0,
  created_at timestamptz default now()
);

-- Records table (one row per person+column+date)
create table if not exists records (
  id bigint primary key generated always as identity,
  person_id bigint references people(id) on delete cascade,
  col_id text references columns(id) on delete cascade,
  date date not null,
  value text not null default '—',
  updated_at timestamptz default now(),
  unique(person_id, col_id, date)
);

-- App settings table (stores hashed password etc)
create table if not exists app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

-- =============================================
-- Enable Row Level Security (open for team use)
-- =============================================
alter table people enable row level security;
alter table columns enable row level security;
alter table records enable row level security;
alter table app_settings enable row level security;

-- Public access policies
create policy "Public read people"   on people for select using (true);
create policy "Public insert people" on people for insert with check (true);
create policy "Public update people" on people for update using (true);
create policy "Public delete people" on people for delete using (true);

create policy "Public read columns"   on columns for select using (true);
create policy "Public insert columns" on columns for insert with check (true);
create policy "Public update columns" on columns for update using (true);
create policy "Public delete columns" on columns for delete using (true);

create policy "Public read records"   on records for select using (true);
create policy "Public insert records" on records for insert with check (true);
create policy "Public update records" on records for update using (true);
create policy "Public delete records" on records for delete using (true);

create policy "Public read settings"   on app_settings for select using (true);
create policy "Public insert settings" on app_settings for insert with check (true);
create policy "Public update settings" on app_settings for update using (true);

-- =============================================
-- Insert default password: "admin123"
-- SHA-256 hash of "admin123"
-- Change this by updating the value below
-- To generate a new hash: https://emn178.github.io/online-tools/sha256.html
-- =============================================
insert into app_settings (key, value)
values ('password_hash', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9')
on conflict (key) do nothing;
