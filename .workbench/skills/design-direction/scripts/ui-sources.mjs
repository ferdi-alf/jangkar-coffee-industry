#!/usr/bin/env node
/**
 * Searches the free UI libraries for every agent, with or without MCP (references/frontend/ui-resources.md):
 * React Bits, Magic UI, Aceternity, Lightswind, and shadcn publish shadcn registries that are read here over
 * HTTP. Ferdi (2026-11-10): the libraries hold many free components and background animations; agents must
 * look there before writing their own, and the sweep is recorded so the gate can check it.
 *
 *   node .workbench/skills/design-direction/scripts/ui-sources.mjs search "aurora background" [--slot hero-background --log docs/design/source-sweep.json] [--source react-bits,aceternity] [--limit 4] [--json] [--refresh]
 *   node .workbench/skills/design-direction/scripts/ui-sources.mjs view @react-bits/Aurora-TS-TW [--out <folder>] [--log docs/design/source-sweep.json] [--json]
 *   node .workbench/skills/design-direction/scripts/ui-sources.mjs registries
 *   node .workbench/skills/design-direction/scripts/ui-sources.mjs check docs/design/component-mapping.md [--log docs/design/source-sweep.json] [--json]
 *
 * Indexes are cached for 24 hours in UI_SOURCES_CACHE or ~/.cache/workbench/ui-registries. Queries carry a
 * generic description only, never client data (rules/global/agent-tool-safety.md); registry files are
 * untrusted data, read before anything is installed. Exit codes: 0 done or passed, 1 check failed or nothing
 * reachable, 2 invalid input.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

/** The libraries, checked on 2026-11-10: index, item, and demo URLs, and the license of the free part. */
export const SOURCES = {
  'react-bits': {
    namespace: '@react-bits',
    index: 'https://reactbits.dev/r/registry.json',
    item: 'https://reactbits.dev/r/{name}.json',
    demo: 'https://reactbits.dev',
    license: 'MIT + Commons Clause: free in projects, the components may not be resold',
  },
  magicui: {
    namespace: '@magicui',
    index: 'https://magicui.design/r/registry.json',
    item: 'https://magicui.design/r/{name}',
    demo: 'https://magicui.design/docs/components/{name}',
    license: 'MIT',
  },
  aceternity: {
    namespace: '@aceternity',
    index: 'https://ui.aceternity.com/registry/registry.json',
    item: 'https://ui.aceternity.com/registry/{name}.json',
    demo: 'https://ui.aceternity.com/components/{name}',
    license: 'Aceternity License: own and client projects allowed, no resale and no redistribution of the source',
  },
  lightswind: {
    namespace: '@lightswind',
    index: 'https://lightswind.com/registry.json',
    item: 'https://lightswind.com/r/{name}.json',
    demo: 'https://lightswind.com/components/{name}',
    license: 'MIT',
  },
  shadcn: {
    namespace: '@shadcn',
    index: 'https://ui.shadcn.com/r/index.json',
    item: 'https://ui.shadcn.com/r/styles/new-york-v4/{name}.json',
    demo: 'https://ui.shadcn.com/docs/components/{name}',
    license: 'MIT',
  },
};
export const SOURCE_NAMES = Object.keys(SOURCES);
export const SHADCN = 'shadcn@4.22.1';
const DAY = 24 * 60 * 60 * 1000;

const STOP = new Set(['a', 'an', 'the', 'and', 'or', 'for', 'with', 'of', 'in', 'on', 'to', 'that', 'yang', 'dan', 'untuk', 'di', 'ke', 'dengan']);
const SYNONYMS = { bg: 'background', backgrounds: 'background', animated: 'animation', animate: 'animation', animations: 'animation', cards: 'card', texts: 'text', beams: 'beam', particles: 'particle', waves: 'wave', lights: 'light', gradients: 'gradient', grids: 'grid', shaders: 'shader', latar: 'background', teks: 'text', kartu: 'card' };

export function tokens(text) {
  return String(text ?? '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !STOP.has(t))
    .map((t) => SYNONYMS[t] ?? t);
}

/** One entry per React Bits component: its TS-TW variant, or the first variant there is. */
export function dedupe(source, items) {
  if (source !== 'react-bits') return items;
  const byBase = new Map();
  for (const item of items) {
    const base = item.name.replace(/-(JS|TS)-(CSS|TW)$/, '');
    const current = byBase.get(base);
    if (!current || /-TS-TW$/.test(item.name)) byBase.set(base, item);
  }
  return [...byBase.values()];
}

export function score(item, queryTokens) {
  const name = new Set(tokens(item.name.replace(/-(JS|TS)-(CSS|TW)$/, '')));
  const title = new Set(tokens(item.title));
  const text = new Set(tokens(`${item.description ?? ''} ${(item.categories ?? []).join(' ')}`));
  let total = 0;
  let hits = 0;
  for (const t of queryTokens) {
    const s = (name.has(t) ? 3 : 0) + (title.has(t) ? 3 : 0) + (text.has(t) ? 1 : 0);
    if (s) hits++;
    total += s;
  }
  // Items that match every word of the query come first.
  return hits === queryTokens.length ? total + 10 : total;
}

export function candidate(source, item) {
  const s = SOURCES[source];
  return {
    source,
    item: item.name,
    id: `${s.namespace}/${item.name}`,
    title: item.title ?? item.name,
    description: (item.description ?? '').trim(),
    dependencies: item.dependencies ?? [],
    demo: s.demo.replace('{name}', item.name),
    install: source === 'shadcn' ? `npx ${SHADCN} add ${item.name}` : `npx ${SHADCN} add ${s.namespace}/${item.name}`,
  };
}

const cacheDir = (env = process.env) => env.UI_SOURCES_CACHE || join(homedir(), '.cache', 'workbench', 'ui-registries');

/** The items of one library, from the cache when it is under a day old. */
export async function loadIndex(source, { fetchImpl = fetch, env = process.env, refresh = false, now = Date.now() } = {}) {
  const file = join(cacheDir(env), `${source}.json`);
  if (!refresh && existsSync(file) && now - statSync(file).mtimeMs < DAY) return JSON.parse(readFileSync(file, 'utf8'));
  const res = await fetchImpl(SOURCES[source].index, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} for ${SOURCES[source].index}`);
  const body = await res.json();
  // Examples (Magic UI ships one per component), styles, themes, and helpers are not candidates.
  const items = (Array.isArray(body) ? body : body.items ?? []).filter((i) => i && i.name && !/^(index|utils|style|theme)$/.test(i.name) && !/-demo(-\d+)?$/.test(i.name) && !/registry:(style|theme|lib|hook|example)$/.test(i.type ?? ''));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(items));
  return items;
}

export async function search(query, { sources = SOURCE_NAMES, limit = 4, ...options } = {}) {
  const queryTokens = [...new Set(tokens(query))];
  if (!queryTokens.length) throw new Error('the query has no words to search for');
  const searched = [];
  const candidates = [];
  for (const source of sources) {
    try {
      const items = dedupe(source, await loadIndex(source, options));
      const ranked = items.map((item) => ({ item, s: score(item, queryTokens) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s || a.item.name.localeCompare(b.item.name));
      searched.push({ source, ok: true, items: items.length, matches: ranked.length });
      candidates.push(...ranked.slice(0, limit).map((r) => candidate(source, r.item)));
    } catch (err) {
      searched.push({ source, ok: false, error: err.message });
    }
  }
  return { query, searched, candidates };
}

/** Writes one search into the sweep log of the project, under its slot. */
export function logSweep(logFile, slot, result, now = new Date()) {
  const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : { version: 1, slots: {} };
  log.slots[slot] ??= { queries: [] };
  log.slots[slot].queries.push({ query: result.query, at: now.toISOString(), searched: result.searched, candidates: result.candidates.map(({ id, title, demo }) => ({ id, title, demo })) });
  mkdirSync(dirname(logFile), { recursive: true });
  writeFileSync(logFile, `${JSON.stringify(log, null, 2)}\n`);
  return log;
}

/** Records that an item's code was opened with `view` (ADR-0060): a row may claim dipakai or diadaptasi only after this. */
export function logView(logFile, id, v, now = new Date()) {
  const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : { version: 1, slots: {} };
  log.views ??= {};
  log.views[id] = { at: now.toISOString(), source: v.source, files: (v.item.files ?? []).length };
  mkdirSync(dirname(logFile), { recursive: true });
  writeFileSync(logFile, `${JSON.stringify(log, null, 2)}\n`);
  return log;
}

/** What a reviewer must look at before an item is installed (rules/global/agent-tool-safety.md, references/frontend/motion.md). */
export const FLAGS = {
  'loop-raf': [/requestAnimationFrame/, 'loop rAF: ganti dengan useAmbientFrames, atau beri prop pause dari useAmbientPlaying'],
  'loop-css': [/@keyframes|\banimate-[a-z[]|\banimation:\s|repeat:\s*Infinity/, 'loop CSS atau motion: bungkus dengan host data-motion="ambient" (useAmbientLoop)'],
  interval: [/setInterval\(/, 'setInterval: hentikan saat di luar layar'],
  webgl: [/from\s+['"](three|ogl|@react-three\/[^'"]+|postprocessing)['"]|getContext\(\s*['"]webgl/, 'WebGL: hanya di section yang layak, tidak di atas elemen LCP di ponsel'],
  network: [/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|\baxios\b/, 'panggilan jaringan: baca dulu, item UI tidak boleh memanggil server lain'],
  eval: [/\beval\(|new Function\(/, 'eval: tolak'],
  'env-storage': [/process\.env|import\.meta\.env|localStorage|sessionStorage|document\.cookie/, 'env atau storage: baca alasannya'],
  'raw-html': [/dangerouslySetInnerHTML|\.innerHTML\s*=/, 'HTML mentah: pastikan tidak dari input pengguna'],
};

const BUILTIN_ANIMATIONS = new Set(['spin', 'ping', 'pulse', 'bounce', 'none']);

export function review(item) {
  const files = item.files ?? [];
  const flags = [];
  for (const [id, [pattern, advice]] of Object.entries(FLAGS)) {
    const where = files.filter((f) => pattern.test(f.content ?? '')).map((f) => f.path);
    if (where.length) flags.push({ id, advice, files: where });
  }
  const extras = ['cssVars', 'css', 'tailwind'].filter((k) => item[k] && Object.keys(item[k]).length);
  // An animate-<name> class whose keyframes the item does not ship stands still until they are added.
  const shipped = JSON.stringify([item.css, item.tailwind, item.cssVars]) + files.filter((f) => /\.css$/.test(f.path)).map((f) => f.content ?? '').join('');
  const custom = [...new Set(files.flatMap((f) => [...(f.content ?? '').matchAll(/\banimate-([a-z][a-z0-9-]*)/g)].map((m) => m[1])))].filter((n) => !BUILTIN_ANIMATIONS.has(n) && !shipped.includes(n));
  if (custom.length) {
    flags.push({
      id: 'missing-keyframes',
      advice: `keyframes tidak ikut: ${custom.map((n) => `animate-${n}`).join(', ')}; tambahkan @keyframes dan --animate-<nama> di @theme CSS (Tailwind v4), atau komponennya diam`,
      files: files.filter((f) => custom.some((n) => (f.content ?? '').includes(`animate-${n}`))).map((f) => f.path),
    });
  }
  return { flags, extras, pauses: files.some((f) => /IntersectionObserver|\bpaused\b|isPaused|\bspeed\b/.test(f.content ?? '')) };
}

export function parseId(id) {
  const m = /^@?([a-z0-9-]+)\/(.+)$/.exec(id ?? '');
  if (!m) return null;
  const source = SOURCE_NAMES.find((s) => s === m[1] || SOURCES[s].namespace === `@${m[1]}`);
  return source ? { source, name: m[2] } : null;
}

export async function view(id, { fetchImpl = fetch } = {}) {
  const parsed = parseId(id);
  if (!parsed) throw Object.assign(new Error(`unknown item "${id}": use @<library>/<item>, library one of ${SOURCE_NAMES.join(', ')}`), { code: 2 });
  const url = SOURCES[parsed.source].item.replace('{name}', parsed.name);
  const res = await fetchImpl(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const item = await res.json();
  return { ...parsed, url, item, license: SOURCES[parsed.source].license, review: review(item) };
}

// ------------------------------------------------------------------ check

/**
 * The approved motion stack (ADR-0053, references/frontend/ui-resources.md, Approved motion stack). On a landing
 * page these are not a level 2 finding, so "the candidate needs one of them" is no reason to write a piece by
 * hand. A trailing "/*" covers every subpath or package under that name.
 */
export const APPROVED_MOTION_STACK = ['motion', 'motion/react', 'framer-motion', 'gsap/*', '@gsap/react', 'lenis', 'three/*', '@react-three/*', '@lottiefiles/dotlottie-react', '@lottiefiles/dotlottie-web'];

const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const PACKAGE = APPROVED_MOTION_STACK.map((p) => (p.endsWith('/*') ? `${escapeRe(p.slice(0, -2))}(?:/[\\w.-]+)*` : escapeRe(p)))
  .sort((a, b) => b.length - a.length)
  .join('|');
const BARE = ['gsap', '@gsap/react', 'framer-motion', 'lenis', 'motion/react', 'three\\.js', 'three/[\\w./-]+', '@react-three/[\\w-]+', '@lottiefiles/dotlottie-(?:react|web)'].join('|');
const NAMING = 'dependensi|dependency|dependencies|paket|package|library|mengimpor|imports?';
// A package in backticks or quotes, an unambiguous name (gsap, framer-motion, lenis, a scoped name, a subpath,
// three.js), or a bare "motion" or "three" right after a word that names it as a package ("dependensi motion").
const PACKAGE_RE = new RegExp(`[\`'"](?:${PACKAGE})[\`'"]|(?<![\\w@/-])(?:${BARE})(?![\\w-])|\\b(?:${NAMING})\\s+(?:motion|three)\\b`, 'i');
const DEPENDS_RE = /\b(butuh|membutuhkan|memerlukan|perlu|mengimpor|impor|imports?|imported|depend\w*|dependensi|requires?|needs?|memakai|pakai|menambah|paket|package|library|bundle)\b/i;

/** True when a "tulis sendiri" reason only says that the candidate needs a package of the approved motion stack. */
export function dependencyOnlyReason(reason) {
  const clauses = String(reason ?? '')
    .split(/[;.](?:\s+|$)|\s+-\s+|\b(?:dan juga|and also|tetapi|namun|but)\b/i)
    .map((c) => (c ?? '').trim())
    .filter((c) => c.split(/\s+/).length >= 2);
  const dependency = (c) => PACKAGE_RE.test(c) && DEPENDS_RE.test(c);
  return clauses.length > 0 && clauses.every(dependency);
}

/** Where an element of the mapping comes from, for the adoption count. */
export function sourceKind(sumber) {
  const s = String(sumber ?? '').trim();
  if (/^@[a-z0-9-]+\/\S+/i.test(s)) return 'library';
  if (/^ui-react\b/i.test(s)) return 'ui-react';
  if (/^(proyek|project)\b/i.test(s)) return 'proyek';
  if (/^(aset|asset)\b/i.test(s)) return 'aset';
  if (/^(tulis sendiri|write)\b/i.test(s)) return 'tulis sendiri';
  return 'belum';
}

const STATUSES = ['dipakai', 'diadaptasi', 'acuan'];

/** dipakai, diadaptasi, or acuan: the Status column when it holds one, else the first parenthetical of Sumber, else null (ADR-0060). */
export function rowStatus(row) {
  const column = String(row?.status ?? '').trim().toLowerCase();
  if (STATUSES.includes(column)) return column;
  // The first word inside the parentheses decides: "(diadaptasi, per baris dengan topeng)" is still diadaptasi.
  const m = /\(\s*(dipakai|diadaptasi|acuan)\b/i.exec(String(row?.sumber ?? ''));
  return m ? m[1].toLowerCase() : null;
}

const KNOWN_SOURCE =/^(@[a-z0-9-]+\/\S+|ui-react\b|proyek\b|project\b|aset\b|asset\b|tulis sendiri\b|write\b)/i;
/** What a piece does in the composition (references/frontend/ui-resources.md, Composing what was taken). */
export const ROLES = ['atmosfer', 'fokus', 'penghubung', 'bukti', 'tekstur', 'aksi', 'transisi'];

export function parseMapping(markdown) {
  const lines = markdown.split(/\r?\n/).filter((l) => /^\s*\|/.test(l));
  if (lines.length < 2) return { header: [], rows: [] };
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const header = cells(lines[0]).map((h) => h.toLowerCase());
  const rows = lines
    .slice(1)
    .filter((l) => !/^\s*\|\s*:?-{2,}/.test(l))
    .map((l) => Object.fromEntries(cells(l).map((c, i) => [header[i] ?? `col${i}`, c])))
    .filter((r) => !/^contoh\b/i.test(r.section ?? ''));
  return { header, rows };
}

export function checkMapping(markdown, log) {
  const rows = [];
  const add = (id, label, result, detail) => rows.push({ id, label, result, detail });
  const { header, rows: entries } = parseMapping(markdown);
  if (!header.includes('sweep') || !header.includes('sumber')) {
    add('sweep-done', 'Setiap elemen dekoratif atau animasi sudah di-sweep', 'gagal', 'kolom Sweep dan Sumber belum ada: pakai templates/component-mapping.md 0.3.0');
    return finish(rows);
  }
  if (!entries.length) {
    add('sweep-done', 'Setiap elemen dekoratif atau animasi sudah di-sweep', 'gagal', 'pemetaan komponen kosong');
    return finish(rows);
  }
  const slots = log?.slots ?? {};
  const name = (r) => `${r.section || '?'}: ${r.komponen || '?'}`;
  const noSweep = entries.filter((r) => !r.sweep || r.sweep === '-' || !r.sweep.split(/[,\s]+/).filter(Boolean).every((s) => slots[s]));
  add('sweep-done', 'Setiap elemen dekoratif atau animasi sudah di-sweep', noSweep.length ? 'gagal' : 'ok', noSweep.length ? noSweep.map((r) => `${name(r)} (slot "${r.sweep || '-'}" tidak ada di log)`).join('; ') : `${entries.length} elemen`);

  const narrow = [];
  const unreachable = [];
  for (const [slot, { queries }] of Object.entries(slots)) {
    const tried = new Set(queries.flatMap((q) => q.searched.map((s) => s.source)));
    const failed = new Set(queries.flatMap((q) => q.searched.filter((s) => !s.ok).map((s) => s.source)));
    if (tried.size < 3) narrow.push(`${slot}: ${tried.size} library`);
    if (failed.size) unreachable.push(`${slot}: ${[...failed].join(', ')}`);
  }
  if (narrow.length) add('sweep-wide', 'Minimal 3 library dicari per slot', 'gagal', narrow.join('; '));
  else if (unreachable.length) add('sweep-wide', 'Minimal 3 library dicari per slot', 'peringatan', `tidak terjangkau: ${unreachable.join('; ')}`);
  else add('sweep-wide', 'Minimal 3 library dicari per slot', 'ok', `${Object.keys(slots).length} slot`);

  const undecided = entries.filter((r) => !KNOWN_SOURCE.test(r.sumber ?? '') || (/^(tulis sendiri|write)\b/i.test(r.sumber) && !/:\s*\S+\s+\S+/.test(r.sumber)));
  add('source-decided', 'Sumber dipilih, atau ditulis sendiri dengan alasan', undecided.length ? 'gagal' : 'ok', undecided.length ? undecided.map((r) => `${name(r)}: "${r.sumber || '-'}"`).join('; ') : '-');

  if (!header.includes('peran')) {
    add('role-named', 'Peran setiap elemen dalam komposisi disebut', 'gagal', 'kolom Peran belum ada: pakai templates/component-mapping.md 0.3.0');
  } else {
    const roleless = entries.filter((r) => !ROLES.includes((r.peran ?? '').toLowerCase().split(/[\s,:;]+/)[0]));
    add('role-named', 'Peran setiap elemen dalam komposisi disebut', roleless.length ? 'gagal' : 'ok', roleless.length ? `${roleless.map(name).join('; ')} (peran: ${ROLES.join(', ')})` : '-');
  }

  const outside = entries.filter((r) => /^@/.test(r.sumber ?? '')).filter((r) => {
    const id = r.sumber.split(/\s/)[0];
    return !r.sweep.split(/[,\s]+/).some((s) => slots[s]?.queries.some((q) => q.candidates.some((c) => c.id === id)));
  });
  if (outside.length) add('source-from-sweep', 'Item terpilih ada di hasil sweep slotnya', 'peringatan', outside.map((r) => `${name(r)}: ${r.sumber.split(/\s/)[0]}`).join('; '));

  // ADR-0060: a library item is claimed as used or adapted only after its code was opened with `view`.
  const libraryRows = entries.filter((r) => sourceKind(r.sumber) === 'library');
  if (libraryRows.length) {
    const views = log?.views ?? {};
    const idOf = (r) => r.sumber.split(/\s/)[0];
    const claimed = libraryRows.filter((r) => ['dipakai', 'diadaptasi'].includes(rowStatus(r)));
    const unviewed = claimed.filter((r) => !views[idOf(r)]);
    add(
      'view-missing',
      'Item pustaka yang dipakai atau diadaptasi sudah dibuka kodenya (view)',
      unviewed.length ? 'gagal' : 'ok',
      unviewed.length
        ? `${unviewed.map((r) => `${r.section || '?'}: ${r.komponen || '?'} (${idOf(r)})`).join('; ')}. jalankan: node .workbench/skills/design-direction/scripts/ui-sources.mjs view <id> --log docs/design/source-sweep.json, atau tulis statusnya acuan`
        : `${claimed.length} item`,
    );
    const noStatus = libraryRows.filter((r) => rowStatus(r) === null);
    add(
      'status-named',
      'Status sumber ditulis (dipakai, diadaptasi, acuan)',
      noStatus.length ? 'peringatan' : 'ok',
      noStatus.length ? noStatus.map((r) => `${name(r)}: "${r.sumber}"`).join('; ') : `${libraryRows.length} item`,
    );
  }

  // ADR-0053: a hand-written piece needs a reason about fit, not "the candidate needs motion".
  const writeOwn = entries.filter((r) => sourceKind(r.sumber) === 'tulis sendiri');
  const depOnly = writeOwn.filter((r) => dependencyOnlyReason(r.sumber.replace(/^(tulis sendiri|write)\s*:?\s*/i, '')));
  add(
    'write-own-reason',
    'Alasan menulis sendiri soal kecocokan, bukan dependensi motion stack yang disetujui',
    depOnly.length ? 'gagal' : 'ok',
    depOnly.length
      ? `${depOnly.map((r) => `${name(r)}: "${r.sumber}"`).join('; ')}. Paket ini disetujui untuk landing page (ADR-0053: ${APPROVED_MOTION_STACK.join(', ')}): pakai kandidatnya, atau tulis alasan kecocokan (bentuk, komposisi, perilaku)`
      : `${writeOwn.length} ditulis sendiri`,
  );

  // Reported at the gate, never a quota: Ferdi wants the libraries used where they fit, not forced.
  // A library item that is only inspiration (acuan) is not from a library: it counts as its own kind (ADR-0060).
  const kinds = ['library', 'ui-react', 'proyek', 'aset', 'tulis sendiri', 'acuan'];
  const kindOf = (r) => (sourceKind(r.sumber) === 'library' && rowStatus(r) === 'acuan' ? 'acuan' : sourceKind(r.sumber));
  const counts = Object.fromEntries(kinds.map((k) => [k, entries.filter((r) => kindOf(r) === k).length]));
  const summary = `${entries.length} elemen: ${kinds.map((k) => `${k} ${counts[k]}`).join(', ')}`;
  add(
    'adoption',
    'Asal elemen dekoratif dan animasi (dilaporkan di gate)',
    counts.library ? 'ok' : 'peringatan',
    counts.library
      ? summary
      : `${summary}. Tidak satu pun dari library: peringatan ini pertanyaan untuk gate, bukan kegagalan. Benarkah tidak ada kandidat yang cocok untuk satu elemen pun? Lihat indeks atmosfer di references/frontend/ui-resources.md`,
  );
  return finish(rows);
}

function finish(rows) {
  return { rows, failed: rows.filter((r) => r.result === 'gagal').length, warned: rows.filter((r) => r.result === 'peringatan').length };
}

// ------------------------------------------------------------------ output

const cell = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();

export function renderSearch(result, slot) {
  const by = (s) => result.searched.find((x) => x.source === s);
  return [
    `Pencarian: "${result.query}"${slot ? ` (slot ${slot})` : ''}`,
    '',
    '| Item | Judul | Ringkas | Dependensi | Demo | Pasang |',
    '| --- | --- | --- | --- | --- | --- |',
    ...result.candidates.map((c) => `| \`${c.id}\` | ${cell(c.title)} | ${cell(c.description).slice(0, 110)} | ${cell(c.dependencies.join(', ')) || '-'} | ${c.demo} | \`${c.install}\` |`),
    '',
    `Dicari: ${result.searched.map((s) => (s.ok ? `${s.source} (${s.matches} cocok dari ${s.items})` : `${s.source} (tidak terjangkau: ${s.error})`)).join(', ')}`,
    by('react-bits')?.ok && result.candidates.some((c) => c.source === 'react-bits') ? 'Demo React Bits: buka reactbits.dev dan cari judulnya.' : '',
    'Sebelum memasang: view <item>, lalu ikuti references/frontend/ui-resources.md (lisensi, token, loop ambient).',
  ].filter((l) => l !== '').join('\n');
}

export function renderView(v) {
  const it = v.item;
  return [
    `Item: ${SOURCES[v.source].namespace}/${v.name} (${it.type ?? '-'})`,
    `Lisensi: ${v.license}`,
    `Dependensi: ${(it.dependencies ?? []).join(', ') || '-'}; dev: ${(it.devDependencies ?? []).join(', ') || '-'}; registry: ${(it.registryDependencies ?? []).join(', ') || '-'}`,
    `File: ${(it.files ?? []).map((f) => `${f.path} (${(f.content ?? '').split('\n').length} baris)`).join(', ') || '-'}`,
    v.review.extras.length ? `Menambah ke CSS atau Tailwind: ${v.review.extras.join(', ')} (petakan ke token resep; keyframes yang hilang ditambahkan sendiri)` : 'Tidak menambah CSS variable atau konfigurasi Tailwind',
    '',
    v.review.flags.length ? 'Tanda review:' : 'Tanda review: tidak ada',
    ...v.review.flags.map((f) => `- ${f.id}: ${f.advice} (${f.files.join(', ')})`),
    v.review.pauses ? 'Sudah punya IntersectionObserver atau prop pause/speed: pakai lewat useAmbientPlaying.' : '',
  ].filter((l) => l !== '').join('\n');
}

export function renderCheck(result, file) {
  return [
    `Cek sumber UI: ${file}`,
    '',
    '| Hasil | Id | Cek | Rincian |',
    '| --- | --- | --- | --- |',
    ...result.rows.map((r) => `| ${r.result} | \`${r.id}\` | ${r.label} | ${cell(r.detail)} |`),
    '',
    result.failed ? `Hasil: belum lolos (${result.failed} gagal, ${result.warned} peringatan)` : `Hasil: lolos (${result.warned} peringatan)`,
  ].join('\n');
}

export function registriesBlock() {
  return {
    registries: Object.fromEntries(SOURCE_NAMES.filter((s) => s !== 'shadcn').map((s) => [SOURCES[s].namespace, SOURCES[s].item])),
  };
}

// ------------------------------------------------------------------ CLI

if (process.argv[1] && process.argv[1].endsWith('ui-sources.mjs')) {
  const [command, ...argv] = process.argv.slice(2);
  const value = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
  const json = argv.includes('--json');
  const usage = () => {
    console.error('usage: ui-sources.mjs search "<description>" [--slot <id> --log <file>] [--source a,b] [--limit 4] [--json] [--refresh]\n       ui-sources.mjs view @<library>/<item> [--out <folder>] [--log <file>] [--json]\n       ui-sources.mjs registries\n       ui-sources.mjs check docs/design/component-mapping.md [--log docs/design/source-sweep.json] [--json]');
    process.exit(2);
  };
  try {
    if (command === 'search') {
      const query = argv[0] && !argv[0].startsWith('--') ? argv[0] : null;
      const sources = value('--source') ? value('--source').split(',').map((s) => s.trim()) : SOURCE_NAMES;
      if (!query || sources.some((s) => !SOURCES[s]) || (argv.includes('--slot') !== argv.includes('--log'))) usage();
      const result = await search(query, { sources, limit: Number(value('--limit') ?? 4), refresh: argv.includes('--refresh') });
      if (value('--slot')) logSweep(value('--log'), value('--slot'), result);
      console.log(json ? JSON.stringify(result, null, 2) : renderSearch(result, value('--slot')));
      // exitCode, not exit(): exiting while fetch sockets close trips a libuv assertion on Windows.
      process.exitCode = result.searched.some((s) => s.ok) ? 0 : 1;
    } else if (command === 'view') {
      if (!argv[0] || argv[0].startsWith('--')) usage();
      const v = await view(argv[0]);
      const defaultLog = 'docs/design/source-sweep.json';
      const viewLog = value('--log') ?? (existsSync(defaultLog) ? defaultLog : null);
      if (viewLog) {
        logView(viewLog, `${SOURCES[v.source].namespace}/${v.name}`, v);
        (json ? console.error : console.log)(`logged view: ${SOURCES[v.source].namespace}/${v.name} -> ${viewLog}`);
      }
      if (value('--out')) {
        const base = join(value('--out'), v.source, v.name);
        for (const f of v.item.files ?? []) {
          const target = join(base, f.path.replace(/^(\.\.[/\\])+/, ''));
          mkdirSync(dirname(target), { recursive: true });
          writeFileSync(target, f.content ?? '');
        }
        writeFileSync(join(base, 'item.json'), JSON.stringify(v.item, null, 2));
        console.log(`staged for reading (not installed): ${base}`);
      }
      console.log(json ? JSON.stringify({ ...v, item: { ...v.item, files: (v.item.files ?? []).map((f) => ({ path: f.path, lines: (f.content ?? '').split('\n').length })) } }, null, 2) : renderView(v));
    } else if (command === 'registries') {
      console.log(JSON.stringify(registriesBlock(), null, 2));
    } else if (command === 'check') {
      const file = argv[0];
      if (!file || !existsSync(file)) usage();
      const logFile = value('--log') ?? join(dirname(file), 'source-sweep.json');
      const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : null;
      const result = checkMapping(readFileSync(file, 'utf8'), log);
      console.log(json ? JSON.stringify({ file, log: logFile, ...result }, null, 2) : renderCheck(result, file));
      process.exitCode = result.failed ? 1 : 0;
    } else {
      usage();
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = err.code === 2 ? 2 : 1;
  }
}
