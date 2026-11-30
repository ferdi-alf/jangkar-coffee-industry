# Decision matrices for system design

Summaries of the workbench defaults so this skill works without `PLAN.md`. When a full reference exists in `references/` (API contract, performance, caching, realtime), it wins over this summary. The API contract reference arrives in Phase 5 and will then be added to the skill dependencies (backlog B-12).

## Pagination

| Data condition | Pattern | Default |
| --- | --- | --- |
| Admin list that needs page jumps and a total | Numbered pagination (offset) | 10 per page; options 10/25/50; max 100 |
| Entity that keeps growing (students with alumni, members, transactions shown as records): thousands of rows within the project's life | Default view limited by a filter (status active, newest first), main filters in the toolbar, numbered pagination with total | 25 per page; options 25/50/100; composite index on the default filter and sort (`status, created_at, id`) |
| Very large history (logs, transactions, activity) | Date-range filter + cursor | Latest 50 |
| Feed or card list | "Muat lebih banyak" button (cursor) | 12–20 items |
| Options in a SearchSelect | Server search + limit | 20 results |

Choose from expected volume, growth rate, how people search (by name or by period), and whether a total is needed. Lists searched by name or email use search + status filter rather than a date range.

Volume class per table comes from the kickoff volume answer and is written in the system design ("Index dan performa"). For a growing entity:
- "Newest" names its column (enrolled, created, last activity), and the sort always ends with `id` as the tiebreaker.
- The default filter shows as an active, changeable choice (a select set to "Aktif"); choosing "Semua" sends `all`. The filtered-empty state of the default view offers "Tampilkan semua".
- Filters come from an allowlist (`PaginatesApi::tableFilters`, ui-react `useTableState({ defaultFilters })`).
- Above a few million rows, drop the exact total (`simplePaginate` or an estimated count).

## Error mapping

| Error | Status | Shown in the UI |
| --- | --- | --- |
| Field validation | 422 | Under the field |
| Business rule (quota full, schedule clash) | 422 with a specific `code` | Banner above the form, or at the field |
| Data conflict | 409 | "Data sudah diubah" dialog |
| Not logged in | 401 | Redirect to login |
| No access | 403 | NoAccessState |
| Not found | 404 | 404 page or per-block ErrorState |
| Too many requests | 429 | Toast with wait time |
| Server or network error | 500 | Toast + retry; form input is kept |

Laravel + Inertia: field errors through the Inertia error bag, notifications through flash messages. Same categories.

## Cache by hosting

The full capability table per hosting class and the database location options are in `references/architecture/hosting-capabilities.md`.

| Hosting | Layers |
| --- | --- |
| Shared hosting / small project | Browser → file or database cache → database |
| VPS / Docker / large project | Browser (Cache-Control, ETag for public data) → CDN → Redis → database |

Every cache entry has a TTL, a key pattern, and an invalidation rule. Private data never enters a shared cache without a per-user key.

## Realtime and jobs by hosting

| Need | Shared hosting | VPS / Docker | Serverless (Vercel) |
| --- | --- | --- | --- |
| Low-frequency updates | Polling | Polling | Polling |
| Server → browser stream | Pusher/Ably | SSE or Reverb | Managed service |
| Two-way realtime | Pusher/Ably | Reverb / WebSocket + Redis | Separate Go/Express service or managed service |
| Background jobs | Database queue + cron | Queue worker | Managed queue |

Private channels always require authorization.

## Upload collections

Per collection: allowed types, max size, max count, public or private disk. Path is decided by the backend: `{disk}/{collection}/{yyyy}/{mm}/{uuid}.{ext}`. Forms send `upload_ids`, never paths. Full rules: `rules/global/security-baseline.md`.

## Navigation grouping

Per role: 7 items or fewer → flat list with category labels; more than 7 → collapsible groups, max 2 levels. Every item has an icon and a permission key; hiding a menu item is not authorization.
