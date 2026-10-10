# Plant-Identify

Een plantenherkenning-app: identificeer planten via de camera, houd je eigen
tuin bij en krijg advies bij plantproblemen.

## Structuur

```
.
├── apps/
│   └── web/                     # Next.js 14 app (App Router, TypeScript, Tailwind)
│       ├── src/app/
│       │   ├── (app)/           # Beveiligde pagina's, delen de bottom nav
│       │   │   ├── page.tsx           # Home (/)
│       │   │   ├── scan/              # /scan
│       │   │   ├── mijn-tuin/         # /mijn-tuin, /mijn-tuin/[id]
│       │   │   ├── diagnose/          # /diagnose
│       │   │   └── instellingen/      # /instellingen
│       │   ├── login/, registreren/   # Publieke auth-pagina's (geen bottom nav)
│       │   ├── privacy/, voorwaarden/ # Publieke juridische pagina's
│       │   ├── auth/callback/         # E-mailbevestiging (Supabase Auth redirect)
│       │   └── api/                   # Server routes (auth, identify, diagnose, plants, profile, account)
│       ├── src/components/      # Gedeelde client components (bottom nav, logo, uitlogknop)
│       ├── src/lib/             # Supabase clients, PlantNet client, diagnose-regels, helpers
│       ├── src/types/           # Gedeelde TypeScript-types (o.a. database.ts)
│       └── src/middleware.ts    # Sessie-refresh + route-bescherming
├── supabase/
│   └── migrations/          # SQL-migraties voor het Postgres-schema + RLS
├── pnpm-workspace.yaml
└── package.json             # Root scripts (delegeren naar apps/web)
```

Eén app, opgezet als pnpm workspace zodat er later probleemloos gedeelde
packages (bijv. een Capacitor-wrapper) naast `apps/web` bij kunnen komen.
De map `(app)` is een Next.js *route group*: beïnvloedt de URL's niet, maar
laat alle beveiligde pagina's een gedeelde layout (met bottom nav) delen
zonder dat die op de auth-/juridische pagina's verschijnt.

## Tech stack

- **Framework**: Next.js 14 (App Router), TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Postgres, Auth, Storage, Row Level Security)
- **Plantherkenning**: [PlantNet API](https://my.plantnet.org/)
- **Package manager**: pnpm
- **Deployment**: Vercel

## Pagina's

| Route | Beschrijving |
|---|---|
| `/login`, `/registreren` | Inloggen / account aanmaken via Supabase Auth (registreren vereist akkoord met privacyverklaring + voorwaarden) |
| `/privacy`, `/voorwaarden` | Privacyverklaring en gebruiksvoorwaarden (publiek, geen login nodig) |
| `/` | Home: welkom, aantal planten in je tuin, snelkoppelingen |
| `/scan` | Foto maken/kiezen → PlantNet-herkenning → resultaat + "Toevoegen aan Mijn Tuin" (max. 10 scans/dag per gebruiker) |
| `/mijn-tuin` | Grid van opgeslagen planten (zoeken/filteren) + tab "Fotogeschiedenis" (alle scans) |
| `/mijn-tuin/[id]` | Detail: foto, notities bewerken, toevoegen aan tuin, verwijderen |
| `/diagnose` | Foto (optioneel) + symptoomcategorie → regelgebaseerd advies, opgeslagen bij gebruiker (en evt. plant) |
| `/instellingen` | Naam bewerken, uitloggen, account verwijderen, links naar privacy/voorwaarden |

Navigatie gebeurt via een bottom nav (Home, Diagnose, Scan, Mijn Tuin, Meer)
die op alle pagina's hierboven zichtbaar is, behalve tijdens inloggen,
registreren en op de juridische pagina's.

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
2. Voer de SQL-migraties uit `supabase/migrations/` uit, **in volgorde**, via
   de SQL editor in het Supabase dashboard (of via de Supabase CLI:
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
   - `0004_restrict_handle_new_user_execute.sql` — sluit een door de Supabase
     security advisor gevonden lek: de profiel-aanmaak-trigger was rechtstreeks
     aanroepbaar via de REST-API.
   - `0005_scan_usage.sql` — tabel voor de dagelijkse scanlimiet per gebruiker
     (zie hieronder).
3. Haal de volgende waarden op via **Project Settings → API**:
   - Project URL
   - `anon` `public` key
   - `service_role` key (geheim houden — nooit clientside gebruiken)

## 3. PlantNet API-key aanvragen

1. Ga naar [my.plantnet.org](https://my.plantnet.org/) en maak een account.
2. Vraag via "Get an API key" een key aan voor de "identify"-API. Het gratis
   tier heeft een gedeelde limiet (op dit moment ~500 aanvragen/dag).
3. Bewaar de key; deze wordt alleen server-side gebruikt (in
   `apps/web/src/app/api/identify`) en nooit aan de browser blootgesteld.
4. De app beschermt deze gedeelde limiet met een ingebouwde cap van **10
   scans per gebruiker per dag** (`DAILY_SCAN_LIMIT` in
   `apps/web/src/app/api/identify/route.ts`), bijgehouden in de
   `scan_usage`-tabel.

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

Bij deployen op Vercel: zet deze vier variabelen in **Project Settings →
Environment Variables** (minimaal voor Production). Vercel neemt
env-wijzigingen alleen mee in *nieuwe* deployments — na een wijziging moet je
opnieuw deployen ("Redeploy") voordat ze actief worden.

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

## Juridisch — nog af te ronden

`/privacy` en `/voorwaarden` bevatten een volledige AVG-privacyverklaring en
gebruiksvoorwaarden, maar met een aantal `[…]`-placeholders (bedrijfs-/
persoonsnaam, KvK-nummer, contact-e-mailadres) die **jij** moet invullen
voordat de app publiekelijk live gaat. Vul deze in in:
- `apps/web/src/app/privacy/page.tsx`
- `apps/web/src/app/voorwaarden/page.tsx`

Laat de tekst daarna nog even nakijken door iemand met juridische kennis —
dit is door de AI opgesteld als een gedegen startpunt, geen juridisch advies.
Regel ook de verwerkersovereenkomsten met Supabase, Vercel en PlantNet via
hun eigen dashboards.

## Status

Dit project is stapsgewijs opgebouwd en **staat live**:

- [x] Stap 1 — Project setup: Next.js + Tailwind + Supabase client + SQL-migraties
- [x] Stap 2 — Auth-flow (login/registreren)
- [x] Stap 3 — Scan-pagina + PlantNet-integratie
- [x] Stap 4 — Mijn Tuin + Diagnose
- [x] Stap 5 — Styling-polish + bottom nav + Instellingen
- [x] Stap 6 — Gekoppeld aan een echt Supabase-project + gedeployed op Vercel,
      dagelijkse scanlimiet, branding, privacyverklaring + voorwaarden

Openstaand vóór een echte publieke lancering: de `[…]`-placeholders in de
juridische pagina's invullen (zie hierboven) en de verwerkersovereenkomsten
regelen.
