-- Distinguishes a garden entry from raw scan history on the `plants` table.
--
-- Every successful /api/identify scan is written to `plants` immediately
-- (with saved = false) so the "Fotogeschiedenis" tab on Mijn Tuin can show
-- a chronological log of *all* scans, including ones the user never added
-- to their garden. Clicking "Toevoegen aan Mijn Tuin" flips saved to true;
-- the "Mijn Tuin" grid only lists rows where saved = true.

alter table public.plants
  add column saved boolean not null default false;

create index plants_user_saved_idx on public.plants (user_id, saved);
