-- Robo Razeen — Supabase Postgres Schema
-- Run this once in Supabase SQL Editor (or via Supabase MCP / CLI)

create table if not exists public.students (
  id text primary key,
  name text not null,
  phone text not null unique,
  student_class text not null default 'দশম শ্রেণি',
  password text not null default 'math2026',
  plan_type text not null default 'monthly' check (plan_type in ('monthly', 'yearly')),
  plan_label text not null default 'মাসিক প্যাক (৳৩৫০ / ১ মাস)',
  status text not null default 'pending' check (status in ('pending', 'active', 'expired')),
  started_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_students_phone on public.students (phone);
create index if not exists idx_students_status on public.students (status);

create table if not exists public.student_progress (
  id bigint generated always as identity primary key,
  student_id text not null references public.students(id) on delete cascade,
  lesson_id text not null,
  completed boolean not null default false,
  watched_sec integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (student_id, lesson_id)
);

-- Enable Row Level Security (server-side API uses service_role key)
alter table public.students enable row level security;
alter table public.student_progress enable row level security;
