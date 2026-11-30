---
name: e2e-testing
type: reference
scope: global
version: 0.1.0
status: draft
description: End-to-end tests with Playwright for the critical journeys of the three stacks - which flows deserve one, accessible locators, seeded login state, waiting on state instead of time, flaky test handling, artifacts, and how to run them against each starter.
depends_on: [ui-behavior, navigation-and-loading, dependency-currency]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "One journey test per critical flow named in the feature spec runs green three times in a row (--repeat-each=3) against the local app with seeded data, using role or label locators only"
source:
  url: https://github.com/affaan-m/ECC/tree/main/skills/e2e-testing
  license: MIT
  commit: 90606c8315ee09cafc303515c5f33024db6b9882
  retrieved: "2026-10-26"
---

# E2E testing

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

End-to-end tests drive a real browser through a real app. They are slow and the first to break when the UI changes, so a project keeps few of them and makes each one count. Unit, feature, and component tests carry the rest (`skills/tdd-workflow/SKILL.md`).

## Which flows get one

Write a journey test only for flows the feature spec marks critical, typically:

- sign in, sign out, and the first page after login;
- the main create flow of the product (an order, a transaction, a booking) through to its confirmation;
- anything that moves money or stock;
- a permission boundary a user can see (a member does not see or reach the admin page).

One test per journey, happy path plus the one failure the user is most likely to hit. Validation details, empty states, and formatting stay in component and feature tests.

## Setup

- `@playwright/test` as a dev dependency of the web app (latest stable, seven-day rule), tests in `tests/e2e/` (starter A) or `apps/web/tests/e2e/` (B and C).
- Browsers are installed per project with `npx playwright install chromium`; CI uses `--with-deps`. This is a project-local install, never global.
- One project in the config is enough to start: Desktop Chrome. Add a phone viewport (`devices['Pixel 7']`) for journeys that users mostly do on a phone.

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'], storageState: 'tests/e2e/.auth/admin.json' }, dependencies: ['setup'] },
  ],
  webServer: {
    command: 'php artisan serve --port=8000',
    url: 'http://127.0.0.1:8000/up',
    reuseExistingServer: !process.env.CI,
  },
});
```

| Starter | `webServer.command` | Base URL | Before the run |
| --- | --- | --- | --- |
| A, Laravel + Inertia | `php artisan serve --port=8000` (after `npm run build`) | `http://127.0.0.1:8000` | `php artisan migrate:fresh --seed` on the local test database |
| B, Next.js + Go | two servers: the Go API (`go run ./cmd/api serve`) and `npm run start` in `apps/web` | `http://127.0.0.1:3000` | local database migrated and seeded (`go run ./cmd/api migrate`, `seed`) |
| C, Next.js + Express | the Express API (`npm run start`) and `npm run start` in `apps/web` | `http://127.0.0.1:3000` | `npx prisma migrate reset` on the local database, then the seed |

`webServer` accepts an array for the two-server stacks. Never point E2E tests at a shared or production database.

## Signing in once

A setup project signs in with the seeded test account and saves the session; the journeys reuse it.

```ts
// tests/e2e/auth.setup.ts
import { test as setup, expect } from '@playwright/test';

setup('sign in as the seeded admin', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.E2E_EMAIL ?? 'test@example.com');
  await page.getByLabel('Password').fill(process.env.E2E_PASSWORD ?? 'password');
  await page.getByRole('button', { name: /masuk|log in/i }).click();
  await expect(page.getByRole('heading', { name: /dashboard|halo/i })).toBeVisible();
  await page.context().storageState({ path: 'tests/e2e/.auth/admin.json' });
});
```

A second setup test signs in as a seeded member and saves `member.json` the same way. The accounts come from the project's seeder; `tests/e2e/.auth/` is in `.gitignore`. Real credentials never appear in tests or CI logs.

## Locators

Find elements the way a user does. The ui-react components carry roles and labels for this.

| Prefer | Example |
| --- | --- |
| Role and accessible name | `page.getByRole('button', { name: 'Simpan' })` |
| Label of a field | `page.getByLabel('Nama lengkap')` |
| Visible text of non-interactive content | `page.getByText('Belum ada pesanan')` |
| Scoped search | `page.getByRole('row', { name: /INV-0042/ }).getByRole('button', { name: 'Hapus' })` |

`data-testid` only for elements with no role, label, or stable text (a chart canvas). CSS classes and XPath are never locators: the visual style changes them.

## Waiting

Playwright waits for locators and web-first assertions. Wait for the state the user sees, never for time.

```ts
// Wrong: guesses how long the server takes.
await page.waitForTimeout(2000);

// Right: the toast and the new row are the result the user waits for.
await page.getByRole('button', { name: 'Simpan' }).click();
await expect(page.getByText('Pesanan dibuat')).toBeVisible();
await expect(page.getByRole('row', { name: /INV-0043/ })).toBeVisible();
```

Skeletons appear only after a short delay (`references/frontend/navigation-and-loading.md`), so assert on the content, not on the skeleton.

## A journey test

```ts
// tests/e2e/orders.spec.ts
import { test, expect } from '@playwright/test';

test('a new order appears in the list after saving', async ({ page }) => {
  await page.goto('/orders');
  await page.getByRole('button', { name: 'Tambah pesanan' }).click();

  const drawer = page.getByRole('dialog', { name: 'Tambah pesanan' });
  await drawer.getByLabel('Pelanggan').fill('Jane Doe');
  await drawer.getByLabel('Jumlah').fill('2');
  await drawer.getByRole('button', { name: 'Simpan' }).click();

  await expect(page.getByText('Pesanan dibuat')).toBeVisible();
  await expect(page.getByRole('row', { name: /Jane Doe/ })).toBeVisible();
});

test('a member cannot open the user admin page', async ({ browser }) => {
  const context = await browser.newContext({ storageState: 'tests/e2e/.auth/member.json' });
  const page = await context.newPage();
  await page.goto('/users');
  await expect(page.getByRole('heading', { name: /tidak punya akses/i })).toBeVisible();
  await context.close();
});
```

Each test creates the data it needs or relies on the seed; tests never depend on each other's order. Use fictional names (`rules/global/writing-and-visual-style.md`).

## Flaky tests

- Reproduce before fixing: `npx playwright test orders.spec.ts --repeat-each=10`.
- Usual causes: waiting on time, a locator that matches two elements, data shared between tests, an animation still running (use the reduced-motion emulation: `use: { contextOptions: { reducedMotion: 'reduce' } }`).
- A test that cannot be fixed now is marked `test.fixme(true, '<reason and issue link>')`, listed in the feature spec, and fixed before the release. Retries in CI hide flakiness; they never count as the fix.

## Artifacts and CI

- `trace: 'on-first-retry'` and `screenshot: 'only-on-failure'` keep the evidence for failures only. Open a trace with `npx playwright show-trace`.
- CI runs the suite after the unit and feature tests, uploads `playwright-report/` as an artifact, and fails the pipeline on any failed test.
- Report failures with the test name, file and line, the error, and the screenshot or trace path.

## Not in E2E

- Every validation message (feature tests cover them).
- Visual details of a style (checked in the catalog and the browser).
- Third-party pages (payment gateways): stop at the redirect and test the webhook handler with feature tests.
