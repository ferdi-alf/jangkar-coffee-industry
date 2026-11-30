---
name: security-checklist
type: reference
scope: global
version: 0.4.0
status: draft
description: Review checklist that turns every item of the security baseline into a concrete check per endpoint, form, and release, with the starter A code and tests that implement each one.
depends_on: [security-baseline, api-contract, upload-backend]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Starter A tests/Feature/Security, Authorization, Api, Uploads, and Auth suites pass"
---

# Security checklist

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

`rules/global/security-baseline.md` says **what** is required; this checklist says **how to check it** when building or reviewing a feature. The feature-gap analysis copies the relevant sections into the feature spec, and the Definition of Done is not met while an item is open.

## Per endpoint

- [ ] **Authentication:** the route sits in the `auth` (and `verified` when needed) middleware group, or is deliberately public with a reason in the spec.
- [ ] **Authorization:** `Gate::authorize()` / policy call in the action, by permission key (`resource.action`), never by role name. Test: a member gets 403 with `FORBIDDEN`.
- [ ] **Owner scope (IDOR):** records owned by users are loaded through the owner (`$user->orders()->findOrFail($id)`) or a policy that compares the owner. Test: another user's id returns 403 or 404.
- [ ] **Mass assignment:** `$fillable` / `#[Fillable]` never contains `role`, `user_id`, `status`, prices, or balances; those are set explicitly after authorization.
- [ ] **Validation:** FormRequest (or `$request->validate`) for every input, including query strings (sort allowlist, `per_page` ≤ 100).
- [ ] **SQL:** query builder or bindings only; `orderBy` columns from an allowlist; `LIKE` input escaped (`PaginatesApi::applySearch`).
- [ ] **Rate limit:** named limiter on the route; stricter ones for login, upload, search, export, and anything that sends messages. Signed-in requests are limited per user id, anonymous ones per IP.
- [ ] **Detail blocks per role:** a block a role may not see is absent from the response or props (not hidden in the UI); aggregates and counts use the same scope as the rows; ids in the query string are scoped (`references/backend/role-scoped-data.md`). Tests per role assert missing keys and scoped aggregates.
- [ ] **Bulk, export, import:** permission checked per item, not once for the batch; exports contain only fields and records the requester may read.
- [ ] **Search, filter, sort:** fields come from an allowlist of values the user may see.
- [ ] **Outbound URL from input:** host or scheme allowlist, private and metadata addresses blocked, re-checked after redirects; test with `http://127.0.0.1` and `http://169.254.169.254`.
- [ ] **Redirect parameter:** relative path or allowlisted host only; test with `//evil.example` and `https://evil.example`.
- [ ] **Concurrency:** check-then-act on money, stock, quota, or approvals uses `DB::transaction` with `lockForUpdate()` or a unique index; a test sends the same action twice.
- [ ] **Errors:** the API contract envelope; no exception message, SQL, or path in the body (`ApiContractTest::test_unexpected_errors_hide_internal_details_outside_debug`).

## Per form

- [ ] CSRF: session routes in the `web` group (Inertia sends the XSRF cookie; `lib/http.ts` sends `X-XSRF-TOKEN`).
- [ ] Uploads follow `references/backend/upload.md`: `upload_ids` only, never paths or URLs from the client.
- [ ] Archives (zip import) check every entry path before extraction; XML input uses a parser without external entities; no `unserialize()` on input.
- [ ] Output: React escapes by default; any HTML from users goes through a sanitizer before `dangerouslySetInnerHTML`.
- [ ] Sensitive operation → audit log (below).
- [ ] Responses expose only the fields the page needs: `$hidden` (or the resource class) leaves out passwords, tokens, 2FA secrets, and internal flags.

## Sensitive operations: audit log

Write one row through `AuditLogger::record($action, $subject, $changes, $actor)` for:

- role or permission changes;
- permanent deletes;
- balance or stock corrections;
- exports of personal data;
- password and account changes;
- anything the domain rules mark as needing a trail.

```php
$audit->record('user.role_changed', $user, ['role' => ['from' => 'member', 'to' => 'admin']]);
```

The row stores:
- actor, action, and subject;
- `changes` (keys like `password`, `token`, `secret` are redacted);
- IP, user agent, and `request_id`.

Rows are append-only (`AuditLog` throws on update and delete). Starter A already audits `auth.password_changed` and `user.account_deleted`.

## Transport and headers

`App\Http\Middleware\SecurityHeaders` adds the headers from `config/security.php` to every response:

| Header | Default | Note |
| --- | --- | --- |
| `X-Content-Type-Options` | `nosniff` | |
| `X-Frame-Options` | `DENY` | Change only if the app must be embedded |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `Permissions-Policy` | camera, microphone, geolocation, payment off | Open what the product uses (geolocation for "nearest store") |
| `Cross-Origin-Opener-Policy` | `same-origin` | |
| `Strict-Transport-Security` | 1 year, subdomains | Production over HTTPS only |
| `Content-Security-Policy` | off (`SECURITY_CSP`) | Written per project; the Vite dev server needs a looser policy |

Trusted proxies: `config/trustedproxy.php` reads `TRUSTED_PROXIES` (empty trusts none). Set it from the hosting answer at kickoff (`references/architecture/hosting-capabilities.md`): `127.0.0.1` behind nginx on the same server, the provider ranges behind a load balancer or Cloudflare. Without it, every visitor shares the proxy IP for rate limits. Starter B reads the same variable; starter C sets `TRUST_PROXY` to the hop count.

Caching: Laravel sends `Cache-Control: no-cache, private` for app responses. A CDN or proxy cache must bypass requests that carry the session cookie; "cache everything" rules apply only to public assets and pages.

Cookies: `SESSION_SECURE_COOKIE=true` in production. `HttpOnly` and `SameSite=lax` are Laravel defaults. CORS (JSON stacks): an allowlist of origins, never `*` with credentials.

## Secrets and configuration

- [ ] New keys are added to `.env.example` without values.
- [ ] No secret in code, tests, seeders, logs, or the frontend bundle (only `VITE_*` keys reach the browser, so never put a secret there).
- [ ] `APP_DEBUG=false` in production. Debug pages are the only place stack traces appear.
- [ ] A secret that was ever committed is rotated; removing it from the history is not enough.
- [ ] Tokens and codes come from `Str::random`, `random_bytes`, `crypto.randomBytes`, or `crypto/rand`; secrets and signatures are compared with `hash_equals`, `crypto.timingSafeEqual`, or `subtle.ConstantTimeCompare`.
- [ ] Personal identifiers the domain marks as sensitive (national ID, bank account) use encrypted casts (`'encrypted'`) or column encryption; queued jobs that carry them implement `ShouldBeEncrypted`.
- [ ] Logs carry `request_id`, user id, and action, never passwords, tokens, full card or account numbers, or request bodies of auth routes.

## Accounts

- [ ] Login limited per email + IP (Fortify `login` limiter, 5 per minute; `AuthenticationTest::test_users_are_rate_limited`).
- [ ] Generic login error ("Email atau password salah"), `autocomplete` attributes, "Ingat saya".
- [ ] Password changes and account deletion require the current password (kit) and are audited.
- [ ] The session is regenerated on login and invalidated on logout (kit behavior; keep it when customizing auth).
- [ ] A password change or reset signs out other sessions (starter A: `authenticateSessions()` in `bootstrap/app.php`, `SessionInvalidationTest`) and revokes API and refresh tokens (starters B and C: revoke the user's refresh token rows when a password feature is added).
- [ ] Reset and verification tokens are single-use and expire (Laravel password broker and Fortify defaults; keep them).
- [ ] Enabling or changing two-factor and passkeys sits behind password confirmation (kit: `RequirePassword` on the security page, Fortify `confirmPassword`).
- [ ] Password rules live in one place (`Password::defaults()`); the minimum length is set at kickoff. `->uncompromised()` is on by default in production (starter A): it sends only the first 5 characters of the password's SHA-1 hash to the Have I Been Pwned range API (k-anonymity), NIST SP 800-63B recommends the check, and Laravel lets the password pass when the service is unreachable. Turn it off only when the client forbids outbound calls or the server has no outbound HTTP, and keep the row in `docs/external-services.md`.
- [ ] Failed logins, lockouts, and role changes are logged as security events (audit log above).
- [ ] Temporary passwords set by an admin must be changed at first login (domain rule when the product creates accounts for people).

## Before release

- [ ] `composer audit` and `npm audit` clean, or each finding reported (starter A: both 0 on 2026-10-23). Go: `govulncheck ./...`.
- [ ] Runtimes, frameworks, libraries, and Docker images are current per `rules/global/dependency-currency.md` (`check-deps.mjs --strict`); a held major is recorded in an ADR.
- [ ] The web server blocks script execution under `storage/` (`upload.md`).
- [ ] Scheduler running (`schedule:run` every minute) for upload cleanup.
- [ ] `db:seed` creates no test accounts in production (starter A `DatabaseSeeder`, `SeederTest`).
- [ ] Telescope, Horizon, Pulse, `/metrics`, and API consoles are off or behind authorization.
- [ ] CI workflows: `permissions: contents: read` unless more is needed, actions pinned to a SHA, no `pull_request_target` with fork code, no `${{ github.event.* }}` text inside `run:`.
- [ ] `.dockerignore` excludes `.env`, `storage/`, and local keys.
- [ ] Paid actions (SMS, email blasts, AI calls) have a per-user quota and a total cap.

## Incoming webhooks

- [ ] The signature is verified over the raw body with the provider secret and a constant-time comparison before anything is read from the payload.
- [ ] The timestamp is within the provider's tolerance (often 5 minutes); older deliveries are rejected.
- [ ] The event id is stored with a unique constraint and a repeated id returns 200 without repeating the side effect.
- [ ] The handler loads the referenced object from the database and checks its state; the payload never sets prices, roles, or ownership.

## AI features

- [ ] Tools the model can call authorize the requesting user on the target resource, the same as the normal endpoint.
- [ ] Data-changing or paid tool calls show the exact action to the user and execute only what was confirmed.
- [ ] Retrieval (RAG) filters by the user's tenant and permissions in the query itself.
- [ ] Model output is rendered escaped (React text) or through a Markdown renderer without raw HTML.
- [ ] Per-user quotas cap model calls.

## Files in starter A

| Concern | File |
| --- | --- |
| Headers | `app/Http/Middleware/SecurityHeaders.php`, `config/security.php` |
| Audit log | `app/Support/Audit/AuditLogger.php`, `app/Models/AuditLog.php`, migration `create_audit_logs_table` |
| Authorization | `config/permissions.php`, `app/Policies/*`, `AppServiceProvider::configureAuthorization()` |
| Rate limits | `AppServiceProvider` (`api-session`, `uploads`), `FortifyServiceProvider` (`login`, `two-factor`, `passkeys`) |
| Proxies, sessions, seeding | `config/trustedproxy.php`, `bootstrap/app.php` (`authenticateSessions()`), `database/seeders/DatabaseSeeder.php` |
| Tests | `tests/Feature/Security/*`, `tests/Feature/Authorization/PermissionsTest.php`, `tests/Feature/Api/*`, `tests/Feature/Uploads/UploadTest.php`, `tests/Feature/Auth/AuthenticationTest.php` |
