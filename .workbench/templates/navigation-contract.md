---
name: navigation-contract
type: template
scope: global
version: 0.1.0
status: draft
description: Written contract for a complex mobile flow - how each screen is entered, where back goes, which state survives back, recreation, and process death, what reloads, the deep link fallback, and the tests that prove it.
depends_on: []
stacks: []
verification: "Every back step in the contract names its destination and the state it restores, and each verification line maps to an automated navigation test"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/navigation/<flow>.md, linked from the feature spec. Headings in the project document language (default Indonesian); ids and keys in English.
- Write one for flows nested more than two levels, mixing tabs and modals, entered from deep links or notifications, containing media viewers, or protecting user input. Simple list and detail screens follow the project standard.
- References: references/mobile/navigation-and-back.md, references/mobile/state-continuity.md.
- Store identifiers and positions, never API payloads.
-->

# Kontrak navigasi: {nama alur}

| Field | Isi |
| --- | --- |
| Flow id | `{story_to_reels}` |
| Fitur | F-{xx} |
| Jenis | {nested push / tabs / modal / deep link / finished flow} |

## Langkah

| # | Layar | Masuk lewat | Konteks yang dibawa (id) |
| --- | --- | --- | --- |
| 1 | {StoryViewer} | push dari Feed | `ownerId`, `storyId`, `segmentIndex` |
| 2 | {ReelsViewer} | push dari langkah 1 | `initialReelId`, `sourceStoryId` |

## Kebijakan back

| Dari | Back ke | State yang dipulihkan |
| --- | --- | --- |
| {ReelsViewer, setelah swipe beberapa reel} | {StoryViewer} | {story dan segmen yang sama; progres dilanjutkan} |
| {StoryViewer} | {Feed} | {posisi scroll feed} |

## State

| State | Jenis | Back | Dibuat ulang | Proses dimatikan |
| --- | --- | --- | --- | --- |
| {segmentIndex} | UI sementara | dipertahankan | dipertahankan | reset |
| {data story} | data layar | cache | diambil ulang bila basi | diambil ulang |

## Deep link dan notifikasi

{URL atau payload, validasi, layar tujuan, dan ke mana back mengarah bila asalnya tidak ada.}

## Alur selesai atau reset

{Langkah yang dihapus dari stack setelah selesai, misalnya checkout atau logout.}

## Input yang belum disimpan

{Draft otomatis atau konfirmasi sebelum keluar.}

## Verifikasi

- [ ] {back dari ReelsViewer kembali ke story yang sama} (tes: `{nama tes}`)
- [ ] {swipe tidak menambah route; satu back keluar dari viewer}
- [ ] {deep link lalu back ke fallback}
- [ ] {alur selesai tidak bisa dimasuki lagi dengan back}
