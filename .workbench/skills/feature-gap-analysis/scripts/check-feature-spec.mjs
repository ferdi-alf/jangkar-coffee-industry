#!/usr/bin/env node
/**
 * Feature spec check (templates/feature-spec.md, references/architecture/problem-mapping.md).
 * Reads the blueprint tables of a feature spec, and the erDiagram, roles, and routes of the system design, and fails
 * when an ID is missing or doubled, a relation of a detail view is not decided, a UI leaf has no
 * component or data source, a criterion has no test, or the task plan cannot run in waves.
 *
 *   node .workbench/skills/feature-gap-analysis/scripts/check-feature-spec.mjs docs/features/03-users.md
 *     [--design docs/02-system-design.md] [--json <file>] [--waves]
 *
 * The system design defaults to docs/02-system-design.md in the current folder.
 * --waves prints only the task waves, for orchestration.
 * Exit codes: 0 every check passes, 1 a check fails, 2 the input is invalid.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** The tables of templates/feature-spec.md 0.8.0, by heading. Keep in sync with the template. */
export const TABLES = {
  criteria: { heading: "Kriteria penerimaan", columns: ["K", "Diberikan", "Ketika", "Maka", "Jalur"], id: "K", required: true },
  relations: { heading: "Peta relasi", columns: ["Relasi", "Tingkat", "Kardinalitas", "Perkiraan jumlah", "Keputusan", "Cara muat"] },
  blocks: { heading: "Blok detail per role", columns: ["U", "Blok", "Sumber data", "Endpoint"], suffix: ["Scope", "Aturan"] },
  data: { heading: "Proyeksi data", columns: ["D", "Sumber", "Kolom", "Scope per role", "Pagination", "Endpoint", "Dipakai oleh"], id: "D" },
  endpoints: { heading: "Endpoint", columns: ["A", "Method dan path", "Policy", "Bentuk respons", "Dipakai oleh"], id: "A" },
  ui: { heading: "Pohon UI", columns: ["U", "Induk", "Jenis", "Komponen", "Data", "State"], id: "U", required: true },
  tasks: { heading: "Rencana tugas", columns: ["T", "Tugas", "Bergantung pada", "File", "Pelaksana", "Bukti"], id: "T", required: true },
  tests: { heading: "Test", columns: ["V", "Kriteria", "Skenario", "Jenis", "Hasil yang diharapkan"], id: "V", required: true },
};

export const CHECKS = {
  "ids-unique": "ID unik dan lengkap",
  "refs-resolve": "Rujukan ID ada",
  "criteria-tested": "Kriteria punya tes dan jalur gagal",
  "relations-decided": "Setiap relasi diputuskan",
  "relations-complete": "Semua relasi erDiagram ada di peta",
  "relations-level2": "Relasi tingkat 2 dipertimbangkan",
  "ui-leaves": "Daun pohon UI punya komponen dan data",
  "ui-states": "Halaman dan container punya state",
  "ui-states-common": "State memuat loading dan error",
  "data-consumed": "Data dan endpoint punya pemakai",
  "tasks-dag": "Ketergantungan tugas tidak berputar",
  "tasks-files": "Tugas segelombang tidak berbagi file",
  "tasks-proof": "Tugas punya bukti",
  "builder-complete": "Tugas builder lengkap",
  "urls-no-role": "URL tanpa role dan tanpa /dashboard/...",
};

export const UI_KINDS = ["halaman", "container", "tab", "baris", "komponen"];
export const LOADS = ["bersama", "saat tab dibuka", "halaman sendiri"];
export const EXECUTORS = ["utama", "builder"];
const DETAIL = /DetailDrawer|SideDrawer|SidePanel|halaman detail/i;
const REF = /(?<![\w/-])([KUDATV])(\d+)\b/g;
const MAX_ITEMS = 8;

const refsIn = (text) => [...String(text ?? "").matchAll(REF)].map((m) => `${m[1]}${m[2]}`);
const cellsOf = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isSeparator = (cells) => cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
const sameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const tokens = (text) => String(text ?? "").toLowerCase().match(/[a-z0-9_.-]+/g) ?? [];
const filesOf = (task) => String(task.File ?? "").split(/,|;|<br\s*\/?>/i).map((f) => f.replace(/`/g, "").trim()).filter((f) => f && f !== "-");
const list = (items) => (items.length > MAX_ITEMS ? `${items.slice(0, MAX_ITEMS).join("; ")}; dan ${items.length - MAX_ITEMS} lagi` : items.join("; "));

function headerMatches(def, header) {
  if (!def.suffix) return sameList(header, def.columns);
  return header.length >= def.columns.length + def.suffix.length
    && sameList(header.slice(0, def.columns.length), def.columns)
    && sameList(header.slice(-def.suffix.length), def.suffix);
}

/** Tables inside one section, each with the "Entitas:" line that came before it. */
function readTables(lines) {
  const tables = [];
  let entity = null;
  let pending = false; // an "Entitas:" line whose table has not come yet
  let rows = null;
  const close = () => {
    if (rows && rows.length) {
      tables.push({ entity, rows });
      pending = false;
    }
    rows = null;
  };
  for (const line of lines) {
    const named = /^\s*Entitas\s*:\s*`?([\w.-]+)`?/i.exec(line);
    if (named) {
      close();
      if (pending) tables.push({ entity, rows: [] });
      entity = named[1];
      pending = true;
    } else if (line.trim().startsWith("|")) (rows ??= []).push(cellsOf(line));
    else close();
  }
  close();
  if (pending) tables.push({ entity, rows: [] });
  return tables;
}

/** Parses the blueprint tables of a feature spec. Problems that make the check meaningless go to `errors`. */
export function parseSpec(text) {
  const lines = text.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
  const sections = [];
  let current = { heading: "", lines: [] };
  for (const line of lines) {
    const heading = /^#{1,6}\s+(.+?)\s*$/.exec(line);
    if (heading) {
      sections.push(current);
      current = { heading: heading[1], lines: [] };
    } else current.lines.push(line);
  }
  sections.push(current);

  const spec = { errors: [], relations: [], noUi: null, roles: [] };
  for (const [key, def] of Object.entries(TABLES)) {
    if (key !== "relations") spec[key] = [];
    const section = sections.find((s) => s.heading === def.heading);
    if (!section) {
      if (def.required) spec.errors.push(`bagian "${def.heading}" tidak ada: ini bukan cetak biru feature spec 0.8.0 (templates/feature-spec.md)`);
      continue;
    }
    if (key === "ui") {
      const none = section.lines.map((l) => /^\s*Tidak ada UI\s*:\s*(\S.*)$/i.exec(l)).find(Boolean);
      if (none) spec.noUi = none[1].trim();
    }
    for (const table of readTables(section.lines)) {
      if (!table.rows.length) {
        if (key === "relations") spec.relations.push({ entity: table.entity, rows: [] });
        continue;
      }
      const [header, maybeSeparator, ...rest] = table.rows;
      if (!headerMatches(def, header)) {
        spec.errors.push(`tabel "${def.heading}": header "${header.join(" | ")}" tidak sesuai template ("${[...def.columns, ...(def.suffix ? ["...", ...def.suffix] : [])].join(" | ")}")`);
        continue;
      }
      if (key === "blocks") spec.roles.push(...header.slice(def.columns.length, header.length - def.suffix.length).filter((name) => !/^\{.*\}$/.test(name)));
      const body = isSeparator(maybeSeparator ?? []) ? rest : [maybeSeparator, ...rest].filter(Boolean);
      const rows = body
        .filter((cells) => cells.some((c) => c !== ""))
        .map((cells) => Object.fromEntries(header.map((name, i) => [name, cells[i] ?? ""])));
      if (key === "relations") spec.relations.push({ entity: table.entity, rows });
      else spec[key].push(...rows);
    }
  }
  return spec;
}

/** Relation lines of every Mermaid erDiagram block: `kelas ||--o{ siswa : memiliki`. */
export function parseErDiagram(text) {
  const relations = [];
  const line = /^\s*"?([\w.-]+)"?\s+(\|o|\|\||\}o|\}\|)(--|\.\.)(o\||\|\||o\{|\|\{)\s+"?([\w.-]+)"?\s*:\s*"?(.*?)"?\s*$/;
  for (const block of text.matchAll(/```mermaid\s*\r?\n\s*erDiagram([\s\S]*?)```/g)) {
    for (const row of block[1].split(/\r?\n/)) {
      const m = line.exec(row);
      if (m) relations.push({ left: m[1].toLowerCase(), right: m[5].toLowerCase(), cardinality: `${m[2]}${m[3]}${m[4]}`, label: m[6] });
    }
  }
  return relations;
}

/** Tables that relate to an entity, one entry per relation line (a pair related twice counts twice). */
function neighbors(er, entity) {
  const name = entity.toLowerCase();
  return er
    .filter((r) => r.left === name || r.right === name)
    .map((r) => ({ table: r.left === name ? r.right : r.left, label: r.label, self: r.left === name && r.right === name }));
}

/** Execution waves of the task plan: every task runs after the tasks it depends on. */
export function waves(tasks) {
  const known = new Set(tasks.map((t) => t.T));
  const remaining = new Map(tasks.map((t) => [t.T, refsIn(t["Bergantung pada"]).filter((d) => d.startsWith("T") && known.has(d))]));
  const done = new Set();
  const out = [];
  while (remaining.size) {
    const ready = [...remaining].filter(([, deps]) => deps.every((d) => done.has(d))).map(([id]) => id);
    if (!ready.length) return { waves: out, cycle: [...remaining.keys()] };
    out.push(ready);
    for (const id of ready) {
      done.add(id);
      remaining.delete(id);
    }
  }
  return { waves: out, cycle: [] };
}

/**
 * What the check reads from a system design: the erDiagram relations, the role names (the headings under
 * "Peta navigasi per role"), and every cell of a column whose name starts with "Route".
 */
export function parseDesign(text) {
  const lines = text.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
  const roles = [];
  const routes = [];
  let inNavigation = false;
  let header = null;
  for (const line of lines) {
    const section = /^##\s+(.+?)\s*$/.exec(line);
    if (section) inNavigation = /peta navigasi per role/i.test(section[1]);
    const role = /^###\s+(.+?)\s*$/.exec(line);
    if (inNavigation && role && !/^\{.*\}$/.test(role[1])) roles.push(role[1].trim());
    if (!line.trim().startsWith("|")) {
      header = null;
      continue;
    }
    const cells = cellsOf(line);
    if (!header) {
      header = cells;
      continue;
    }
    if (isSeparator(cells)) continue;
    header.forEach((name, i) => {
      if (/^route/i.test(name) && cells[i]) routes.push({ where: `system design, ${name}`, cell: cells[i] });
    });
  }
  return { er: parseErDiagram(text), roles, routes };
}

const slug = (text) => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Page and API paths that carry a role or live below /dashboard/ (references/frontend/navigation-and-loading.md,
 * Page URLs). A role segment counts when another word follows it (/admin/users), not an id (/guru/12 is the
 * detail of the resource "guru"). A cell that cites an ADR is a decided exception.
 */
export function roleUrls(cells, roles) {
  const roleSlugs = new Set(roles.map(slug).filter(Boolean));
  const param = (segment) => !segment || /^(\{.*\}|:\w+|\[.*\]|\d+)$/.test(segment);
  const problems = [];
  let count = 0;
  for (const { where, cell } of cells) {
    if (/ADR-\d+/i.test(cell)) continue;
    for (const path of cell.match(/\/[^\s|`)]*/g) ?? []) {
      count += 1;
      const segments = path.split("?")[0].split("/").filter(Boolean);
      while (segments[0] === "api" || /^v\d+$/.test(segments[0] ?? "")) segments.shift();
      const [first, second] = segments;
      if (first === "dashboard" && segments.length > 1) problems.push(`${where}: ${path} berada di bawah /dashboard/`);
      else if (first && roleSlugs.has(first) && !param(second)) problems.push(`${where}: ${path} memakai role "${first}"`);
    }
  }
  return { count, problems };
}

export function checkSpec(spec, er = null, design = null) {
  const rows = [];
  const add = (id, result, detail) => rows.push({ id, label: CHECKS[id], result, detail });
  const verdict = (id, problems, okDetail) => add(id, problems.length ? "gagal" : "ok", problems.length ? list(problems) : okDetail);

  // ids-unique
  const ids = {};
  const idProblems = [];
  let idCount = 0;
  for (const [key, def] of Object.entries(TABLES)) {
    if (!def.id) continue;
    const map = new Map();
    for (const row of spec[key] ?? []) {
      const id = row[def.id];
      if (!id) idProblems.push(`${def.heading}: baris tanpa ${def.id}`);
      else if (!new RegExp(`^${def.id}\\d+$`).test(id)) idProblems.push(`${def.heading}: "${id}" bukan pola ${def.id}1, ${def.id}2`);
      else {
        if (map.has(id)) idProblems.push(`${def.heading}: ${id} dobel`);
        map.set(id, row);
        idCount += 1;
      }
    }
    ids[def.id] = map;
  }
  verdict("ids-unique", idProblems, `${idCount} ID`);

  // refs-resolve
  const missing = [];
  const need = (where, text, allowed = null) => {
    for (const ref of refsIn(text)) {
      if (allowed && !allowed.includes(ref[0])) missing.push(`${where}: ${ref} tidak semestinya di kolom ini`);
      else if (!ids[ref[0]]?.has(ref)) missing.push(`${where} menunjuk ${ref}, yang tidak ada`);
    }
  };
  for (const table of spec.relations) for (const r of table.rows) need(`Peta relasi ${r.Relasi || "(kosong)"}`, r.Keputusan, ["U"]);
  for (const r of spec.blocks) need(`Blok ${r.Blok || "(kosong)"}`, r.U, ["U"]);
  for (const r of spec.data) {
    need(`${r.D} endpoint`, r.Endpoint, ["A"]);
    need(`${r.D} dipakai oleh`, r["Dipakai oleh"], ["U"]);
  }
  for (const r of spec.endpoints) need(`${r.A} dipakai oleh`, r["Dipakai oleh"], ["D", "U"]);
  for (const r of spec.ui) {
    need(`${r.U} induk`, r.Induk, ["U"]);
    need(`${r.U} data`, r.Data, ["D"]);
  }
  for (const r of spec.tasks) {
    need(`${r.T} tugas`, r.Tugas);
    need(`${r.T} bergantung pada`, r["Bergantung pada"], ["T"]);
    need(`${r.T} bukti`, r.Bukti, ["V"]);
  }
  for (const r of spec.tests) need(`${r.V} kriteria`, r.Kriteria, ["K"]);
  verdict("refs-resolve", missing, "semua rujukan ada");

  // criteria-tested
  const criteria = [...ids.K.keys()];
  const tested = new Set(spec.tests.flatMap((r) => refsIn(r.Kriteria)));
  const criteriaProblems = [];
  if (!criteria.length) criteriaProblems.push("tidak ada kriteria");
  const untested = criteria.filter((k) => !tested.has(k));
  if (untested.length) criteriaProblems.push(`tanpa tes: ${untested.join(", ")}`);
  if (criteria.length && !spec.criteria.some((r) => /gagal/i.test(r.Jalur))) criteriaProblems.push("tidak ada kriteria dengan jalur gagal");
  verdict("criteria-tested", criteriaProblems, `${criteria.length} kriteria, semua dites`);

  // relations-decided, relations-complete, relations-level2
  const detailNodes = spec.ui.filter((r) => DETAIL.test(r.Komponen));
  const hasDetail = spec.relations.length > 0 || detailNodes.length > 0 || spec.blocks.length > 0;
  if (!hasDetail) {
    add("relations-decided", "tidak berlaku", "fitur tanpa tampilan detail");
    add("relations-complete", "tidak berlaku", "fitur tanpa tampilan detail");
  } else if (!spec.relations.length) {
    add("relations-decided", "gagal", `tampilan detail (${detailNodes.map((n) => n.U).join(", ") || "Blok detail per role"}) tanpa peta relasi`);
    add("relations-complete", "tidak berlaku", "tidak ada peta relasi (lihat relations-decided)");
  } else {
    const decided = [];
    for (const table of spec.relations) {
      if (!table.entity) decided.push("peta relasi tanpa baris Entitas");
      if (!table.rows.length) decided.push(`peta relasi ${table.entity ?? ""} tanpa tabel`.replace(/\s+/g, " "));
      for (const r of table.rows) {
        const name = r.Relasi || "(relasi kosong)";
        const decision = r.Keputusan.trim();
        if (!/^[12]$/.test(r.Tingkat.trim())) decided.push(`${name}: tingkat "${r.Tingkat}" bukan 1 atau 2`);
        if (/^tampil\b/i.test(decision)) {
          if (!refsIn(decision).some((x) => x.startsWith("U"))) decided.push(`${name}: "tampil" tanpa U`);
          if (!LOADS.includes(r["Cara muat"].trim().toLowerCase())) decided.push(`${name}: cara muat "${r["Cara muat"]}" bukan ${LOADS.join(", ")}`);
        } else if (!/^tidak\s*:\s*\S/i.test(decision) && !/^nanti\s*:\s*F-\d+/i.test(decision)) {
          decided.push(`${name}: keputusan "${decision || "kosong"}" bukan "tampil U..", "tidak: alasan", atau "nanti: F-xx"`);
        }
      }
    }
    verdict("relations-decided", decided, `${spec.relations.reduce((n, t) => n + t.rows.length, 0)} relasi diputuskan`);

    if (!er) add("relations-complete", "peringatan", "system design tidak dibaca; peta relasi tidak dicocokkan dengan erDiagram (--design)");
    else if (!er.length) add("relations-complete", "gagal", "erDiagram system design kosong atau tidak terbaca: setiap foreign key ditulis sebagai garis relasi");
    else {
      const incomplete = [];
      const level2 = [];
      for (const table of spec.relations) {
        if (!table.entity) continue;
        const entity = table.entity.toLowerCase();
        const near = neighbors(er, entity);
        if (!near.length) {
          incomplete.push(`entitas ${table.entity} tidak ada di erDiagram`);
          continue;
        }
        const firstLevel = table.rows.filter((r) => r.Tingkat.trim() === "1").map((r) => tokens(r.Relasi));
        const required = new Map();
        for (const n of near) {
          const entry = required.get(n.table) ?? { count: 0, labels: [], self: n.self };
          entry.count += 1;
          entry.labels.push(n.label);
          required.set(n.table, entry);
        }
        for (const [other, entry] of required) {
          const have = firstLevel.filter((t) => (entry.self ? t.filter((x) => x === entity).length >= 2 : t.includes(other))).length;
          if (have < entry.count) incomplete.push(`${table.entity}: ${other}${entry.labels.length > 1 || have > 0 ? ` (${entry.labels.join(", ")})` : ""} belum diputuskan`);
        }
        const candidates = er
          .filter((r) => r.left !== entity && r.right !== entity)
          .filter((r) => required.has(r.left) || required.has(r.right))
          .map((r) => `${r.left} → ${r.right}`);
        if (candidates.length && !table.rows.some((r) => r.Tingkat.trim() === "2")) level2.push(`${table.entity}: tanpa tingkat 2, kandidat ${candidates.slice(0, 5).join(", ")}`);
      }
      verdict("relations-complete", incomplete, "setiap relasi di erDiagram ada di peta");
      if (level2.length) add("relations-level2", "peringatan", list(level2));
    }
  }

  // ui-leaves, ui-states, ui-states-common
  if (spec.noUi) {
    add("ui-leaves", "tidak berlaku", `tidak ada UI: ${spec.noUi}`);
    add("ui-states", "tidak berlaku", `tidak ada UI: ${spec.noUi}`);
  } else {
    const leafProblems = [];
    if (!spec.ui.length) leafProblems.push("pohon UI kosong");
    else if (!spec.ui.some((r) => r.Induk === "-" || r.Induk === "")) leafProblems.push('tidak ada akar (Induk "-")');
    for (const r of spec.ui) {
      if (!UI_KINDS.includes(r.Jenis.trim().toLowerCase())) leafProblems.push(`${r.U}: jenis "${r.Jenis}" bukan ${UI_KINDS.join(", ")}`);
      if (/^baru\s*:/i.test(r.Komponen) && !/props\s*:/i.test(r.Komponen)) leafProblems.push(`${r.U}: komponen baru tanpa props`);
    }
    const parents = new Set(spec.ui.map((r) => r.Induk));
    const leaves = spec.ui.filter((r) => !parents.has(r.U));
    for (const leaf of leaves) {
      if (!leaf.Komponen || leaf.Komponen === "-") leafProblems.push(`${leaf.U}: daun tanpa komponen`);
      const data = leaf.Data.trim();
      if (!refsIn(data).some((x) => x.startsWith("D")) && !/^tanpa data$/i.test(data)) leafProblems.push(`${leaf.U}: data "${data || "kosong"}" bukan D atau "tanpa data"`);
    }
    verdict("ui-leaves", leafProblems, `${spec.ui.length} node, ${leaves.length} daun`);

    const holders = spec.ui.filter((r) => ["halaman", "container"].includes(r.Jenis.trim().toLowerCase()));
    verdict("ui-states", holders.filter((r) => !r.State || r.State === "-").map((r) => `${r.U}: ${r.Jenis} tanpa state`), `${holders.length} halaman atau container`);
    const thin = holders.filter((r) => r.State && r.State !== "-" && !(/loading/i.test(r.State) && /error/i.test(r.State)));
    if (thin.length) add("ui-states-common", "peringatan", list(thin.map((r) => `${r.U}: state tanpa loading atau error`)));
  }

  // data-consumed
  const dataProblems = [];
  const shown = new Set(spec.ui.flatMap((r) => refsIn(r.Data)));
  for (const d of spec.data) {
    const users = refsIn(d["Dipakai oleh"]).filter((x) => x.startsWith("U"));
    if (!users.length && !shown.has(d.D)) dataProblems.push(`${d.D}: tidak dipakai U mana pun`);
    if (!refsIn(d.Endpoint).some((x) => x.startsWith("A")) && !/props halaman/i.test(d.Endpoint)) dataProblems.push(`${d.D}: endpoint "${d.Endpoint || "kosong"}" bukan A atau "props halaman"`);
  }
  const reached = new Set(spec.data.flatMap((d) => refsIn(d.Endpoint)));
  for (const a of spec.endpoints) if (!reached.has(a.A) && !refsIn(a["Dipakai oleh"]).length) dataProblems.push(`${a.A}: endpoint tanpa pemakai`);
  verdict("data-consumed", dataProblems, `${spec.data.length} proyeksi, ${spec.endpoints.length} endpoint`);

  // urls-no-role: paths of this spec and the routes of the system design
  const urls = roleUrls(
    [...spec.endpoints.map((a) => ({ where: a.A, cell: a["Method dan path"] ?? "" })), ...(design?.routes ?? [])],
    [...(design?.roles ?? []), ...spec.roles],
  );
  verdict("urls-no-role", urls.problems, `${urls.count} path, tanpa role`);

  // tasks-dag, tasks-files
  const plan = waves(spec.tasks);
  if (!spec.tasks.length) add("tasks-dag", "gagal", "rencana tugas kosong");
  else if (plan.cycle.length) add("tasks-dag", "gagal", `ketergantungan berputar: ${plan.cycle.join(", ")}`);
  else add("tasks-dag", "ok", `${plan.waves.length} gelombang`);
  if (plan.cycle.length || !spec.tasks.length) add("tasks-files", "tidak berlaku", "gelombang tidak bisa disusun");
  else {
    const byId = new Map(spec.tasks.map((t) => [t.T, t]));
    const clashes = [];
    plan.waves.forEach((wave, n) => {
      const owner = new Map();
      for (const id of wave) {
        for (const file of filesOf(byId.get(id))) {
          if (owner.has(file)) clashes.push(`gelombang ${n + 1}: ${owner.get(file)} dan ${id} sama-sama menulis ${file}`);
          else owner.set(file, id);
        }
      }
    });
    verdict("tasks-files", clashes, "tidak ada file bersama dalam satu gelombang");
  }

  // tasks-proof, builder-complete
  verdict(
    "tasks-proof",
    spec.tasks
      .filter((t) => !refsIn(t.Bukti).some((x) => x.startsWith("V")) && !/^tidak perlu\s*:\s*\S/i.test(t.Bukti.trim()))
      .map((t) => `${t.T}: bukti "${t.Bukti || "kosong"}" bukan V atau "tidak perlu: alasan"`),
    `${spec.tasks.length} tugas punya bukti`,
  );
  const builderProblems = [];
  for (const t of spec.tasks) {
    const who = t.Pelaksana.trim().toLowerCase();
    if (!EXECUTORS.includes(who)) builderProblems.push(`${t.T}: pelaksana "${t.Pelaksana}" bukan utama atau builder`);
    else if (who === "builder") {
      if (!filesOf(t).length) builderProblems.push(`${t.T}: builder tanpa file`);
      if (!refsIn(t.Tugas).some((x) => "UDA".includes(x[0]))) builderProblems.push(`${t.T}: builder tanpa rujukan U, D, atau A`);
      if (!refsIn(t.Bukti).some((x) => x.startsWith("V"))) builderProblems.push(`${t.T}: builder tanpa tes V`);
    }
  }
  verdict("builder-complete", builderProblems, `${spec.tasks.filter((t) => t.Pelaksana.trim().toLowerCase() === "builder").length} tugas builder`);

  const builders = new Set(spec.tasks.filter((t) => t.Pelaksana.trim().toLowerCase() === "builder").map((t) => t.T));
  return {
    rows,
    failed: rows.filter((r) => r.result === "gagal").length,
    warned: rows.filter((r) => r.result === "peringatan").length,
    waves: plan.cycle.length ? [] : plan.waves.map((wave) => wave.map((id) => ({ id, builder: builders.has(id) }))),
  };
}

export function renderWaves(result) {
  if (!result.waves.length) return "Gelombang tugas: tidak bisa disusun";
  return result.waves
    .map((wave, n) => `Gelombang ${n + 1}: ${wave.map((t) => (t.builder ? `${t.id} (builder)` : t.id)).join(", ")}`)
    .join("\n");
}

export function render(result, { spec, design } = {}) {
  return [
    `Cek feature spec: ${spec ?? "-"}`,
    `System design: ${design ?? "tidak dibaca"}`,
    "",
    "| Hasil | Id | Cek | Rincian |",
    "| --- | --- | --- | --- |",
    ...result.rows.map((r) => `| ${r.result} | \`${r.id}\` | ${r.label} | ${r.detail.replace(/\|/g, "/")} |`),
    "",
    renderWaves(result),
    "",
    result.failed ? `Hasil: belum lolos (${result.failed} gagal, ${result.warned} peringatan)` : `Hasil: lolos (${result.warned} peringatan)`,
  ].join("\n");
}

export function toJson(result, { spec, design } = {}) {
  return { spec: spec ?? null, design: design ?? null, checkedAt: new Date().toISOString(), failed: result.failed, warned: result.warned, rows: result.rows, waves: result.waves };
}

if (process.argv[1] && process.argv[1].endsWith("check-feature-spec.mjs")) {
  const argv = process.argv.slice(2);
  const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const file = argv[0];
  if (!file || file.startsWith("--") || !existsSync(file)) {
    console.error("usage: node check-feature-spec.mjs <docs/features/NN-x.md> [--design docs/02-system-design.md] [--json <file>] [--waves]");
    process.exit(2);
  }
  const designOption = option("--design");
  if (designOption && !existsSync(designOption)) {
    console.error(`system design tidak ditemukan: ${designOption}`);
    process.exit(2);
  }
  const design = designOption ?? (existsSync("docs/02-system-design.md") ? "docs/02-system-design.md" : null);
  let spec;
  let parsedDesign = null;
  try {
    spec = parseSpec(readFileSync(file, "utf8"));
    if (design) parsedDesign = parseDesign(readFileSync(design, "utf8"));
  } catch (err) {
    console.error(`input tidak valid: ${err.message}`);
    process.exit(2);
  }
  if (spec.errors.length) {
    console.error(spec.errors.map((e) => `- ${e}`).join("\n"));
    process.exit(2);
  }
  const result = checkSpec(spec, parsedDesign?.er ?? null, parsedDesign);
  console.log(argv.includes("--waves") ? renderWaves(result) : render(result, { spec: file, design }));
  if (option("--json")) writeFileSync(option("--json"), `${JSON.stringify(toJson(result, { spec: file, design }), null, 2)}\n`);
  process.exit(result.failed ? 1 : 0);
}
