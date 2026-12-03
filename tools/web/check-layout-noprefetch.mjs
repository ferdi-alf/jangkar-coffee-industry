// SPDX-License-Identifier: MIT
/**
 * Pembungkus check-layout.mjs yang memblokir prefetch RSC ke halaman situs yang belum dibangun
 * (Menu, Tentang, Kontak, Keliling, sampai F-03 sampai F-06 selesai). Respons 404 prefetch itu
 * membuat `networkidle` tidak pernah tercapai, jadi check-layout berhenti dengan timeout, bukan
 * dengan temuan (CLAUDE.md, docs/design/slices/beranda-layout.md). Hapus berkas ini begitu semua
 * halaman di SITE_ROUTES ada.
 *
 * Argumen diteruskan apa adanya ke check-layout. Dari akar proyek:
 *     node tools/web/check-layout-noprefetch.mjs --url http://localhost:3301/id/produk --widths 1440,390
 */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

import { chromium } from "playwright";

const UNBUILT = /\/(id|en)\/(menu|tentang|about|kontak|contact)(\/|\?|$)/;

const launch = chromium.launch.bind(chromium);
chromium.launch = async (...args) => {
  const browser = await launch(...args);
  const block = (target) =>
    target.route(
      (url) => UNBUILT.test(url.pathname + url.search) && url.searchParams.has("_rsc"),
      (route) => route.abort(),
    );
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...a) => {
    const context = await newContext(...a);
    await block(context);
    return context;
  };
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (...a) => {
    const page = await newPage(...a);
    await block(page);
    return page;
  };
  return browser;
};

// check-layout hanya berjalan bila ia skrip utamanya (penjaga di akhir berkasnya), jadi argv[1] menunjuk ke sana.
const target = resolve(".workbench/skills/visual-qa/scripts/check-layout.mjs");
process.argv[1] = target;
await import(pathToFileURL(target).href);
