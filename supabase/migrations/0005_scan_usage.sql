-- Tracks daily scan attempts per user so /api/identify can enforce a
-- per-user cap (see DAILY_SCAN_LIMIT), protecting the shared PlantNet quota
-- from being exhausted by a single user.
--
-- Only the service role writes to this table (via the admin client) so a
-- user cannot reset or tamper with their own counter through the API; RLS
-- only grants regular users read access to their own row.

create table public.scan_usage (
  user_id uuid not null references public.profiles (id) on delete cascade,
  usage_date date not null,
  count integer not null default 0,
  primary key (user_id, usage_date)
);

alter table public.scan_usage enable row level security;

create policy "scan_usage_select_own"
  on public.scan_usage for select
  using (auth.uid() = user_id);
