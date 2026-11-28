-- Petualangan Cerdas – skema database. Jalankan di Supabase > SQL Editor (urutan: 01, 02, 03).
create extension if not exists pgcrypto;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now());

create table public.kingdoms (
  id text primary key check (id ~ '^[a-z0-9_-]{2,30}$'),
  name text not null check (char_length(name) between 1 and 30),
  emoji text not null default '🌟' check (char_length(emoji) <= 8),
  color text not null default '#b794f4' check (color ~ '^#[0-9a-fA-F]{6}$'),
  is_builtin boolean not null default false,
  published boolean not null default true,
  sort int not null default 100);

create table public.levels (
  id uuid primary key default gen_random_uuid(),
  kingdom_id text not null references public.kingdoms(id) on delete cascade,
  number int not null check (number between 1 and 20),
  title text check (char_length(title) <= 60),
  published boolean not null default true,
  unique (kingdom_id, number));

create table public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  kingdom_id text not null references public.kingdoms(id) on delete cascade,
  level_id uuid not null references public.levels(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  published boolean not null default false,       -- status publikasi
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 300),
  explanation text check (char_length(explanation) <= 300),   -- penjelasan jawaban
  image_url text check (char_length(image_url) <= 500),
  difficulty smallint not null default 1 check (difficulty between 1 and 3),
  position int not null default 0);

create table public.answer_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 60),
  is_correct boolean not null default false,                  -- kunci jawaban
  position int not null default 0);
create unique index one_correct_per_question on public.answer_options (question_id) where is_correct;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now());

create index on public.materials (kingdom_id, level_id);
create index on public.questions (material_id);
create index on public.answer_options (question_id);

-- Data awal: 3 kerajaan bawaan + level 1–5 (soal bawaan tetap ada di kode game)
insert into public.kingdoms (id, name, emoji, color, is_builtin, sort) values
 ('kata','Kerajaan Kata','📚','#ff8fab',true,1),
 ('angka','Kerajaan Angka','🔢','#4cc27f',true,2),
 ('tahu','Kerajaan Pengetahuan','🌍','#5aa9f5',true,3);
insert into public.levels (kingdom_id, number)
 select k.id, n from public.kingdoms k cross join generate_series(1,5) n where k.is_builtin;
