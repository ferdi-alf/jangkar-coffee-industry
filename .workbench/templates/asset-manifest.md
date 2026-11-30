---
name: asset-manifest
type: template
scope: global
version: 0.2.0
status: draft
description: Skeleton of docs/design/asset-manifest.md - every image, illustration, icon set, model, loop, or visual component a project uses, with where it is used, its source, license, attribution, its display and delivered size, its format, its loading strategy, and status.
depends_on: [visual-assets, external-resources]
stacks: []
verification: "Every image slot in the built pages has a row with a source and a license, or an open asset request"
---

<!--
Guidance for the AI (delete all comments in the output):
- Planned in skills/design-direction/SKILL.md (asset plan), updated whenever an asset is added or replaced.
- Source order: client asset, then an openly licensed source (Unsplash, Pexels, CC0 or CC BY), then an SVG or
  illustration written in code, then an image prompt for Ferdi (templates/asset-request.md).
- License: the exact license name; attribution text when the license asks for it. A component from React Bits,
  Magic UI, Aceternity, or Lightswind is listed too, with the license checked first (references/frontend/ui-resources.md).
- Size and loading (references/frontend/visual-assets.md, Quality first, then loading): the widest display width in CSS px
  and the delivered width (at least 2x), the format with its file size, and one loading strategy (preload, placeholder
  then HD, after the first paint, in view, on interaction, when idle, full preload with a loader).
-->

# Manifest aset: {nama proyek}

| Lokasi pemakaian | Aset | Sumber | Lisensi | Atribusi | Tampil / kirim (px) | Format, ukuran | Loading | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Contoh: hero dashboard siswa | Ilustrasi meja belajar | SVG kode | Milik proyek | - | - | SVG | inline | dipakai |
| Contoh: latar hero landing | Ruang senja, dibuat lokal lalu di-upscale | generator lokal | Apache-2.0 | - | 1440 / 2880 | AVIF, 640 KB | preload | dipakai |
| | | klien / sumber terbuka / SVG kode / generator lokal / Blender / prompt gambar | | | | | preload / placeholder lalu HD / setelah first paint / saat terlihat / saat interaksi / saat idle / preload penuh | direncanakan / menunggu Ferdi / dipakai |
