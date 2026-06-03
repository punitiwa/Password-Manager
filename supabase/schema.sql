-- ============================================================
-- Password Vault — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Settings table (master password hash + PBKDF2 salt)
create table if not exists public.settings (
  id          uuid        default gen_random_uuid() primary key,
  key         text        unique not null,
  value       text        not null,
  created_at  timestamptz default now()
);

-- Passwords table (all passwords are AES-GCM encrypted client-side)
create table if not exists public.passwords (
  id                  uuid        default gen_random_uuid() primary key,
  title               text        not null,
  username            text,
  encrypted_password  text        not null,
  url                 text,
  category            text        not null default 'other',
  notes               text,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- Disable RLS (personal single-user tool; passwords are encrypted client-side)
alter table public.settings  disable row level security;
alter table public.passwords disable row level security;

-- Grant full access to anon and authenticated roles
grant all on public.settings  to anon, authenticated;
grant all on public.passwords to anon, authenticated;
