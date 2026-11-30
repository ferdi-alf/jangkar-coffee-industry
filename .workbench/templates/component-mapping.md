---
name: component-mapping
type: template
scope: global
version: 0.4.0
status: draft
description: Skeleton of docs/design/component-mapping.md - every decorative or animated component per section with its sweep slot, its source (a library item, ui-react, the project, a generated asset, or written by hand with a reason), the reason it supports the section, its performance cost, and its fallback on mobile and with reduced motion.
depends_on: [design-intelligence, motion, ui-resources]
stacks: []
verification: "Every decorative background or animation in the built pages has a row whose reason names the purpose of its section, not its looks, and ui-sources.mjs check passes on the file"
---

<!--
Guidance for the AI (delete all comments in the output):
- A component is here because it supports the purpose of its section (identity, focus, separation, explaining a
  change), never because it looks good. "Terlihat keren" or "mengisi ruang" is not a reason.
- Cost: low (CSS only), medium (JS on mount, small library), high (canvas, WebGL, continuous animation).
- Fallback: what shows on a phone and with prefers-reduced-motion.
- Sweep: the slot id searched with `ui-sources.mjs search ... --slot <id> --log docs/design/source-sweep.json`
  (references/frontend/ui-resources.md). Every row has one; several rows may share a slot.
- Sumber: `@react-bits/<item>`, `@magicui/<item>`, `@aceternity/<item>`, `@lightswind/<item>`, `@shadcn/<item>`
  (the status goes in the Status column), `ui-react: <Component>`, `proyek: <path>`, `aset: <file>` for a generated
  image, a Blender render, or a video loop, or `tulis sendiri: <reason>` when no candidate fits. The reason is
  about fit (form, composition, behavior); "the candidate needs motion" is not one, because the motion stack is
  approved (ADR-0053, row write-own-reason). The check also counts the sources for the gate (row adoption).
- Status (Must, ADR-0060), for a library row: `dipakai` = the library code installed as is; `diadaptasi` = the
  library code installed and changed. Both need `ui-sources.mjs view <id> --log docs/design/source-sweep.json`
  first (row view-missing fails otherwise). `acuan` = inspiration only, the piece is written by hand; it does not
  count as from a library. Never label a piece `diadaptasi` when its code was not opened.
- Peran: what the piece does in the composition, first word one of atmosfer, fokus, penghubung, bukti, tekstur,
  aksi, transisi (references/frontend/ui-resources.md, Composing what was taken). A library item is raw material:
  write how it is composed (scaled, cropped, combined, overlapped) in Alasan.
- Run `ui-sources.mjs check docs/design/component-mapping.md` before the gate.
-->

# Pemetaan komponen: {nama proyek}

| Section | Komponen | Sweep | Sumber | Status | Peran | Alasan | Biaya performa | Fallback mobile dan reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Contoh: hero dashboard | Pola titik dengan fade di tepi | hero-pattern | @magicui/dot-pattern | diadaptasi | tekstur | Memberi identitas pada blok pembuka tanpa menyaingi angka; dipudarkan ke tepi dan diletakkan di dalam panel | Rendah (CSS) | Sama; statis |
