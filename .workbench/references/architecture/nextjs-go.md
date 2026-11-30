---
name: architecture-nextjs-go
type: reference
scope: stack:nextjs-go
version: 0.5.0
status: draft
description: Architecture profile B for Next.js App Router with a Go API, covering structure, naming, auth, authorization, validation, errors, uploads, realtime, testing, env, and deploy.
depends_on: [engineering-principles, security-baseline, code-quality]
stacks: [nextjs-go]
verification: "Starter B (Phase 9) follows every rule here and its lint, typecheck, and tests are green"
---

# Profile B: Next.js + Go

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Two deployables: a Next.js web app (App Router) and a Go JSON API. The browser talks to the Go API through the Next.js app or directly, depending on the auth choice below. Evidence for these choices comes from the Phase 2 audit of an existing Next.js + Go project (`docs/audit/structure-api.md`).

Decisions marked **(ADR-0012)** were confirmed by Ferdi on 2026-10-23: the PLAN default layering (handler/service/repository).

## Repository layout

```
apps/web/                 # Next.js (App Router, TypeScript)
services/api/             # Go API
  cmd/api/main.go         # wiring only: config, db, router, start
  internal/
    config/               # env parsing + validation at start (fail fast)
    server/               # router, middleware stack, route groups
    middleware/           # auth, rate limit, request id, access log, recover
    platform/             # db, cache (redis), queue, storage, mailer
    shared/               # response envelope, errors, small helpers
    {domain}/             # one package per domain (ADR-0012)
      handler.go          # parse, validate, call service, write response
      service.go          # business rules, transactions, authorization of the resource
      repository.go       # SQL only
      *_test.go
  migrations/             # versioned SQL migrations
```
Next.js apps use the App Router at the root of the app (`apps/web/app/`, `components/`, `lib/`, `env.ts`) with no `src/` folder; the `@/*` alias points to the app root. A project that already has `src/` keeps it unless Ferdi asks to remove it (Ferdi, 2026-11-06).

Alternative recorded in ADR-0012: `internal/features/{domain}/` with handler + service and SQL inside the service (the audited project). Allowed for small domains only if Ferdi confirms.

## Naming

- Go: package names short, lower-case, English (`users`, `media`), no stutter (`users.Service`, not `users.UserService`). Error codes and identifiers in English.
- Next.js: route segments kebab-case; `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` are routing files only. Components live in `app/(group)/{route}/_components/` or `features/{feature}/`.
- Never apply Inertia naming (`Index.tsx`) to Next.js.

## Next.js app

- Server components read data; client components handle interaction. Client-side fetching uses TanStack Query with one fetcher that maps the API error envelope (see Errors).
- Forms: react-hook-form + zod (open decision #8). Validation schemas are client comfort only; the Go API validates again.
- Environment variables are parsed with zod at build/start; public values only through `NEXT_PUBLIC_*`.
- `packages/ui-react` components receive links and navigation through the Next.js navigation adapter (ADR-0005); pages never pass `next/link` into shared components directly.
- Tables use the JSON endpoint of the API (same DataTable as Profile A, ADR-0008). After a mutation, invalidate the query; never `router.refresh()` for table data.
- `NextNavigationProvider` gives ui-react `remember: historyStateMemory`, so back restores tables without the URL (ADR-0027).

## Go API

- Router and data access: the audited project uses Fiber + pgx with hand-written SQL and goose migrations. **Default for starter B: Fiber + pgx + goose** (ADR-0017), with `sqlc` considered when the repository layer grows.
- Middleware order: request id → recover → access log (JSON) → CORS allowlist → security headers → rate limit (per group) → auth → route.
- Config is validated at start; the process refuses to start with missing or invalid values. `.env.example` lists every key and a test checks it stays in sync.
- Health check: `GET /healthz` (process) and `GET /readyz` (database and redis).

## Auth

- Two separate audiences when there are both staff and end users (the audited project separates admin and member tokens and tables). Never let one token work for both.
- Browser sessions: short-lived access token + refresh token in an `HttpOnly`, `Secure`, `SameSite` cookie; the client retries a request once after a silent refresh (single-flight across tabs), then treats the session as ended.
- Mobile and native clients: `POST /api/v1/auth/token` (login), `/auth/token/refresh`, and `/auth/token/revoke` return and take the tokens in the JSON body (`data.tokens`: `access_token`, `refresh_token`, expiry times), with the same rotation, reuse detection, and rate limits; requests carry `Authorization: Bearer`. The app stores tokens in secure storage (`references/mobile/platform-concerns.md`). Starter C has the same routes.
- Login rate limit per identifier + IP; password hashing with argon2id or bcrypt.

## Authorization

- Route groups enforce the audience (admin vs member).
- Every handler that touches a resource checks ownership or permission in the service layer (IDOR protection), not only the route group.
- Permission keys use the same `resource.action` names as the system design; the API returns `can` flags for the UI when a page needs them.

## Validation and errors

Response envelope: the one in `api-contract` (all three stacks), implemented in starter B `internal/shared/envelope.go`:

```json
{ "success": true, "message": "Users retrieved", "data": [], "meta": { "page": 1, "per_page": 10, "total": 120, "last_page": 12 } }
{ "success": false, "code": "VALIDATION_ERROR", "message": "…", "errors": { "email": ["…"] }, "request_id": "…" }
```

- Real HTTP status codes always. `code` is a stable English string constant.
- Field errors are `errors: { field: [messages] }`, not only field names (the audited project returns names only; this is the gap to close).
- A global error handler maps framework errors to the envelope and never leaks stack traces.
- Business-rule failures return 422 with a specific code; conflicts return 409.

## Uploads

- Follow the security baseline: sniff content (`http.DetectContentType`), allowlist per collection, re-encode images (WebP), UUID file names, original name kept in the database, size limit before reading the whole body.
- Upload endpoint returns `{ id, original_name, mime, size, kind, url }`; forms send `upload_ids`. The `uploads` table carries `status` (`temporary`, `attached`, `deleted`) and `expires_at`; a scheduled job deletes expired temporary uploads.
- Derivatives (thumbnails) are produced by a background job.

## Realtime and jobs

- Queue: Redis-backed (the audited project uses asynq). Jobs are idempotent.
- Realtime: WebSocket or SSE from the Go service with Redis pub/sub for multiple instances; private channels require authorization. Next.js on serverless hosting never hosts WebSockets.

## Testing

- Go: table-driven unit tests for services; handler tests through the router; repository tests against a real database in CI (container), never against production.
- Next.js: component tests for client components, Playwright for one end-to-end path per feature.
- `go vet`, `staticcheck`, `govulncheck`, ESLint, `tsc --noEmit` are part of the quality gate.

## Env and deploy

- Docker Compose for local: web, api, postgres, redis.
- Production: VPS with Docker and Nginx (the audited project) or managed containers. Next.js may run on Vercel only when no WebSocket is needed in the web app.
- Logs are JSON with `request_id`; the request id is passed from Nginx (`X-Request-ID`) or generated.
