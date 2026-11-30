---
name: caching
type: reference
scope: global
version: 0.1.1
status: draft
description: When and how to cache (tiers per hosting, TTL, key pattern with versions, invalidation, per-user keys for private data, HTTP caching for public GETs), with the CacheKey helper and tests in starter A.
depends_on: [performance, security-baseline]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Starter A tests/Feature/Caching/CacheKeyTest.php passes on the database store: stable keys, per-user isolation, version bump invalidation, TTL expiry, and 304 with ETag"
---

# Caching

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Cache only what a measurement shows is slow or repeated, and only with an answer to three questions: **how long (TTL), under which key, and what invalidates it.** A cache without an invalidation rule is a bug waiting for a stale screen.

## Tiers

| Project | Path of a read | Store |
| --- | --- | --- |
| Large (VPS / Docker) | Browser (`Cache-Control`, ETag for public data) → CDN (assets, public GETs) → Redis → database | `CACHE_STORE=redis` |
| Small / shared hosting | Browser → file or database cache → database | `CACHE_STORE=database` (starter A default) or `file` |

The hosting class B answer decides the row. Code must work on both: use the `Cache` facade and `CacheKey`, never Redis-only features (tags, pub/sub) without a fallback.

## Key pattern

```
wb:{name}:v{version}:{scope}[:{md5 of sorted params}]
wb:report.sales:v3:all:5d41402a…        // shared data
wb:dashboard.summary:v1:user:42          // private data of user 42
```

Use `App\Support\Cache\CacheKey` (starter A):

```php
$stats = Cache::remember(CacheKey::for('report.sales', ['year' => $year]), now()->addMinutes(10), fn () => $this->salesReport($year));

$summary = Cache::remember(CacheKey::forUser($user, 'dashboard.summary'), 300, fn () => $this->summaryFor($user));
```

- `name` is `resource.purpose`, the same name used for invalidation.
- Parameters are sorted, so `['year' => 2026, 'month' => 10]` and `['month' => 10, 'year' => 2026]` hit the same entry.
- **Private data always uses `forUser()`.** A shared key for data that depends on the user leaks it to the next user (security baseline).

## Invalidation

The file and database stores have no tags, so invalidation bumps a version:

```php
DB::transaction(function () use ($order) {
    $order->save();
    DB::afterCommit(fn () => CacheKey::bump('report.sales'));
});
```

- `bump('report.sales')` makes every `report.sales` key (all users, all parameters) unreachable. Old entries expire by TTL.
- Bump **after commit**, so a rolled-back write does not drop a good cache, and a reader cannot cache the old value between write and commit.
- Model events (`saved`, `deleted`) or the service that writes the data call `bump`. A cached value with no `bump` caller must have a short TTL and a note saying staleness is acceptable.

## TTL guide

| Data | TTL | Invalidation |
| --- | --- | --- |
| Reference data (provinces, categories, settings) | hours to a day | bump on edit |
| Dashboard aggregates | 1–10 minutes | bump on the writes that change them, or TTL only if a short delay is acceptable (say so in the spec) |
| Popular search results | 1–5 minutes | TTL only |
| Per-user summaries | 1–5 minutes | bump on the user's writes |
| Permission or menu data | do not cache in v1 | already built per request from config |

Never cache:
- balances or stock used to make a decision (read them inside the transaction);
- validation results;
- anything whose staleness changes what a user is allowed to do.

## HTTP caching (public data)

Public GET endpoints and pages without personal data can let the browser and CDN cache them:

```php
Route::get('catalog', CatalogController::class)->middleware('cache.headers:public;max_age=300;etag');
```

The response carries `Cache-Control: max-age=300, public` and an `ETag`; a repeat request with `If-None-Match` gets 304. Authenticated responses stay `private` (Laravel's default for session routes).

## Executable examples (starter A)

`tests/Feature/Caching/CacheKeyTest.php` runs on the database store:
- keys are stable regardless of parameter order;
- per-user keys are isolated;
- `bump()` invalidates every key of a name;
- values expire after their TTL;
- a public route with `cache.headers` answers 304 for a matching ETag.

## Profiles B and C

- Go and Express use Redis (part of the Docker Compose stack) with the same key pattern. With Redis available, tags or `SCAN`-free version keys both work; keep the version pattern so code reads the same across stacks.
- Next.js: `fetch` caching and `revalidate` only for public data; personal data is fetched client-side with TanStack Query (`staleTime` instead of a server cache).
