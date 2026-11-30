---
name: external-services
type: template
scope: global
version: 0.1.1
status: draft
description: Project register of every outside service, API, dataset, and asset source with its purpose, options and recommendation, access Ferdi must provide, env key names, cost, and status, so keys and paid services never appear silently.
depends_on: [external-resources]
stacks: []
verification: "Every outside service or key used in the code has a row; every row with status siap has its env keys in .env.example; no secret value appears in the file"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/external-services.md. One file per project; every stage adds to it.
- Follow rules/global/external-resources.md. Never write a secret value here, only key names.
- One row per service. Options and the recommendation come from the "Several options" table of
  the rule; a choice that shapes the system also gets an ADR (link it in "Catatan").
- Status: "menunggu Ferdi" (account, key, plan, or decision needed), "siap" (keys filled and
  tested in test mode), "produksi" (live keys set on the server by Ferdi), "ditolak" (not used,
  with the reason), "publik" (no account or key needed).
- Free public resources (fonts, icon sets, open datasets) go in the second table with their license.
- Laravel projects keep the Pwned Passwords row (starter A calls it through Password::uncompromised()
  in production); delete it only when the client forbids outbound calls, and turn the check off then.
-->

# Layanan luar: {Nama project}

| | |
| --- | --- |
| Diperbarui | YYYY-MM-DD |
| Rujukan | `02-system-design.md`, `decisions/` |

## Layanan yang butuh akses atau biaya

| Layanan | Untuk | Opsi (tulis "rekomendasi" di opsi terpilih) | Yang perlu Ferdi lakukan | Nama env | Biaya | Status | Catatan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | menunggu Ferdi | |

## Resource publik

| Resource | Untuk | Sumber | Lisensi | Catatan |
| --- | --- | --- | --- | --- |
| Have I Been Pwned, Pwned Passwords | Menolak password yang pernah bocor saat daftar dan ganti password (produksi) | `api.pwnedpasswords.com`, hanya 5 karakter awal hash SHA-1 yang dikirim | Gratis, tanpa key | Bila layanan tidak terjangkau, password tetap diterima |
| | | | | |

## Key per lingkungan

<!-- Names only. Shows which keys each environment needs and who sets them. -->

| Nama env | App | Lokal | Staging | Produksi | Diisi oleh |
| --- | --- | --- | --- | --- | --- |
| | | test | test | live | Ferdi (panel hosting) |
