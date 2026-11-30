---
name: navigation-and-loading
type: reference
scope: global
version: 0.3.0
status: draft
description: Navigation and overlays never wait for data - pages switch and drawers open at once, each component loads its own data with a skeleton - with the patterns for Next.js App Router and Inertia, and page URLs that name resources, never roles.
depends_on: [motion]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Clicking a sidebar item changes the active item and shows the target page skeleton within one frame; opening a detail drawer shows the panel and its skeleton before the request ends (catalog dashboard preview, starters B and C)"
---

# Navigation and loading

A click answers at once. The page switches, the drawer opens, the sheet rises; the data arrives later, block by block. Waiting for data before moving makes the app feel broken.

## Rules

1. **Never `await` data before navigating or opening an overlay.** Change the URL or the open state first; the destination fetches its own data.
2. **Each block owns its loading state.** Stat cards, charts, tables, and drawers fetch independently (react-query) and show a skeleton shaped like their content. One slow block never blocks the others.
3. **Drawers and sheets open with a skeleton.** `SideDrawer` takes `loading`; `DetailDrawer` fetches after it opens. The open record lives in component state (`useDetailState`), not in the URL; `useDetailParam` (`?detail=id`) only when a detail link must be shareable (ADR-0026).
4. **The shell never blocks.** Sidebar, header, and breadcrumb render immediately. While the session loads, the sidebar shows a placeholder of the same width.
5. **Skeletons appear after about 200 ms** (`DelayedSkeleton`) so fast responses do not flash.
6. **Keep previous data while refetching** a table (`keepPreviousData`); show a thin progress cue, not a full skeleton.
7. **Errors stay local:** the failed block shows `ErrorState` with retry; the rest of the page keeps working.
8. **Actions never reset the view.** Opening or closing a drawer, sheet, or dialog, and any create, update, or delete, keep the table's page, filters, sort, and search. Mutations go to the JSON API and then `queryClient.invalidateQueries({ queryKey })`, so the same page refetches; when a delete empties the last page, `DataTable` moves to the last page that exists. An Inertia visit that mutates uses `preserveState: true, preserveScroll: true`; Next.js never uses `router.refresh()` for table data.
9. **Back closes overlays and restores tables, without the URL** (ADR-0026, ADR-0027):
   - the browser or Android back button closes the top-most drawer, sheet, or dialog (`useCloseOnBack`, built into the overlays), not the page;
   - coming back to a page restores its table (page, filters, sort, search) from the history entry through the adapter's `remember` (Inertia `router.remember`, Next.js and the browser `historyStateMemory`);
   - a refresh starts the current page at its default view on every stack; a new visit from the menu does too.

## Page URLs

Ferdi (2026-11-09): a URL never carries a role, and `/dashboard` is not a folder. `/admin/dashboard`, `/admin/users`, `/teacher/students`, `/dashboard/data`, and `/dashboard/users` are wrong.

1. **A URL names a resource or a page, never a role:** `/dashboard`, `/students`, `/students/12`, `/classes/7/students`, `/reports`, `/settings/profile`.
2. **One URL per resource for every role.** The role decides what the page shows (role-scoped data, blocks per role: `references/backend/role-scoped-data.md`) and which menu items appear (the navigation map of the system design), never the path. A link one role sends to another keeps working; a person with two roles has one address for each page.
3. **`/dashboard` is the home page only.** Nothing lives below it.
4. **Nest one level, for ownership only:** `/classes/7/students`. Everything else is a filter: `/grades?class=7&subject=3`.
5. **A separate product surface may have its own segment,** decided at kickoff or in the system design as a class B decision with an ADR, never by the agent:
   - the app beside a public site on one domain (`/app`), or on its own subdomain;
   - a platform owner's console that is a different product from the tenants' app (`/console`, or a subdomain);
   - the tenant of a multi-tenant app (`/{school}/...`, or a subdomain), which is a data scope, not a role;
   - the API (`/api/v1/...`, `references/backend/api-contract.md`).

   The route cell that uses an exception cites its ADR. `check-feature-spec` fails a path whose first segment is a role followed by another word, or any path below `/dashboard/`, unless its cell cites an ADR.

## Next.js App Router (starters B and C)

| Piece | Pattern |
| --- | --- |
| Route segment | `app/(app)/loading.tsx` renders a content skeleton at once while the next page's code and payload arrive; the layout (shell) stays. |
| Pages | Server components without blocking data, or thin client components; data comes from react-query hooks inside each block. |
| Links | `next/link` (prefetches in production). Do not wrap navigation in `startTransition` with data fetching. |
| Server data | When a page must read data on the server, wrap the slow part in `<Suspense fallback={<Skeleton …/>}>` so the rest streams first. |
| Session | `AppShell` renders children while `useSession` is pending; a 401 later redirects to `/login`. |

## Inertia (starter A)

| Piece | Pattern |
| --- | --- |
| Pages | Keep page props small (ids, filters, `can` flags). Lists and tables load through the JSON endpoints (`/api/...`) per component, as the users table does. |
| Links | `<Link prefetch>` on sidebar items (`prefetch="hover"` default, `cacheFor` for frequently visited pages). |
| Heavy props | `Inertia::defer(fn () => …)` on the server and `<Deferred data="stats" fallback={<Skeleton …/>}>` on the client, so the visit returns at once and the prop loads after. |
| Partial reloads | `router.reload({ only: ['orders'] })` refreshes one prop without a full visit. |
| Drawers | Open from client state (ADR-0026); fetch the record from a JSON endpoint inside the drawer. Never make "open drawer" an Inertia visit that waits for props. |

## Checklist

- Click a sidebar item with the network throttled to "Slow 4G": the active item and the page skeleton change immediately.
- Open a detail drawer on a slow network: the panel slides in with its skeleton before the request ends.
- Make one endpoint fail: only that block shows an error.
- Open the same page as two roles: the address is the same, and only the content and the menu differ.
