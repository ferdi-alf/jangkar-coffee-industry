---
name: performance
type: reference
scope: global
version: 0.1.2
status: draft
description: Ferdi's performance summary (request flow, Big O, N+1, search ladder) kept verbatim in Indonesian at his request (exception to ADR-0004), followed by the workbench corrections and rules with executable examples in starter A.
depends_on: [api-contract, db-conventions]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Starter A tests/Feature/Performance/QueryBudgetTest.php passes: lazy loading throws, eager loading stays at 2 queries, and the users endpoint runs the same number of queries for 3 or 30 rows"
---

# Performance

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Optimizations are chosen from measurements, not installed all at once. The first section is Ferdi's own summary, unchanged. The workbench corrections and rules that apply on top of it follow.

## Rangkuman Ferdi

<!-- Verbatim from Ferdi (2026-10-23). Do not edit; corrections go in the next section. -->

## 1. Alur satu request: GET /orders?search=kopi

Request → Controller → Query DB → Proses data → Response

Versi LAMBAT (kompleksitas per baris):
- Order::all() → O(n), baca semua baris
- loop $o->customer->name → N+1 query (n round-trip ke DB)
- filter str_contains($o->note, $q) → O(n·m), scan teks di PHP
- sortBy('created_at') → O(n log n)

Versi CEPAT:
Order::with('customer')              // 2 query, bukan n+1
    ->whereFullText('note', $q)      // inverted index ≈ O(log n + k)
    ->latest()->cursorPaginate(20);  // index created_at ≈ O(log n + 20)

## 2. Big O: cheat sheet
- Scan tabel tanpa index: O(n)
- Hash map / Redis GET: O(1)
- Lookup B-tree index: O(log n)
- Sorting: O(n log n)
- OFFSET besar: O(offset + limit), makin dalam makin lambat → pakai cursor/keyset pagination
- Nested loop: O(n²)
- Query di dalam loop: O(n) round-trip jaringan

Catatan: Big O mengabaikan konstanta dan I/O. Untuk n kecil tidak masalah. Biang masalah sebenarnya biasanya JUMLAH round-trip ke DB, bukan algoritma di kode.

## 3. N+1 Query
- Masalah: 1 query ambil daftar + N query untuk relasi tiap baris.
- Lambat: Post::all()->each(fn($p) => $p->author->name);  // 1 + N query
- Cepat: Post::with('author')->get();  // 2 query
- Cara deteksi: Laravel Debugbar/Telescope (lihat jumlah query), atau Model::preventLazyLoading() di environment dev.

## 4. Search di teks panjang (title/description)
- Index B-tree TIDAK membantu LIKE '%kata%' (wildcard di depan → scan O(n)). Hanya LIKE 'kata%' (prefix) yang bisa pakai index.
- Solusi: inverted index (kata → daftar dokumen).

Tangga solusi:
1. FULLTEXT (MySQL) / tsvector + GIN (Postgres): cari kata di teks panjang, tanpa infrastruktur tambahan
2. pg_trgm (Postgres): substring %kata% + toleransi typo ringan
3. Meilisearch / Typesense / Elasticsearch (via Laravel Scout): typo tolerance, ranking relevansi, filter, autocomplete
4. Vector search (pgvector): pencarian berdasarkan makna

- Contoh Laravel: $table->fullText(['title','description']); lalu Product::whereFullText(['title','description'], $q)->limit(20)->get();
- Tips: debounce input 300ms di frontend, selalu LIMIT, jangan SELECT * kolom description panjang di list, cache query populer di Redis beberapa menit.

<!-- End of Ferdi's summary. -->

## Workbench corrections and rules

These come from PLAN ("Performa") and apply on top of the summary above.

### Corrections to the summary

1. **Big O is a reasoning tool, not a guarantee.** It ignores constants and I/O. The number of round-trips to the database is usually what makes a page slow, so count queries before rewriting algorithms.
2. **Cursor vs offset.** `cursorPaginate()` cannot jump to a page and has no total. The "Versi CEPAT" example fits a feed or a large history. **Admin tables keep offset pagination** (10 per page, options 10/25/50, max 100; 25 per page with options 25/50/100 and a default filter for entities that keep growing), because users jump pages and need the total. A growing table stays fast through its default filter and a composite index matching it (`status, created_at, id`), not through cursor pagination. Use cursor for feeds, logs, transactions, and activity.
3. **`COUNT(*)` is expensive on very large tables.** Offset pagination runs it on every page. Above a few million rows use `simplePaginate()` (no total) or an estimated total.
4. **MySQL 8 removed its built-in query cache.** "Cache popular queries" means caching the result in the application (`Cache::remember`) with a TTL and an invalidation rule; see `caching.md`. Redis is one store. Shared hosting uses the file or database cache store.
5. **FULLTEXT limits.**
   - MySQL FULLTEXT has a minimum word length (`innodb_ft_min_token_size`, default 3) and a stopword list.
   - It does no Indonesian stemming ("membeli" does not match "beli").
   - For short columns such as names, use prefix search `LIKE 'kata%'` (starter A `PaginatesApi::applySearch`) or trigram search.
6. **Always LIMIT, select only the needed columns, and index the real filter and sort patterns.** Check the plan with `EXPLAIN` before and after adding an index.
7. **Make N+1 fail in development.** Use `Model::shouldBeStrict(! app()->isProduction())`, which includes `preventLazyLoading()`. Starter A enables it, so a lazy-loaded relation in a list throws in tests.
8. **Distance queries** (nearest store) run on the server:
   - use Haversine, `ST_Distance_Sphere` (MySQL), or PostGIS;
   - prefilter with a bounding box on indexed `lat`/`lng` columns, then sort by distance;
   - never compute distance for every row in PHP or the browser.

### Rules for every list or search endpoint

| Rule | How in starter A |
| --- | --- |
| Paginate or LIMIT every list | `PaginatesApi::tableParams()` caps `per_page` at 100 |
| Eager load relations used by the response | `->with('relation')`; strict mode throws otherwise |
| Select only needed columns | `User::query()->select([...])` in `UserController@index` |
| Prefix search on short columns | `applySearch()` escapes `%` and `_` and uses `LIKE 'term%'` |
| Index filter and sort columns | migration indexes (`uploads`: `status, expires_at`) |
| Debounce search input | `useTableState` debounces search (ui-react) |
| Stable sort | sort column from an allowlist, then `orderBy('id')` as tiebreaker |

### Executable examples (starter A)

`tests/Feature/Performance/QueryBudgetTest.php`:

```php
// Throws LazyLoadingViolationException outside production (strict mode).
Upload::query()->get()->each(fn (Upload $upload) => $upload->user?->name);

// Two queries no matter how many rows.
Upload::query()->with('user')->get()->each(fn (Upload $upload) => $upload->user?->name);
```

The same file checks that `GET /api/users` runs the same number of queries for 3 rows and for 30 rows. Copy that pattern for every new list endpoint:

```php
$small = $this->countQueries(fn () => $this->getJson(route('api.orders.index'))->assertOk());
Order::factory()->count(30)->create();
$large = $this->countQueries(fn () => $this->getJson(route('api.orders.index'))->assertOk());
$this->assertSame($small, $large);
```

FULLTEXT, `pg_trgm`, `ST_Distance_Sphere`, and Scout examples are not executed in starter A: its test database is SQLite. They are verified on MySQL or Postgres in the project that needs them.

### Profiles B and C

- Go: use `pgx` batch or `JOIN`/`IN (...)` queries instead of a query per row; pass `context` deadlines to every query.
- Express: the ORM's include/eager option (Drizzle `with`, Prisma `include`); log the query count per request in development.
- Both: the same pagination rules and the same `LIMIT` cap as the API contract.
