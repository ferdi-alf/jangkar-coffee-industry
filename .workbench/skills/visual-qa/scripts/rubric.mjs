#!/usr/bin/env node
/**
 * Rubric gate (references/frontend/quality-rubric.md). Reads the scorers' rubric.json and the
 * layout check JSON, applies the scoring rules (evidence, both widths, the lower of the reviewer and ferdi scorers)
 * and the caps of the layout check, and passes only when every item scores at least 4.
 * The builder is never the judge (ADR-0063 K7, D8): a scorer has a role of builder, reviewer, or ferdi, and the
 * final score of an item is the lower score of the non-builder scorers. With none, the result is pending.
 *
 *   node .workbench/skills/visual-qa/scripts/rubric.mjs docs/design/rubric.json [--layout <file>] [--out <file>]
 *
 * The layout file defaults to the "layout" path inside rubric.json, relative to the current folder.
 * Exit codes: 0 the gate passes, 1 it fails, 2 the input is invalid, 3 pending (no reviewer or ferdi scorer yet).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export const PASS = 4;
export const WIDTHS = ["1440", "390"];
export const ROLES = ["builder", "reviewer", "ferdi"];
const roleOf = (s) => s.role || "builder";
const MIN_EVIDENCE = 12; // characters; shorter than a width and an area is not evidence

export const ITEMS = [
  { id: "purpose", preview: true, group: "Ide", label: "Tujuan" },
  { id: "one-idea", preview: true, group: "Ide", label: "Satu ide" },
  { id: "signature", preview: true, group: "Ide", label: "Ciri halaman" },
  { id: "hierarchy", preview: true, group: "Garapan", label: "Hierarki" },
  { id: "main-action", preview: true, group: "Garapan", label: "Tombol utama" },
  { id: "color", preview: true, group: "Garapan", label: "Warna" },
  { id: "typography", preview: true, group: "Garapan", label: "Tipografi" },
  { id: "space", preview: false, group: "Garapan", label: "Ruang dan pengendalian" },
  { id: "rhythm", preview: false, group: "Garapan", label: "Ritme" },
  { id: "polish", preview: false, group: "Garapan", label: "Polish" },
  { id: "copy", preview: true, group: "Pengalaman", label: "Copy" },
  { id: "phone", preview: true, group: "Pengalaman", label: "HP" },
  { id: "motion", preview: false, group: "Pengalaman", label: "Gerak" },
  { id: "truth", preview: true, group: "Kepercayaan", label: "Jarak, aset, dan kebenaran" },
  { id: "requests", preview: true, group: "Kepercayaan", label: "Permintaan eksplisit" },
];

/** Layout check row id -> the items it caps, per result. Mirrors the table in quality-rubric.md. */
export const CAPS = {
  "page-errors": { gagal: { polish: 2 } },
  "no-horizontal-scroll": { gagal: { phone: 2, polish: 2 } },
  "one-h1": { gagal: { hierarchy: 3 } },
  "sections-min": { gagal: { rhythm: 2 } },
  "sections-target": { peringatan: { rhythm: 4 } },
  "hero-marked": { gagal: { hierarchy: 2, signature: 2 } },
  "subject-size": { gagal: { hierarchy: 3, space: 3 } },
  "subject-position": { gagal: { hierarchy: 3 } },
  "type-behind": { gagal: { "one-idea": 3 } },
  "phone-hero-layered": { gagal: { phone: 2 } },
  "phone-crop": { gagal: { phone: 2 } },
  "crop-below-nav": { peringatan: { phone: 4 } },
  "no-leaks": { gagal: { polish: 2 } },
  "no-empty-columns": { peringatan: { space: 3 } },
  "action-marked": { gagal: { "main-action": 2 } },
  "action-not-covered": { gagal: { "main-action": 1 } },
  "action-contrast": { gagal: { "main-action": 2 } },
  "no-soon-badge": { gagal: { "main-action": 2 } },
  "loops-marked": { gagal: { motion: 2 } },
  "loops-pause": { gagal: { motion: 2 } },
  "loops-prestart": { gagal: { motion: 3 } },
  "loops-reduced": { gagal: { motion: 2 } },
  "lang-flag": { gagal: { requests: 3, polish: 3 } },
  "mobile-plan-layer": { gagal: { phone: 2 } },
  "mobile-plan-hide": { gagal: { phone: 3 } },
  "mobile-plan-phone-only": { gagal: { phone: 3 } },
  "mobile-plan-fit": { gagal: { phone: 2 } },
  "mobile-plan-overlap": { gagal: { phone: 3 } },
  "mobile-plan-over": { gagal: { phone: 3 } },
  "mobile-plan-background": { gagal: { phone: 3 } },
  "mobile-plan-hide-reason": { gagal: { phone: 2 }, peringatan: { phone: 4 } },
  "subject-centered-phone": { gagal: { phone: 3 } },
  "hero-fits-viewport": { gagal: { space: 3, "main-action": 3 } },
  "section-forms": { gagal: { rhythm: 3 }, peringatan: { rhythm: 4 } },
  "neutral-text": { gagal: { color: 3 } },
  "hero-scale-contrast": { peringatan: { hierarchy: 3 } },
  "media-resolution": { gagal: { polish: 3, signature: 3 }, peringatan: { polish: 4 } },
  "hero-text-group": { peringatan: { space: 3, hierarchy: 3 } },
  "hero-text-contrast": { gagal: { hierarchy: 3, color: 3 } },
  "hero-entrance": { peringatan: { motion: 3 } },
  "hero-entrance-reduced": { gagal: { motion: 2 } },
  "selected-states": { gagal: { polish: 2 }, peringatan: { polish: 3 } },
  "floating-actions": { peringatan: { polish: 3 } },
  "row-styles": { peringatan: { polish: 3 } },
  "promo-inset": { peringatan: { phone: 3 } },
  "menu-opens": { gagal: { phone: 2 } },
  "menu-pattern": { gagal: { phone: 3 }, peringatan: { phone: 4 } },
  "menu-icons": { gagal: { phone: 3 } },
  "menu-lang-flag": { gagal: { phone: 3 } },
  "cinematic-off": { peringatan: { signature: 4 } },
  "cinematic-scene": { gagal: { signature: 1 } },
  "cinematic-scene-size": { gagal: { signature: 2 } },
  "cinematic-scene-content": { gagal: { signature: 1 } },
  "cinematic-scene-drawn": { gagal: { signature: 1 } },
  "cinematic-sections": { gagal: { signature: 3 } },
  "journey-stage": { gagal: { signature: 3, motion: 3 }, peringatan: { signature: 4 } },
  "motion-modes": { gagal: { motion: 3, signature: 4 }, peringatan: { motion: 4 } },
  "content-width": { gagal: { space: 3, rhythm: 4 }, peringatan: { space: 4 } },
  "fast-scroll-settles": { gagal: { motion: 2 }, peringatan: { motion: 4 } },
  "dashboard-opening": { peringatan: { signature: 3 } },
  "dashboard-repeated-figures": { gagal: { truth: 2, signature: 2 } },
  "dashboard-opening-figures": { gagal: { signature: 3 } },
  "dashboard-card-sizes": { gagal: { signature: 3, rhythm: 3 } },
  "dashboard-anatomies": { gagal: { signature: 3 } },
  "dashboard-dark-tiles": { peringatan: { color: 3 } },
};

const ids = new Set(ITEMS.map((i) => i.id));

/**
 * Rows that need the built page's live scroll, so they do not cap a preview. A direction preview covers the whole page at
 * storyboard fidelity (skills/design-direction/SKILL.md, step 5): every section and its form is there, so the section
 * counts and cinematic-sections cap it like a built page. It shows the journey as still frames of the stage per chapter,
 * not a fixed stage that stays in view while scrolling, so journey-stage waits for the built page.
 */
export const BUILT_PAGE_ROWS = new Set(["journey-stage", "fast-scroll-settles"]);

/** Problems that make the file unusable (exit 2). */
export function validate(rubric, layout) {
  const errors = [];
  if (!rubric || !Array.isArray(rubric.scorers) || rubric.scorers.length === 0) return ["scorers kosong: minimal satu penilai"];
  rubric.scorers.forEach((s, n) => {
    const who = s.role || `penilai ${n + 1}`;
    if (s.role !== undefined && !ROLES.includes(s.role)) errors.push(`${who}: peran tidak dikenal, pakai ${ROLES.join(", ")}`);
    if (typeof s.model !== "string" || !s.model.trim() || typeof s.effort !== "string" || !s.effort.trim()) errors.push(`${who}: model dan effort wajib dicatat`);
    for (const [id, entry] of Object.entries(s.scores || {})) {
      if (!ids.has(id)) errors.push(`${who}: butir tidak dikenal "${id}"`);
      for (const w of WIDTHS) {
        const v = entry?.[w];
        if (v !== undefined && !(Number.isInteger(v) && v >= 1 && v <= 5)) errors.push(`${who}: ${id} @${w} harus bilangan 1 sampai 5`);
      }
    }
  });
  if (layout && rubric.page && layout.page && layout.page !== rubric.page) errors.push(`page rubric "${rubric.page}" berbeda dengan page layout check "${layout.page}"`);
  return errors;
}

/** One scorer's score for one item: the lower width, 2 without evidence or a width. */
export function scoreOf(entry) {
  if (!entry) return { score: 2, notes: ["tidak dinilai"] };
  const notes = [];
  const values = WIDTHS.map((w) => {
    if (typeof entry[w] === "number") return entry[w];
    notes.push(`tanpa skor ${w}`);
    return 2;
  });
  let score = Math.min(...values);
  if (typeof entry.evidence !== "string" || entry.evidence.trim().length < MIN_EVIDENCE) {
    notes.push("tanpa bukti");
    score = Math.min(score, 2);
  }
  return { score, notes };
}

/** The lowest cap per item from the failed and warned rows of the layout check. */
export function capsFrom(layout, { preview = false } = {}) {
  const out = new Map();
  for (const row of layout?.rows ?? []) {
    if (row.skipped === true) continue; // a row that measures the whole page when check-layout runs on a slice never caps
    if (preview && BUILT_PAGE_ROWS.has(row.id)) continue;
    const rule = CAPS[row.id]?.[row.result];
    if (!rule) continue;
    for (const [item, max] of Object.entries(rule)) {
      const prev = out.get(item);
      const because = `${row.id}@${row.width}`;
      if (!prev || max < prev.max) out.set(item, { max, because: [because] });
      else if (max === prev.max && !prev.because.includes(because)) prev.because.push(because);
    }
  }
  return out;
}

export function grade(rubric, layout) {
  const preview = rubric.stage === "preview";
  const slice = rubric.stage === "slice";
  const caps = capsFrom(layout, { preview });
  const judges = rubric.scorers.filter((s) => roleOf(s) !== "builder");
  const builders = rubric.scorers.filter((s) => roleOf(s) === "builder");
  const pending = judges.length === 0;
  const items = ITEMS.filter((item) => (!preview && !slice) || item.preview || (slice && item.id === "motion")).map((item) => {
    const per = judges.map((s) => scoreOf(s.scores?.[item.id]));
    const own = builders.map((s) => scoreOf(s.scores?.[item.id]));
    const base = per.length ? Math.min(...per.map((p) => p.score)) : 0;
    const cap = caps.get(item.id);
    const final = Math.min(base, cap ? cap.max : 5);
    return { ...item, scores: per.map((p) => p.score), builderScores: own.map((p) => p.score), notes: [...new Set(per.flatMap((p) => p.notes))], cap: cap ? cap.max : null, capBy: cap ? cap.because : [], final };
  });
  const warnings = [];
  if (rubric.scorers.some((s) => !s.role)) warnings.push("peran penilai tidak ditulis; dianggap builder");
  if (!layout) warnings.push("hasil layout check tidak ada: jalankan check-layout.mjs dengan --json; gate tidak bisa lolos tanpanya");
  if (pending) warnings.push("menunggu penilai: skor pembuat tidak menentukan lolos (ADR-0063)");
  const below = items.filter((i) => i.final < PASS);
  const pass = !pending && !!layout && below.length === 0;
  const round = Number(rubric.round) || 1;
  if (!pass && round >= 3) warnings.push(`ronde ke-${round}: bawa butir di bawah ${PASS} ke Ferdi dengan buktinya, jangan ulang diam-diam`);
  const weakest = [...items].sort((a, b) => a.final - b.final || ITEMS.findIndex((i) => i.id === a.id) - ITEMS.findIndex((i) => i.id === b.id)).slice(0, 2);
  return { items, pass, pending, below, weakest, warnings, round, preview, slice, judges: judges.map(roleOf) };
}

export function render(result, rubric) {
  const who = rubric.scorers.map((s) => `${roleOf(s)} (${s.model}, ${s.effort})`).join("; ");
  const judgeRoles = rubric.scorers.filter((s) => roleOf(s) !== "builder").map(roleOf);
  const hasBuilder = rubric.scorers.some((s) => roleOf(s) === "builder");
  const noLayout = result.warnings.some((w) => w.startsWith("hasil layout"));
  const lines = [
    `${result.preview ? "Tahap: pratinjau arah (butir pratinjau saja). " : ""}${result.slice ? "Tahap: irisan nyata (butir pratinjau dan gerak). " : ""}Penilai: ${who}. Ronde ${result.round}.`,
    "",
    `| # | Butir | Grup | ${[...(hasBuilder ? ["pembuat (tidak dihitung)"] : []), ...judgeRoles].join(" | ")} | Batas | Akhir | Catatan |`,
    `| --- | --- | --- | ${[...(hasBuilder ? ["---"] : []), ...judgeRoles.map(() => "---")].join(" | ")} | --- | --- | --- |`,
    ...result.items.map((i, n) => `| ${n + 1} | ${i.label} | ${i.group} | ${[...(hasBuilder ? [i.builderScores.join("/")] : []), ...i.scores].join(" | ")} | ${i.cap ? `${i.cap} (${i.capBy.join(", ")})` : "-"} | ${result.pending ? "-" : i.final} | ${i.notes.join(", ") || "-"} |`),
    "",
    ...(result.pending ? [] : [`Terlemah: ${result.weakest.map((i) => `${i.label} (${i.final})`).join(", ")}`]),
    ...result.warnings.map((w) => `Peringatan: ${w}`),
    "",
    result.pending ? "Gate rubrik: menunggu penilai (bukan lolos, bukan gagal)" : result.pass ? "Gate rubrik: lolos" : `Gate rubrik: belum lolos (${result.below.length} butir di bawah ${PASS}${noLayout ? ", layout check tidak ada" : ""})`,
  ];
  return lines.join("\n");
}

if (process.argv[1] && process.argv[1].endsWith("rubric.mjs")) {
  const argv = process.argv.slice(2);
  const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const file = argv[0];
  if (!file || file.startsWith("--") || !existsSync(file)) {
    console.error("usage: node rubric.mjs <rubric.json> [--layout <layout-check.json>] [--out <file>]");
    process.exit(2);
  }
  let rubric, layout = null;
  try {
    rubric = JSON.parse(readFileSync(file, "utf8"));
    const layoutPath = option("--layout") ?? rubric.layout;
    if (layoutPath && existsSync(resolve(layoutPath))) layout = JSON.parse(readFileSync(resolve(layoutPath), "utf8"));
  } catch (err) {
    console.error(`input tidak valid: ${err.message}`);
    process.exit(2);
  }
  const errors = validate(rubric, layout);
  if (errors.length) {
    console.error(errors.map((e) => `- ${e}`).join("\n"));
    process.exit(2);
  }
  const result = grade(rubric, layout);
  const text = render(result, rubric);
  console.log(text);
  if (option("--out")) writeFileSync(option("--out"), `${text}\n`);
  process.exit(result.pending ? 3 : result.pass ? 0 : 1);
}
