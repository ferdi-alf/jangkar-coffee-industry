---
name: hosting-capabilities
type: reference
scope: global
version: 0.1.1
status: draft
description: What each hosting class can run (PHP and Node versions, SSH, cron, long-running processes, Docker, Redis, WebSocket, mail) and where the database can live (same server or managed Postgres such as Supabase or Neon), the kickoff questions that settle both, and how each starter adapts.
depends_on: [external-resources, dependency-currency]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "A system design lists the answered server capabilities and database location, and every cache, queue, realtime, and deploy choice in it is possible on that server according to the tables here"
---

# Hosting capabilities

> Version-sensitive. Plans and limits of hosting providers change often. Check the provider's current documentation and plan page before relying on a limit named here (`rules/global/dependency-currency.md`).

The production server decides what the system may use. A design that needs Redis, a queue worker, or Docker fails on a host that cannot run them, so the AI settles the server's capabilities and the database location at kickoff (class B, `skills/project-kickoff/references/class-b-questions.md`, questions 7 and 7b) before any design depends on them.

## Hosting classes

| Capability | Shared hosting (PHP, cPanel or hPanel) | Shared hosting with Node.js apps | VPS or dedicated (Docker possible) | PaaS / managed containers (Railway, Render, Fly.io, and others) | Serverless web (Vercel, Netlify, Cloudflare) |
| --- | --- | --- | --- | --- | --- |
| PHP version choice | Yes, from the panel | Yes | Yes, any | Through the image | No PHP (some offer it, rarely for Laravel) |
| Node.js app (Express API, `next start`) | No | Yes, one or a few apps, process managed by the panel | Yes | Yes | Next.js yes; Express only as functions |
| Go binary | No | No | Yes | Yes | No |
| SSH and Composer | Often, sometimes limited | Often | Yes | Through the build | No |
| Cron | Yes (panel) | Yes | Yes | Yes (scheduled jobs) | Scheduled functions |
| Long-running process (queue worker, Reverb, WebSocket server) | No | Limited to the Node app | Yes (Supervisor, systemd, Docker) | Yes | No |
| Docker / Compose | No | No | Yes | Yes (images) | No |
| Redis | No, or an outside managed Redis | Usually no | Yes | Add-on or managed | Managed only (Upstash and others) |
| Outbound SMTP | Usually, with sending limits | Usually | Yes; port 25 often blocked, use a mail provider | Use a mail provider | Use a mail provider |
| Build on the server (`npm run build`) | Rarely; build locally or in CI and upload | Yes | Yes | Yes | Yes |
| Disk for uploads | Yes, quota of the plan | Yes | Yes | Ephemeral; use object storage | Ephemeral; use object storage |
| Proxy in front of the app (sets `TRUSTED_PROXIES`) | The provider's web server; ask the provider, often `127.0.0.1` or none | The panel's proxy, often `127.0.0.1` | nginx or Caddy on the same server: `127.0.0.1`; add the Cloudflare ranges when Cloudflare proxies the domain | The platform load balancer; its documented ranges, or `*` only when the app cannot be reached except through it | Handled by the platform; set only for a separate API |

## Database location

| Option | When | What to settle |
| --- | --- | --- |
| Same server (MySQL/MariaDB on shared hosting, MySQL or Postgres on a VPS) | Default for shared hosting and simple VPS setups | Version, backups (who runs them, how often, where they go), access only from the app |
| Managed Postgres (Supabase, Neon, and others) | Next.js + Go or Express projects, serverless web apps, or when the client wants managed backups | Region near the users, plan limits (storage, connections, pausing on free tiers), backups and point-in-time restore on the paid plan, cost |
| Managed MySQL (PlanetScale and others) | Laravel projects on a host without a good database | Region, connection limits, cost |

Managed Postgres in practice:

- **Connections.** Serverless and many app instances exhaust connections. Use the provider's pooler for the app (transaction mode) and a direct connection for migrations. With Prisma, `DATABASE_URL` points at the pooler and `directUrl` at the direct connection; pgx in Go uses the pooler URL with statement caching suited to transaction mode.
- **SSL.** Production connections require SSL (`sslmode=require` or stricter).
- **Use it as Postgres.** Supabase is used as a plain Postgres database by default. Its Auth, Row Level Security, Storage, and Realtime replace parts of the starters; adopting any of them is a decision with an ADR, because the starters already handle auth, permissions, uploads, and realtime.
- **Migrations.** The starter's own migrations stay the source of truth (goose, Prisma, Laravel), not the provider's dashboard.
- **Keys.** Database URLs and service keys follow `rules/global/external-resources.md`; a Supabase `service_role` key never reaches the browser.

## Kickoff questions

Ask what the input does not answer (blocking, one question per ID):

1. Where will production run: shared hosting (which provider and plan), a VPS, a PaaS, or not decided?
2. Can the server run Docker? A process that stays on (queue worker, WebSocket)? Redis?
3. Which PHP or Node.js version can the host provide?
4. Where does the database live: on the same server, or a managed database (Supabase, Neon, or another)? Who pays for it?
5. Who sets up the server and deploys: Ferdi, the client's IT, or the provider's panel only?
6. Is there a proxy or CDN in front of the app (nginx, a load balancer, Cloudflare)? The answer sets `TRUSTED_PROXIES` (`references/backend/security-checklist.md`, "Transport and headers"); not blocking, default empty.

Proposed default when the client does not know: shared hosting with the same-server MySQL for a small Laravel project without realtime; a VPS with Docker and Postgres on the same server for Next.js + Go or Express; managed Postgres only when the client prefers not to run a database.

## How the starters adapt

| Starter | Shared hosting | VPS / Docker | PaaS / serverless |
| --- | --- | --- | --- |
| A, Laravel + Inertia | Works: `CACHE_STORE=database`, `QUEUE_CONNECTION=database` drained by the scheduler through cron, polling or Pusher/Ably for live updates (`references/backend/realtime.md`), build assets locally or in CI | Redis, Supervisor workers, Reverb possible | Laravel Cloud or a container platform; object storage for uploads |
| B, Next.js + Go | Not possible for the API | Compose file of the starter (API, Postgres, Redis); web with `next start` or on Vercel | API as a container; web on Vercel; managed Postgres |
| C, Next.js + Express | Possible when the host runs Node.js apps (API and web as two apps); no Redis, so rate limits stay in memory and queues wait | Compose file of the starter | API as a container; web on Vercel; managed Postgres with the pooler |

The starters' `docker-compose.yml` files are for local development. They are used in production only on a host that runs Docker, after the production checklist of stage 8.
