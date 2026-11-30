---
name: api-contract
type: reference
scope: global
version: 0.3.0
status: draft
description: One response envelope and error-code contract for every JSON endpoint in all three stacks, with pagination, bulk, conflict, request id, and how each error shows in the UI.
depends_on: [security-baseline]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Starter A tests/Feature/Api/ApiContractTest.php and ConcurrencyGuardTest.php pass; starter B and C reuse the same shapes (Phase 9)"
---

# API contract

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Every JSON endpoint in every stack answers in the same shape. The UI (`lib/http.ts` in starter A, `@workbench/ui-react`) depends on it, so a project never invents its own envelope.

## URLs and methods

- Resources are plural nouns in kebab-case: `/api/v1/team-members`, `/api/v1/orders/{id}`. No verbs in the path (`/getUsers`) and no snake_case.
- Ownership reads as nesting, one level deep at most: `/api/v1/customers/{id}/orders`. Deeper relations get their own resource with a filter (`/api/v1/payments?order_id=42`).
- No role in a path (`/api/v1/admin/users`, `/api/v1/teacher/grades`): every role calls the same resource, and the server scopes the data from the signed-in account and its permissions (`role-scoped-data.md`). Page URLs follow the same rule (`references/frontend/navigation-and-loading.md`, Page URLs).
- An action that is not create, read, update, or delete is a `POST` on the resource: `POST /api/v1/orders/{id}/cancel`, `POST /api/v1/auth/refresh`.
- Filters, search, sort, and paging are query parameters (`?status=active&search=jane&sort=created_at&direction=desc&page=2`).

| Method | Use | Safe to repeat |
| --- | --- | --- |
| `GET` | Read; never changes data | Yes |
| `POST` | Create, or run an action | No, unless it takes an idempotency key |
| `PUT` | Replace a whole record | Yes |
| `PATCH` | Change some fields | Make it so: send the values, not increments |
| `DELETE` | Remove (soft or hard per `database-conventions.md`) | Yes: a second delete answers 404 or 204, never 500 |

`201 Created` returns the new record and, when another client may need it, a `Location` header with its URL.

## Envelope

Success:

```json
{ "success": true, "message": "Users retrieved", "data": [], "meta": { "page": 1, "per_page": 10, "total": 120, "last_page": 12 } }
```

Failure:

```json
{ "success": false, "code": "VALIDATION_ERROR", "message": "The given data was invalid.", "errors": { "email": ["The email has already been taken."] }, "request_id": "9f1c…" }
```

Rules:

- Use the real HTTP status. `code` is a stable string for machines. A numeric status in the body is optional and, if present, equals the HTTP status.
- `message` is for people and may be translated. Never branch on `message` in code; branch on `code`.
- `errors` keys are field paths with dots, exactly as Laravel produces them (`items.2.name`). The UI maps them to fields 1:1.
- `request_id` is in every error body and in the `X-Request-ID` header of every response. An incoming `X-Request-ID` from a proxy is reused when it is safe (letters, digits, `.`, `_`, `-`, 8–128 chars); otherwise a new UUID is generated.
- Error bodies never contain stack traces, SQL, file paths, or exception messages from libraries.

## Variants

| Variant | Status | `data` | `meta` |
| --- | --- | --- | --- |
| One record | 200 | object | - |
| List (small, unpaginated, capped) | 200 | array | - |
| Offset list | 200 | array | `page`, `per_page`, `total`, `last_page` |
| Cursor list | 200 | array | `next_cursor`, `prev_cursor`, `per_page` |
| Created | 201 | the new record | - |
| No content | 204 | (no body) | - |
| Bulk with partial failure (imports only) | 200 | `{ succeeded: [...], failed: [{ index, errors }] }` | `succeeded`, `failed` counts |

- Pick offset or cursor from the pagination matrix (`skills/system-design/references/decision-matrices.md`): admin tables use offset (10 per page, 10/25/50, max 100); entities that keep growing use offset with a default filter (25 per page, 25/50/100); feeds and very large history use cursor.
- Filters are query parameters from an allowlist; `all` clears a default filter. Unknown values fall back to the default, never to "no filter".
- **Bulk create from a form is all-or-nothing** inside one transaction. Validation errors come back as a normal 422 with `items.N.field` keys. The partial-failure bulk shape is only for import flows where the user expects a report.

## Error codes

| Situation | Status | `code` | UI (ui-react / starter A) |
| --- | --- | --- | --- |
| Field validation | 422 | `VALIDATION_ERROR` | Under the field (`<Field error>`), then `focusFirstError()` |
| Business rule (quota full, schedule clash) | 422 (or 409) | Specific: `QUOTA_FULL`, `SCHEDULE_CLASH` | Banner above the form, or at the field named in `errors` |
| Stale edit / data changed | 409 | `CONFLICT` | Dialog "Data sudah diubah", reload button |
| Not signed in | 401 | `UNAUTHENTICATED` | Redirect to login |
| No permission | 403 | `FORBIDDEN` | `NoAccessState` |
| Not found | 404 | `NOT_FOUND` | 404 page, or `ErrorState` for one block |
| CSRF token expired (session apps) | 419 | `SESSION_EXPIRED` | Ask the user to reload the page (the form keeps its values) |
| Too many requests | 429 | `RATE_LIMITED` + `Retry-After` header | Toast with the wait time |
| Server or network error | 500 / no response | `INTERNAL` / `NETWORK_ERROR` (client side) | Toast + retry; the form keeps its values; show `request_id` |

Business codes are written in the system design ("Kode error bisnis") with the rule they enforce, and thrown with `BusinessRuleException(code, message, errors?, status)`.

## Concurrency (409)

For records several people may edit, the edit form sends back the `updated_at` it loaded. Before saving:

```php
// app/Support/Api/ConcurrencyGuard.php (starter A)
ConcurrencyGuard::ensureUnchanged($order, $request->input('updated_at'));
```

A mismatch throws `ConflictHttpException`, rendered as 409 `CONFLICT`. Make `updated_at` a required field in that FormRequest. Values changed by many requests at once (balances, stock) use a lock inside a transaction instead; see the system design "Aturan transaksi dan konkurensi".

## Profile A: Laravel + Inertia

- **Pages** are Inertia visits: validation errors go to the Inertia error bag, success messages to flash, and Laravel's default exception pages apply. The categories above stay the same.
- **JSON endpoints** (tables, selects, uploads) live in the authenticated web group under `api/` (session + CSRF, ADR-0008) and use the envelope.
- `bootstrap/app.php` registers `ApiExceptionRenderer` for requests to `api/*` or that expect JSON without `X-Inertia`.

| Piece | File in starter A |
| --- | --- |
| Envelope builder | `app/Support/Api/ApiResponse.php` (`ok`, `created`, `noContent`, `paginated`, `cursor`, `bulk`, `error`) |
| Exception → envelope | `app/Support/Api/ApiExceptionRenderer.php` |
| Codes | `app/Support/Api/ErrorCode.php` |
| Business rules | `app/Exceptions/BusinessRuleException.php` |
| Table params | `app/Support/Api/PaginatesApi.php` (page, per_page ≤ 100, prefix search, sort allowlist) |
| Request id | `app/Http/Middleware/AssignRequestId.php` |
| Stale edits | `app/Support/Api/ConcurrencyGuard.php` |
| Client | `resources/js/lib/http.ts` (`ApiError` with `code`, `fieldError()`, `requestId`, `retryAfterSeconds`) |
| Tests | `tests/Feature/Api/ApiContractTest.php`, `ConcurrencyGuardTest.php`, `UsersIndexTest.php` |

Example endpoint:

```php
public function index(Request $request): JsonResponse
{
    Gate::authorize('viewAny', User::class);
    $params = $this->tableParams($request, sortable: ['name', 'email', 'created_at']);

    $query = User::query()->select(['id', 'name', 'email', 'role', 'created_at']);
    $this->applySearch($query, $params['search'], ['name', 'email']);

    $page = $query->orderBy($params['sort'], $params['direction'])->orderBy('id')
        ->paginate($params['per_page'], page: $params['page']);

    return ApiResponse::paginated($page, fn (User $user) => UserResource::make($user)->resolve($request));
}
```

## Profiles B and C: Next.js + Go / Express

The same shapes and codes; the backend is a separate service, so every route is JSON. Sketches below are verified when starter B and C are built (Phase 9).

Go (Fiber):

```go
type envelope struct {
    Success   bool                `json:"success"`
    Message   *string             `json:"message"`
    Data      any                 `json:"data,omitempty"`
    Meta      any                 `json:"meta,omitempty"`
    Code      string              `json:"code,omitempty"`
    Errors    map[string][]string `json:"errors,omitempty"`
    RequestID string              `json:"request_id,omitempty"`
}

func Fail(c fiber.Ctx, status int, code, message string, errs map[string][]string) error {
    return c.Status(status).JSON(envelope{Code: code, Message: &message, Errors: errs,
        RequestID: c.Locals("request_id").(string)})
}
```

Express:

```ts
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const mapped = mapError(err); // AppError → { status, code, message, errors }, anything else → 500 INTERNAL
  if (mapped.status === 500) logger.error({ err, requestId: req.id });
  res.status(mapped.status).json({ success: false, code: mapped.code, message: mapped.message,
    ...(mapped.errors && { errors: mapped.errors }), request_id: req.id });
}
```

- Validation libraries (Go validator, zod) produce field paths with dots so the UI mapping is identical.
- Next.js calls the backend with TanStack Query; the fetcher mirrors starter A's `lib/http.ts`.

## Versioning

- B and C serve the API under `/api/v1`. Starter A's JSON endpoints live in the `api.` route group of the web app and are versioned with the app itself.
- While the only client is the project's own web app, which deploys together with the API, change the contract in place and update both sides in one release.
- Once another client depends on the API (a mobile app, a partner, a public integration), breaking changes need a new version: removing or renaming a field, changing a type or a URL, changing authentication. Adding a field, an optional parameter, or an endpoint is not breaking.
- Keep at most two versions live. Announce the end of the old one, send a `Sunset` header with its date, and answer `410 Gone` after it. The dates are agreed with Ferdi and the client.

## Checklist for a new endpoint

- [ ] URL and method follow "URLs and methods" (plural kebab-case nouns, actions as `POST` on the resource).
- [ ] Authorized on the server (policy, gate, or middleware + resource check) and owner-scoped.
- [ ] Input validated on the server; error keys match the form field paths.
- [ ] Response built with the envelope helper; list endpoints paginated or capped.
- [ ] Every business-rule rejection has a code listed in the system design.
- [ ] Rate limit chosen (default `api-session`; stricter for upload, search, login).
- [ ] Feature test for success, one validation failure, and no permission.
