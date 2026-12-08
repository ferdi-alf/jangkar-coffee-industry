// SPDX-License-Identifier: MIT
/**
 * Tangkapan panel admin (F-10 sampai F-24). Dari akar proyek, dengan web dan API berjalan:
 *
 *     node tools/web/capture-panel.mjs [opsi]
 *
 * PERINGATAN PRODUKSI: API lokal menulis ke basis data PRODUKSI. Alat ini tidak pernah mengirim
 * permintaan tulis ke `/api` yang tidak ditiru. Pemblokir tulis (rute `**` + `/api/**` pertama yang
 * dipasang di tiap halaman) membatalkan setiap method selain GET, HEAD, dan OPTIONS dengan
 * `blockedbyclient` dan mencatatnya sebagai `writesBlocked`. Satu-satunya tulis yang lolos adalah
 * POST `/api/auth/login` di langkah masuk (konteks terpisah yang menolak tulis lain). Tiruan
 * (`--mock`, `--mock-file`) dipasang SESUDAH pemblokir sehingga menang (Playwright memeriksa rute
 * yang terakhir didaftarkan lebih dulu). Jangan pernah mencabut pemblokir.
 *
 * Opsi:
 *   --base <url>        alamat web (default http://localhost:3301)
 *   --tag <nama>        akhiran berkas (default "sebelum")
 *   --only a,b          hanya rute ini (dashboard, menu, ecommerce, keliling, category, outlet,
 *                       content, timeline, seo, kontak, profil, pengguna, pesan)
 *   --widths 1440,390   lebar viewport (default 1440,390; tinggi 900 untuk >= 768, selain itu 844)
 *   --no-shots          hanya laporan, tanpa PNG
 *   --state <berkas>    simpan sesi (cookie!) untuk `check-layout --storage`; simpan di luar repo
 *   --storage <berkas>  pakai berkas sesi yang ada dan LEWATI login (loginLimiter tidak terpicu)
 *   --role staff        tiru peran staff: GET /api/auth/me asli diambil lalu `data.user.role`
 *                       diganti "staff" dan `data.permissions` diganti STAFF_PERMISSIONS, diurai
 *                       dari apps/api/src/shared/constants/permissions.ts (gagal keras bila kosong)
 *   --mock a,b          skenario tiruan, boleh beberapa:
 *       error           semua GET /api/* selain auth/me dan csrf dijawab 500 INTERNAL
 *       empty           GET daftar dijawab {data:[],meta:{page:1,perPage:20,total:0,totalPages:0}}.
 *                       Hanya endpoint daftar yang dikenal (products, categories, outlets, users,
 *                       timeline, media, contact, contact/messages; tanpa sub-jalur lain). Endpoint
 *                       objek (/stats/overview, /settings/*, /content/*) dibiarkan asli karena
 *                       bentuknya tidak dipastikan; tiru lewat --mock-file bila perlu.
 *       soldout-ok      PATCH /api/products/<id>/sold-out dijawab 200 {data:{id,isSoldOut}} dari badan
 *       soldout-reject  PATCH sold-out dijawab 403 FORBIDDEN
 *       me-500          GET auth/me dijawab 500
 *       me-401          GET auth/me dijawab 401 UNAUTHENTICATED
 *   --mock-file <js>    modul `export default async function (page) {}` yang memasang page.route
 *                       tambahan (422 per form, PATCH channels, dst.); didaftarkan terakhir
 *   --interact <js>     modul `export default async function (page, ctx) {}` yang dijalankan sesudah
 *                       halaman dimuat dan sebelum tangkapan; ctx = {route, width, role, mocks}
 *
 * Masuk SEKALI lewat form login dengan akun di `apps/api/.env` (ADMIN_BOOTSTRAP_EMAIL dan
 * ADMIN_BOOTSTRAP_PASSWORD, atau PANEL_EMAIL dan PANEL_PASSWORD di environment), lalu memakai ulang
 * sesinya. Kredensial tidak pernah dicetak. Tangkapan halaman penuh ke
 * `.screenshots/panel/<rute>-<lebar>-<tag>[-staff].png`; laporan JSON per rute ke
 * `.screenshots/panel/report-<tag>.json` dan tabel ringkas ke stdout.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

const args = process.argv.slice(2);
const arg = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const base = arg("--base", "http://localhost:3301");
const tag = arg("--tag", "sebelum");
const only = arg("--only", "");
const stateOut = arg("--state", "");
const storageIn = arg("--storage", "");
const role = arg("--role", "");
const mocks = arg("--mock", "").split(",").filter(Boolean);
const mockFile = arg("--mock-file", "");
const interactFile = arg("--interact", "");
const noShots = args.includes("--no-shots");
const widthList = arg("--widths", "1440,390").split(",").map((w) => Number(w.trim()));

const KNOWN_MOCKS = ["error", "empty", "soldout-ok", "soldout-reject", "me-500", "me-401"];
for (const m of mocks) if (!KNOWN_MOCKS.includes(m)) throw new Error(`--mock tidak dikenal: ${m}`);
if (role && role !== "staff" && role !== "owner") throw new Error(`--role hanya mendukung "staff", bukan "${role}"`);
if (widthList.some((w) => !Number.isFinite(w) || w < 200)) throw new Error("--widths tidak valid");

const ROUTES = [
  "dashboard", "menu", "ecommerce", "keliling", "category", "outlet", "content",
  "timeline", "seo", "kontak", "profil", "pengguna", "pesan",
].filter((r) => !only || only.split(",").includes(r));
const WIDTHS = widthList.map((width) => ({ width, height: width >= 768 ? 900 : 844 }));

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

function staffPermissions() {
  const src = readFileSync("apps/api/src/shared/constants/permissions.ts", "utf8");
  const block = src.match(/const STAFF_PERMISSIONS: readonly Permission\[\] = \[([\s\S]*?)\];/);
  const list = block ? [...block[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]) : [];
  if (list.length === 0) throw new Error("STAFF_PERMISSIONS kosong atau tidak terbaca");
  return list;
}

const STAFF = role === "staff" ? staffPermissions() : [];
const isWrite = (method) => !["GET", "HEAD", "OPTIONS"].includes(method);
const apiPath = (url) => new URL(url).pathname.replace(/^\/api\//, "").replace(/\/+$/, "");
const json = (status, body) => ({ status, contentType: "application/json", body: JSON.stringify(body) });
const LIST_PATHS = /^(products|categories|outlets|users|timeline|media|contact|contact\/messages)$/;

async function loadModule(file) {
  const mod = await import(pathToFileURL(resolve(file)).href);
  if (typeof mod.default !== "function") throw new Error(`${file} harus mengekspor fungsi default`);
  return mod.default;
}
const mockFn = mockFile ? await loadModule(mockFile) : null;
const interactFn = interactFile ? await loadModule(interactFile) : null;

async function installRoutes(page, writesBlocked) {
  // 1. Pemblokir tulis, didaftarkan PERTAMA (diperiksa terakhir; tiruan di bawah menang).
  await page.route("**/api/**", (route) => {
    const req = route.request();
    if (isWrite(req.method())) {
      writesBlocked.push({ route: apiPath(req.url()), method: req.method(), url: req.url() });
      return route.abort("blockedbyclient");
    }
    return route.fallback();
  });

  // 2. Peran staff: ambil /auth/me asli lalu ganti peran dan izin. Envelope sukses {data:{user,permissions}}.
  if (role === "staff") {
    await page.route("**/api/auth/me", async (route) => {
      if (route.request().method() !== "GET") return route.fallback();
      const res = await route.fetch();
      if (!res.ok()) return route.fulfill({ response: res });
      const body = await res.json();
      if (!body?.data?.user) return route.fulfill({ response: res });
      body.data.user.role = "staff";
      body.data.permissions = STAFF;
      return route.fulfill({ response: res, body: JSON.stringify(body), contentType: "application/json" });
    });
  }

  // 3. Skenario tiruan.
  if (mocks.includes("empty")) {
    await page.route("**/api/**", (route) => {
      const req = route.request();
      if (req.method() !== "GET" || !LIST_PATHS.test(apiPath(req.url()))) return route.fallback();
      return route.fulfill(json(200, { data: [], meta: { page: 1, perPage: 20, total: 0, totalPages: 0 } }));
    });
  }
  if (mocks.includes("error")) {
    await page.route("**/api/**", (route) => {
      const req = route.request();
      const p = apiPath(req.url());
      if (req.method() !== "GET" || p === "auth/me" || p === "csrf") return route.fallback();
      return route.fulfill(json(500, { error: { code: "INTERNAL", message: "x" } }));
    });
  }
  if (mocks.includes("soldout-ok") || mocks.includes("soldout-reject")) {
    await page.route("**/api/products/*/sold-out", (route) => {
      const req = route.request();
      if (req.method() !== "PATCH") return route.fallback();
      if (mocks.includes("soldout-reject")) {
        return route.fulfill(json(403, { error: { code: "FORBIDDEN", message: "x" } }));
      }
      const id = apiPath(req.url()).split("/")[1];
      let isSoldOut = true;
      try { isSoldOut = Boolean(JSON.parse(req.postData() ?? "{}").isSoldOut); } catch { /* badan bukan JSON */ }
      return route.fulfill(json(200, { data: { id, isSoldOut } }));
    });
  }
  if (mocks.includes("me-500") || mocks.includes("me-401")) {
    await page.route("**/api/auth/me", (route) => {
      if (route.request().method() !== "GET") return route.fallback();
      return mocks.includes("me-401")
        ? route.fulfill(json(401, { error: { code: "UNAUTHENTICATED", message: "x" } }))
        : route.fulfill(json(500, { error: { code: "INTERNAL", message: "x" } }));
    });
  }

  // 4. Tiruan khusus pemanggil, TERAKHIR supaya menang.
  if (mockFn) await mockFn(page);
}

const out = ".screenshots/panel";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

let state;
if (storageIn) {
  state = storageIn;
} else {
  const login = await browser.newContext({ viewport: WIDTHS[0] });
  const page = await login.newPage();
  // Konteks masuk: hanya POST /api/auth/login yang boleh menulis.
  await page.route("**/api/**", (route) => {
    const req = route.request();
    if (isWrite(req.method()) && !(req.method() === "POST" && apiPath(req.url()) === "auth/login")) {
      return route.abort("blockedbyclient");
    }
    return route.fallback();
  });
  const { email, password } = credentials();
  await page.goto(`${base}/login`, { waitUntil: "load" });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email);
  await page.locator('input[type="password"], input[name="password"]').first().fill(password);
  await Promise.all([
    page.waitForURL(/\/dashboard/, { timeout: 20000 }),
    page.locator('button[type="submit"]').first().click(),
  ]);
  state = await login.storageState(stateOut ? { path: stateOut } : undefined);
  await login.close();
}

const report = [];
for (const viewport of WIDTHS) {
  const context = await browser.newContext({ viewport, storageState: state });
  for (const route of ROUTES) {
    const page = await context.newPage();
    const errors = [];
    const writesBlocked = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    await installRoutes(page, writesBlocked);
    await page.goto(`${base}/${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    if (interactFn) {
      await interactFn(page, { route, width: viewport.width, role: role || "owner", mocks });
      await page.waitForTimeout(300);
    }
    if (!noShots) {
      const file = `${out}/${route}-${viewport.width}-${tag}${role ? `-${role}` : ""}.png`;
      await page.screenshot({ path: file, fullPage: true });
    }
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    report.push({
      route,
      width: viewport.width,
      role: role || "owner",
      scrollWidth,
      overflowX: scrollWidth > viewport.width,
      errors: errors.length,
      first: errors[0] ?? "",
      writesBlocked,
    });
    await page.close();
  }
  await context.close();
}
await browser.close();

writeFileSync(`${out}/report-${tag}.json`, JSON.stringify(report, null, 2));
console.table(
  report.map((r) => ({ ...r, writesBlocked: r.writesBlocked.length })),
);
for (const r of report) {
  for (const w of r.writesBlocked) console.log(`BLOCKED ${r.route}@${r.width}: ${w.method} ${w.route}`);
}
