---
name: realtime-and-jobs
type: reference
scope: global
version: 0.1.1
status: draft
description: Choosing polling, SSE, WebSocket, or a queue for live updates and background work, what each hosting class allows, private channel authorization, and scheduling, with executable polling and schedule examples in starter A.
depends_on: [security-baseline, caching]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Starter A tests/Feature/Jobs/ScheduleTest.php and resources/js/lib/polling.test.ts pass"
---

# Realtime and background jobs

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Pick the simplest mechanism that meets the need. The hosting answer (class B) limits the choice before anything else.

## Choosing

| Need | Use | Example |
| --- | --- | --- |
| A status that changes every few seconds to minutes, seen by one user | **Polling** | Import progress, payment status, "verifikasi menunggu" count |
| A one-way stream from server to browser | **SSE** | Long report generation log, live counter on a public page |
| Two-way, low latency, many clients | **WebSocket** | Live event control, chat, collaborative editing |
| Work longer than a request should take (> ~2 s) or that may retry | **Queue** | Sending email/WhatsApp, image derivatives, exports, imports |
| Recurring maintenance | **Scheduler** | Upload purge and prune, reminders, reconciliations |

Upload progress does not use any of these: the browser already knows it from the upload promises (PLAN "Toast").

## What each hosting class allows

| Hosting | Polling | SSE | WebSocket | Queue |
| --- | --- | --- | --- | --- |
| Shared hosting (Laravel) | yes | risky (PHP workers held open) | only a managed service: Pusher or Ably | `database` driver + cron |
| VPS / Docker (Laravel) | yes | yes | Laravel Reverb (long-running process) or a managed service | `database` or Redis + `queue:work` under a supervisor |
| Next.js on Vercel | yes | short-lived only | **no** server WebSocket; use the Go/Express service or a managed service | in the Go/Express service |
| Go / Express in Docker | yes | yes | Go: a WebSocket library + Redis pub/sub across instances. Express: `ws` or socket.io + Redis adapter | worker process (asynq in Go, BullMQ in Node) |

Laravel Reverb needs a process that runs forever, so it cannot run on shared hosting.

## Polling (default for v1)

Use TanStack Query's `refetchInterval` with `pollingInterval()` (starter A `resources/js/lib/polling.ts`):

```ts
const status = useQuery({
    queryKey: ['import', id],
    queryFn: () => http.get<ImportStatus>(`/api/imports/${id}`),
    refetchInterval: (query) =>
        pollingInterval(5_000, {
            failures: query.state.fetchFailureCount,
            done: query.state.data?.data.status === 'finished',
        }),
});
```

- The interval backs off after failures (5 s, 10 s, 20 s … up to 60 s) and stops when the record reaches a final state.
- TanStack Query pauses interval refetches while the tab is hidden.
- The endpoint is a small, indexed, authorized read under the API contract. It has its own rate limit when many users poll.

## Queue and scheduler (Laravel)

- Queue driver: `QUEUE_CONNECTION=database` (starter A). Jobs implement `ShouldQueue`; retries and backoff are set on the job (`$tries`, `backoff()`); a job is idempotent because it may run twice.
- Dispatch after the transaction commits (`->afterCommit()`), so the job never sees missing data.
- Scheduler: tasks live in `routes/console.php` with `withoutOverlapping()`. Production needs one cron line:

  ```cron
  * * * * * cd /path/to/app && php artisan schedule:run >> /dev/null 2>&1
  ```

- Shared hosting has no long-running worker. Let the scheduler drain the queue: `Schedule::command('queue:work --stop-when-empty --max-time=50')->everyMinute()->withoutOverlapping();`
- VPS: run `php artisan queue:work` under Supervisor or a container, restarted on deploy (`queue:restart`).

## Broadcasting (when a project needs WebSocket)

Not installed in starter A; adding it is a per-project decision (hosting + cost). When chosen:

1. `php artisan install:broadcasting` (Reverb on VPS, or Pusher/Ably keys on shared hosting). Inside the workbench, add `--no-scripts` to any composer command.
2. Every private channel authorizes in `routes/channels.php` with a policy, never with a role name:

   ```php
   Broadcast::channel('orders.{order}', fn (User $user, Order $order) => $user->can('view', $order));
   ```

3. Broadcast events carry ids and status only. The client refetches details through the authorized API, so a leaked event never leaks data.
4. Polling stays as the fallback when the socket is disconnected.

## Executable examples (starter A)

| Example | Test |
| --- | --- |
| Upload cleanup scheduled hourly and daily, without overlap | `tests/Feature/Jobs/ScheduleTest.php` |
| Polling interval with backoff and stop condition | `resources/js/lib/polling.test.ts` |

Broadcasting, SSE, and Go/Express workers are not executed in starter A. They are verified in the project that installs them, or in starters B and C (Phase 9).
