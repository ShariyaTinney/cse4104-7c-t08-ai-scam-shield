-- Tables used by the running application (Supabase PostgreSQL)
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  role text not null default 'User',
  created_at timestamptz default now()
);
alter table users enable row level security;

-- Also created automatically by backend/featureApi.js
create table if not exists app_scans (
  id serial primary key, user_id text not null, data jsonb not null
);
create table if not exists app_reports (
  id serial primary key, user_id text not null, type text not null, text text not null,
  reviewed boolean not null default false, created_at timestamptz not null default now()
);
alter table app_scans enable row level security;
alter table app_reports enable row level security;
