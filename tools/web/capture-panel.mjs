// SPDX-License-Identifier: MIT
/**
 * Tangkapan panel admin (F-10 sampai F-24). Dari akar proyek, dengan web dan API berjalan:
 *
 *     node tools/web/capture-panel.mjs [--base http://localhost:3301] [--tag sebelum] [--only dashboard,menu]
 *
 * Masuk SEKALI lewat form login dengan akun di `apps/api/.env` (ADMIN_BOOTSTRAP_EMAIL dan
 * ADMIN_BOOTSTRAP_PASSWORD, atau PANEL_EMAIL dan PANEL_PASSWORD di environment), lalu memakai ulang
 * sesinya, karena loginLimiter hanya mengizinkan lima per menit. Kredensial tidak pernah dicetak.
 * Menyimpan tangkapan halaman penuh 1440 dan 390 ke `.screenshots/panel/<rute>-<lebar>-<tag>.png`
 * dan mencatat galat konsol per halaman. `--state <berkas>` menyimpan sesi untuk `check-layout --storage`;
 * berkas itu memuat cookie sesi, jadi simpan di luar repo (folder scratchpad) dan hapus sesudahnya.
 */
import { mkdirSync, readFileSync } from "node:fs";

import { chromium } from "playwright";

const args = process.argv.slice(2);
const arg = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const base = arg("--base", "http://localhost:3301");
const tag = arg("--tag", "sebelum");
const only = arg("--only", "");
const stateOut = arg("--state", "");

const ROUTES = [
  "dashboard", "menu", "ecommerce", "keliling", "category", "outlet", "content",
  "timeline", "seo", "kontak", "profil", "pengguna", "pesan",
].filter((r) => !only || only.split(",").includes(r));
const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

function credentials() {
  if (process.env.PANEL_EMAIL && process.env.PANEL_PASSWORD) {
    return { email: process.env.PANEL_EMAIL, password: process.env.PANEL_PASSWORD };
  }
  const env = Object.fromEntries(
    readFileSync("apps/api/.env", "utf8")
      .split(/\r?\n/)
      .filter((l) => /^[A-Z_]+=/.test(l))
      .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
  );
  return { email: env.ADMIN_BOOTSTRAP_EMAIL, password: env.ADMIN_BOOTSTRAP_PASSWORD };
}

const out = ".screenshots/panel";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

const login = await browser.newContext({ viewport: WIDTHS[0] });
{
  const page = await login.newPage();
  const { email, password } = credentials();
  await page.goto(`${base}/login`, { waitUntil: "load" });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email);
  await page.locator('input[type="password"], input[name="password"]').first().fill(password);
  await Promise.all([
    page.waitForURL(/\/dashboard/, { timeout: 20000 }),
    page.locator('button[type="submit"]').first().click(),
  ]);
}
const state = await login.storageState(stateOut ? { path: stateOut } : undefined);
await login.close();

const report = [];
for (const viewport of WIDTHS) {
  const context = await browser.newContext({ viewport, storageState: state });
  for (const route of ROUTES) {
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    await page.goto(`${base}/${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const file = `${out}/${route}-${viewport.width}-${tag}.png`;
    await page.screenshot({ path: file, fullPage: true });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    report.push({ route, width: viewport.width, height, overflowX, errors: errors.length, first: errors[0] ?? "" });
    await page.close();
  }
  await context.close();
}
await browser.close();
console.table(report);
