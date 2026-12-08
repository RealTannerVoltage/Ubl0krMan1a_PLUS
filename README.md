# Unbl0krM@n14!Plus

The ultim@te place to find Ubl0krs, G@m3$, and more — and the official successor to
Unbl0krM@n14!Classic. 100% free: no subscriptions, no premium plans, no paywalls.

> ⚠ Don't get scammed by people asking for payment to access Ublokrmania!

## Technology stack

| Layer      | Technology                                        |
| ---------- | ------------------------------------------------- |
| Frontend   | Svelte 5 (runes) + TypeScript + Vite              |
| Backend    | Hono on Cloudflare Workers (TypeScript)           |
| Database   | Cloudflare D1 (serverless SQLite)                 |
| Tooling    | Wrangler 4, npm, Vitest, better-sqlite3 (tests)   |
| Styling    | Modern responsive CSS, dark "Cyber Red X" + Material Design 3-inspired system |

> **Database note:** the original request said "D2". There is no Cloudflare database product
> called D2 — Cloudflare's serverless SQL database is **D1**. Per the project owner, D1 is the
> intended database. All database access goes through repository classes
> (`server/services/*-repository.ts`), so the driver is swappable without touching routes or UI.

## Project structure

```
├── src/                      # Svelte 5 frontend
│   ├── lib/
│   │   ├── components/       # Header, Footer, AppLink, EmptyState, ...
│   │   ├── pages/            # One page per section (Pr0x13$, G@m3$, Roms, ...)
│   │   ├── api.ts            # Backend API client
│   │   ├── router.svelte.ts  # History-API router built on Svelte 5 runes
│   │   └── types.ts          # Shared frontend types
│   ├── app.css               # Design system (colors, cards, buttons, states)
│   └── main.ts
├── server/                   # Hono Worker
│   ├── index.ts              # Entry point: /api/* -> Hono, everything else -> static assets
│   ├── routes/               # /api/health, /api/proxies, /api/games, /api/requests
│   └── services/             # D1 repositories (data-access layer)
├── db/migrations/            # D1 migrations (schema + Classic seed data)
├── scripts/
│   ├── import-proxy-links.mjs  # Local Markdown proxy-link importer (maintainer tool)
│   └── lib/                  # Pure helpers (Markdown parsing, URL validation, dedupe)
├── tests/                    # Vitest suite (API, migrations, parser, importer helpers)
├── wrangler.toml             # Worker + assets + D1 configuration
└── vite.config.ts
```

## Getting started

```bash
npm install
npm run build:client     # build the Svelte frontend into dist/client
npm run db:migrate:local # create + seed the local D1 database
npm run dev              # build + run the Worker with local D1 on http://127.0.0.1:8787
```

For frontend-only work with hot reload (API proxied to the Worker):

```bash
npx wrangler dev          # terminal 1
npm run dev:client        # terminal 2 (Vite dev server)
```

## Scripts

| Command                    | What it does                                        |
| -------------------------- | --------------------------------------------------- |
| `npm run dev`              | Build client + run the full site locally            |
| `npm run dev:client`       | Vite dev server only (proxies `/api` to :8787)      |
| `npm run build`            | Build frontend + typecheck                          |
| `npm run check`            | TypeScript check                                    |
| `npm run test`             | Run the Vitest suite                                |
| `npm run db:migrate:local` | Apply D1 migrations to the local database           |
| `npm run db:migrate:remote`| Apply D1 migrations to the remote database          |
| `npm run import:proxy-links` | Run the local Markdown proxy-link importer        |
| `npm run deploy`           | Build + deploy to Cloudflare Workers                |

## Database configuration

1. Log in to Cloudflare: `npx wrangler login`
2. Create the database: `npx wrangler d1 create ubl0krmania`
3. Put the printed `database_id` into `wrangler.toml` (replace the placeholder UUID).
4. Apply migrations:
   - local: `npm run db:migrate:local`
   - remote: `npm run db:migrate:remote`

Schema (see `db/migrations/`):

- `proxies` — id, unique slug, exact display name, acknowledged team, Classic-era server count,
  "NEW" flag, created timestamp.
- `proxy_servers` — id, FK to proxy, URL; **uniqueness of (proxy, url)** is enforced in SQL.
- `games` — Classic game titles; rows without a `url` are shown as "not configured".
- `requests` — submissions from the Requests page (kind, message, optional contact).

No credentials or secrets are used anywhere: the D1 binding is injected by the Workers runtime.
There are no environment variables to configure.

## Local Markdown proxy importer (maintainer tool)

This is a **local** tool for the project maintainer. It is not exposed on the website, and there
is no public write API.

```bash
npm run db:migrate:local          # once, so the tables exist
node scripts/import-proxy-links.mjs
```

Workflow:

1. Lists every proxy from the local D1 database.
2. Pick a proxy by number or name (typing `CANCEL` aborts with no changes).
3. Paste Markdown links, e.g.:

   ```
   [Example Server](https://example.com)
   [Another Server](https://example.org)
   END
   ```

4. Only the **URLs** are extracted and validated (HTTP/HTTPS only). Display text is never stored —
   `[Example Server](https://example.com)` becomes a record containing only the URL.
5. Duplicate URLs (already in the DB or repeated in the paste) are skipped. Existing records are
   never modified or overwritten.
6. You confirm with `YES` before anything is written, then a summary reports links added,
   duplicates skipped, and invalid links rejected.

## API

| Endpoint                | Description                              |
| ----------------------- | ---------------------------------------- |
| `GET /api/health`       | Liveness check                           |
| `GET /api/proxies`      | All proxies with server counts           |
| `GET /api/proxies/:slug`| One proxy with its server URLs           |
| `GET /api/games`        | Game catalog                             |
| `POST /api/requests`    | Submit a request (validated, honeypot + duplicate throttling) |

There is deliberately **no** public endpoint that can modify proxy data.

## Deployment

```bash
npm run deploy
```

This builds the frontend and deploys the Worker + static assets + D1 binding with Wrangler.
Run `npm run db:migrate:remote` before the first deploy so the remote database has tables.

## Testing

```bash
npm run test
```

The suite covers: migrations on a real SQLite engine, all API routes (success, 400, 404, 429),
request persistence, honeypot behavior, Markdown link extraction (labels discarded, multiple
links per line, scheme validation), importer dedupe/insert-building, and cancellation inputs.

## Contributing

1. Open an issue or use the in-site Requests page for ideas.
2. Keep the original section names and spelling (Pr0x13$, G@m3$, H4x, ...).
3. Never invent proxy servers, game links, ROM downloads, team members, or allies.
4. Run `npm run check && npm run test` before opening a PR.
5. Follow the Style Guide page — it is the source of truth for the design system.

(c) 2026 Unbl0krM@n14!Plus
