-- Plantenscanner: initial schema (profiles, plants, diagnoses) + RLS.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- profiles.id is populated by the handle_new_user trigger below, so no
-- insert/delete policy is needed for regular users: rows are created when
-- auth.users gains a row, and removed via the on-delete-cascade FK when
-- auth.users loses one.

-- Automatically create a profile row whenever a new auth user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- plants
-- ---------------------------------------------------------------------------

create table public.plants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  common_name text not null,
  scientific_name text not null,
  image_url text not null,
  confidence numeric not null check (confidence >= 0 and confidence <= 1),
  location text,
  notes text,
  created_at timestamptz not null default now()
);

create index plants_user_id_idx on public.plants (user_id);
create index plants_created_at_idx on public.plants (created_at desc);

alter table public.plants enable row level security;

create policy "plants_select_own"
  on public.plants for select
  using (auth.uid() = user_id);

create policy "plants_insert_own"
  on public.plants for insert
  with check (auth.uid() = user_id);

create policy "plants_update_own"
  on public.plants for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "plants_delete_own"
  on public.plants for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- diagnoses
-- ---------------------------------------------------------------------------

create table public.diagnoses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plant_id uuid references public.plants (id) on delete set null,
  symptom_description text not null,
  image_url text,
  advice text not null,
  created_at timestamptz not null default now()
);

create index diagnoses_user_id_idx on public.diagnoses (user_id);
create index diagnoses_plant_id_idx on public.diagnoses (plant_id);
create index diagnoses_created_at_idx on public.diagnoses (created_at desc);

alter table public.diagnoses enable row level security;

create policy "diagnoses_select_own"
  on public.diagnoses for select
  using (auth.uid() = user_id);

create policy "diagnoses_insert_own"
  on public.diagnoses for insert
  with check (auth.uid() = user_id);

create policy "diagnoses_update_own"
  on public.diagnoses for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "diagnoses_delete_own"
  on public.diagnoses for delete
  using (auth.uid() = user_id);
