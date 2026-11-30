---
name: architecture-nextjs-express
type: reference
scope: stack:nextjs-express
version: 0.4.0
status: draft
description: Architecture profile C for Next.js App Router with an Express API in TypeScript, covering structure, validation with zod, error middleware, auth, uploads, realtime, testing, env, and deploy.
depends_on: [engineering-principles, security-baseline, code-quality, architecture-nextjs-go]
stacks: [nextjs-express]
verification: "Starter C (Phase 9) follows every rule here and its lint, typecheck, and tests are green"
---

# Profile C: Next.js + Express

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Same split as Profile B (Next.js web app + separate JSON API), with the API written in TypeScript on Express. Everything about the Next.js side, the response envelope, auth, uploads, and deploy is identical to `architecture-nextjs-go`; this file only lists what differs.

No existing Next.js + Express project was available in the Phase 2 audit. Starter C (Phase 9, `starters/nextjs-express`) now implements every rule below and passes the same contract tests as starter B; the profile stays `draft` until a real project has used it.

## Repository layout

```
apps/web/                       # Next.js (same as Profile B)
services/api/
  src/
    main.ts                     # wiring and start
    config.ts                   # zod-validated env, fail fast
    app.ts                      # express app, middleware stack, routes
    middleware/                 # request-id, auth, rate-limit, error
    platform/                   # db, cache, queue, storage, mailer
    shared/                     # response helpers, AppError, codes
    modules/{domain}/
      routes.ts                 # router + permission middleware
      controller.ts             # parse via schema, call service, respond
      service.ts                # business rules, transactions
      repository.ts             # data access only
      schema.ts                 # zod request/response schemas
      *.test.ts
  migrations/
```

Next.js apps use the App Router at the root of the app (`apps/web/app/`, `components/`, `lib/`, `env.ts`) with no `src/` folder; the `@/*` alias points to the app root. A project that already has `src/` keeps it unless Ferdi asks to remove it (Ferdi, 2026-11-06).

## Rules specific to Express

- Every route validates input with the module's zod schema before the controller runs; the inferred types are the only request types used.
- Async handlers are wrapped so rejected promises reach the error middleware (Express 5 does this natively; on Express 4 use a wrapper).
- One error middleware maps `AppError(code, status, message, errors?)`, zod errors (→ 422 `VALIDATION_ERROR` with `errors` per field), and unknown errors (→ 500 `INTERNAL`, no stack trace) to the shared envelope.
- Security middleware: `helmet`, CORS allowlist, body size limits, rate limiting backed by Redis.
- Data access: Prisma 7 with the `@prisma/adapter-pg` driver adapter (Ferdi, Phase 9; ADR-0020). The generated client lives in `src/generated/prisma` and is not committed; migrations under `prisma/migrations` are.
- Prisma's `startsWith` and `contains` do not escape `%` and `_`: escape the search term (`escapeLike` in starter C) before a prefix search.
- Raw SQL only through tagged templates (``$queryRaw`...` ``), never `$queryRawUnsafe` with user input; row locks (`FOR UPDATE`) inside `$transaction`.
- Realtime: `ws` or `socket.io` with the Redis adapter for multiple instances.

## Testing

- Vitest for services and schemas; Supertest for routes against a real Postgres started by the test run (embedded-postgres in starter C, ADR-0020); same Playwright rule for the web app.
- `tsc --noEmit`, ESLint, and `npm audit` in the quality gate.
