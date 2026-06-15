# Hoodini Stream Command Center

Een persoonlijk dashboard waarmee Hoodini (Nederlandse Kick-streamer,
geopolitiek/OSINT-content) alles rond zijn streams beheert. De agenda staat
centraal; daaromheen modules voor onderwerpen, clips, contacten, notities en
taken. Donker, premium, in de sfeer van een intelligence-/situatiekamer.

> Alle UI-tekst is in het Nederlands. Code en comments zijn in het Engels.

## Stack

- **React + TypeScript + Vite** met **Tailwind CSS**
- **Supabase** voor auth (e-mail/wachtwoord) én database (Postgres + Row Level
  Security, alles gescoped op `auth.uid()`)
- **TanStack Query** voor data-fetching, **Zustand** voor lichte client-state
- Deploybaar op **Vercel**

## Schermen

| Scherm | Route | Inhoud |
| --- | --- | --- |
| Overzicht | `/` | "Vandaag"-widget, eerstvolgende stream, openstaande taken, vastgepinde notities, clips nog te posten |
| Agenda | `/agenda` | Maand-, week- en lijstweergave; klik op een stream voor het detailpaneel |
| Onderwerpen | `/onderwerpen` | Backlog van topics met prioriteit, bronlinks, status; in één klik inplannen |
| Clips | `/clips` | Kanban-bord: te knippen → bewerken → gepland → gepost |
| Contacten | `/contacten` | Co-hosts, gasten, analisten met bereikbaarheid en historie |
| Notities | `/notities` | Losse notities met pin en zoek |
| Taken | `/taken` | To-do met deadline en prioriteit |
| Instellingen | `/instellingen` | Format-sjablonen en account |

## Demo-modus (zonder Supabase)

Wil je de app alleen even bekijken en testen? Zonder ingestelde Supabase-env
draait alles automatisch in **demo-modus**: het inlogscherm wordt overgeslagen
en de app vult zich met realistische voorbeelddata. Je kunt overal doorheen
klikken en streams, clips, taken en notities aanmaken en bewerken — wijzigingen
blijven in het browservenster en worden niet naar een server gestuurd. Een chip
in de balk laat zien dat je in demo-modus zit.

```bash
npm install
npm run dev   # geen .env nodig
```

Op Vercel werkt dit ook: importeer de repo en deploy **zonder**
environment-variabelen, dan krijg je meteen een klikbare demo. Zodra je later de
twee Supabase-variabelen toevoegt, schakelt de app over op echte opslag met
login.

## Lokaal draaien (met echte opslag)

### 1. Supabase-project opzetten

1. Maak een project op [supabase.com](https://supabase.com).
2. Open de **SQL Editor** en voer de migratie uit:
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
   Die maakt alle tabellen aan én zet Row Level Security met policies die elke
   rij beperken tot `user_id = auth.uid()`.
3. Onder **Authentication → Providers** staat e-mail standaard aan. Wil je
   zonder e-mailbevestiging kunnen inloggen, zet dan "Confirm email" uit
   (handig tijdens het bouwen).

### 2. Omgevingsvariabelen

Kopieer `.env.example` naar `.env` en vul je projectgegevens in
(Supabase → Project Settings → API):

```bash
cp .env.example .env
```

```
VITE_SUPABASE_URL=https://jouw-project.supabase.co
VITE_SUPABASE_ANON_KEY=jouw-anon-public-key
```

Ontbreken deze waarden, dan toont de app een duidelijk uitlegscherm in plaats
van een wit scherm.

### 3. Installeren en starten

```bash
npm install
npm run dev
```

De app draait op `http://localhost:5173`. Maak een account aan op het
inlogscherm en je bent binnen.

## Scripts

| Commando | Doel |
| --- | --- |
| `npm run dev` | Dev-server met hot reload |
| `npm run build` | Type-check (`tsc -b`) + productiebuild |
| `npm run preview` | Productiebuild lokaal serveren |
| `npm run typecheck` | Alleen type-check |

## Deploy op Vercel

1. Importeer de repo in Vercel. Framework preset: **Vite** (build:
   `npm run build`, output: `dist`).
2. Zet onder **Settings → Environment Variables** dezelfde twee variabelen
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
3. Deploy. `vercel.json` regelt de SPA-rewrites zodat client-side routes blijven
   werken bij refresh.

## Datamodel

Alle tabellen hebben `user_id`, `created_at` en (waar relevant) `updated_at`.
RLS staat aan op elke tabel met identieke owner-policies.

- **streams** — `title`, `angle`, `date`, `start_time`, `duration_min`,
  `status`, `platform`, `format_id`, `briefing`, `notes`, `prep` (jsonb),
  `recap` (jsonb)
- **contacts** — `name`, `handle`, `platform`, `contact_info`, `role`,
  `availability_notes`, `history`
- **stream_contacts** — koppeltabel stream ↔ contact ("met wie")
- **topics** — `title`, `angle`, `priority`, `source_links`, `status`, `notes`
- **clips** — `title`, `source_stream_id`, `status`, `platforms`,
  `scheduled_at`, `link`
- **tasks** — `title`, `done`, `due_date`, `priority`
- **notes** — `title`, `body`, `pinned`, `updated_at`
- **format_templates** — `name`, `default_checklist`, `briefing_outline`

## Designtokens

De look (near-black slate, hairline-borders, subtiele grid, signal-amber
`#E0A338`, live-rood) zit in `tailwind.config.js` en `src/index.css`.
Typografie: Instrument Serif (titels), DM Sans (UI), JetBrains Mono (data en
tijdstempels). `prefers-reduced-motion` wordt gerespecteerd en
keyboard-focus is overal zichtbaar.
