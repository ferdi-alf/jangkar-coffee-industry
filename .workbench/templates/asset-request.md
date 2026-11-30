---
name: asset-request
type: template
scope: global
version: 0.1.1
status: draft
description: Request for a visual asset the AI cannot or should not build in code, with the design problem, exact specs, things to avoid, ready prompts for GPT image, Gemini, and Midjourney, and a Claude Design brief for section-level work.
depends_on: []
stacks: []
verification: "Ferdi can paste any prompt block into its tool without editing, and the returned file drops into the target path at the stated size and format"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/asset-requests/NN-<name>.md, one file per asset or per set (an icon set is one request).
- Headings and explanations in the project document language (default Indonesian). Prompts stay in English: image models follow English best.
- Describe the object, material, and light. Never put client names, logos, brand files, people's names, or personal data in a prompt (rules/global/agent-tool-safety.md).
- Colors come from the project palette in docs/design/direction.md (docs/03-design.md in older projects), written as plain color words plus hex, because image tools ignore CSS variables.
- Fill the shared style block once and repeat it word for word in every prompt of a set, so the set stays consistent.
- Delete the prompt blocks for tools that do not fit (Claude Design is for a section or layout, not a single image).
-->

# Permintaan aset: {nama aset}

| Field | Isi |
| --- | --- |
| Status | diminta <!-- diminta, menunggu aset, diterima, terpasang --> |
| Dipakai di | {halaman / section / komponen} |
| Path tujuan | `{public/images/...webp}` |
| Diminta pada | {YYYY-MM-DD} |

## Masalah desain

{Apa yang harus dicapai aset ini di komposisinya: focal anchor hero, color break di beranda dashboard, set ikon shortcut layanan. Sebut hubungan konten yang diwakilinya.}

## Deskripsi visual

- **Objek:** {apa yang digambar}
- **Bentuk dan material:** {misalnya spiral lembut, plastik matte, kaca buram}
- **Warna:** {kata warna + hex dari palet proyek}
- **Cahaya:** {arah, lembut atau keras, rim light}
- **Sudut pandang dan komposisi:** {tiga perempat, frontal, objek terpotong di tepi kanan}
- **Latar:** {transparan, polos #..., gradien halus}

## Spesifikasi

| Field | Isi |
| --- | --- |
| Rasio | {1:1, 4:3, 16:9, 3:4} |
| Resolusi minimal | {mis. 1600 x 1200 untuk tampilan 800 x 600} |
| Transparansi | {ya / tidak} |
| Format akhir | {WebP dengan alpha, AVIF, SVG} |
| Ukuran file maksimal | {mis. 150 KB setelah kompresi} |

## Yang dihindari

- Teks, huruf, angka, atau watermark di dalam gambar.
- Logo dan merek apa pun.
- Wajah atau orang nyata.
- {hal spesifik lain}

## Gaya bersama (untuk set)

```text
{shared style block: e.g. "soft 3D render, matte pastel plastic, rounded forms, single soft key light from top left, subtle ambient occlusion, no outlines, no text, centered on transparent background"}
```

## Prompt

### GPT image

```text
{One descriptive paragraph: object, material, colors with hex, light, camera angle, composition, background. End with the shared style block for a set, then the exclusions: "No text, no logos, no people." State "transparent background" when needed.}
```

### Gemini

```text
{Same content as a descriptive paragraph. When a reference image exists, start with "Using the attached image as a reference for {shape/lighting only}," and say what must change.}
```

### Midjourney

```text
{object, material, colors, light, angle, background, shared style} --ar {16:9} --style raw --no text, letters, logo, watermark, people
```

### Brief Claude Design (section atau layout)

```text
Goal: {what the section must communicate and to whom}
Content: {the real content items, or "placeholder marked as Contoh"}
Relationships to show: {pairs, sequence, center and members}
Constraints: style recipe {name}, palette {colors with hex}, font {name}, radius {scale}, dark mode {yes/no}
Breakpoints: 360, 768, 1440 px; describe how the layout changes on mobile
Deliver: {2-3 directions | one refined direction} for handoff to Claude Code
```

## Catatan pemasangan

{Diisi saat aset diterima: ukuran akhir, crop yang dipakai, hasil cek kontras dan tampilan di 360, 768, dan 1440 px.}
