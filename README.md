# Plantenscanner

Een plantenherkenning-app: identificeer planten via de camera, houd je eigen
tuin bij en krijg advies bij plantproblemen.

## Structuur

```
.
├── apps/
│   └── web/                 # Next.js 14 app (App Router, TypeScript, Tailwind)
│       ├── src/app/         # Routes en API-routes
│       ├── src/lib/         # Supabase clients, helpers
│       └── src/types/       # Gedeelde TypeScript-types (o.a. database.ts)
├── supabase/
│   └── migrations/          # SQL-migraties voor het Postgres-schema + RLS
├── pnpm-workspace.yaml
└── package.json             # Root scripts (delegeren naar apps/web)
```

Eén app, opgezet als pnpm workspace zodat er later probleemloos gedeelde
packages (bijv. een Capacitor-wrapper) naast `apps/web` bij kunnen komen.

## Tech stack

- **Framework**: Next.js 14 (App Router), TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Postgres, Auth, Storage, Row Level Security)
- **Plantherkenning**: [PlantNet API](https://my.plantnet.org/)
- **Package manager**: pnpm

## Vereisten

- Node.js 20+
- pnpm 10+ (`corepack enable` volstaat meestal)
- Een Supabase-project ([supabase.com](https://supabase.com))
- Een PlantNet API-key

## 1. Dependencies installeren

```bash
pnpm install
```

## 2. Supabase-project opzetten

1. Maak een project aan op [supabase.com](https://supabase.com).
2. Voer de SQL-migraties uit `supabase/migrations/` uit, in volgorde, via de
   SQL editor in het Supabase dashboard (of via de Supabase CLI:
   `supabase db push`):
   - `0001_init.sql` — tabellen `profiles`, `plants`, `diagnoses` + Row Level
     Security policies + trigger die automatisch een profiel aanmaakt bij
     registratie.
   - `0002_storage.sql` — private storage bucket `plant-photos` (met RLS,
     elke gebruiker heeft alleen toegang tot bestanden onder zijn eigen
     `<user_id>/...`-map) voor scan- en diagnosefoto's.
   - `0003_plants_saved_flag.sql` — kolom `plants.saved`: elke scan wordt
     direct opgeslagen (voor "Fotogeschiedenis"), `saved = true` betekent
     dat de plant ook echt in "Mijn Tuin" staat.
3. Haal de volgende waarden op via **Project Settings → API**:
   - Project URL
   - `anon` `public` key
   - `service_role` key (geheim houden — nooit clientside gebruiken)

## 3. PlantNet API-key aanvragen

1. Ga naar [my.plantnet.org](https://my.plantnet.org/) en maak een account.
2. Vraag via "Get an API key" een key aan voor de "identify"-API.
3. Bewaar de key; deze wordt alleen server-side gebruikt (in
   `apps/web/src/app/api/identify`) en nooit aan de browser blootgesteld.

## 4. Environment variables

Kopieer het voorbeeldbestand en vul de waarden in:

```bash
cp apps/web/.env.example apps/web/.env.local
```

| Variabele | Omschrijving |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `PLANTNET_API_KEY` | PlantNet API-key (server-only) |

## 5. Lokaal draaien

```bash
pnpm dev
```

De app draait op [http://localhost:3000](http://localhost:3000).

Overige scripts (vanaf de repo-root, delegeren naar `apps/web`):

```bash
pnpm build       # productie-build
pnpm start       # productie-server (na build)
pnpm lint        # ESLint
pnpm typecheck   # tsc --noEmit
```

## Status

Dit project wordt stapsgewijs opgebouwd. Voortgang:

- [x] Stap 1 — Project setup: Next.js + Tailwind + Supabase client + SQL-migraties
- [x] Stap 2 — Auth-flow (login/registreren)
- [x] Stap 3 — Scan-pagina + PlantNet-integratie
- [x] Stap 4 — Mijn Tuin + Diagnose
- [ ] Stap 5 — Styling-polish + Instellingen
