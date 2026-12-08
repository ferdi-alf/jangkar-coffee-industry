/**
 * Audit perataan sel panel (polish putaran 1, P3). Modul `--interact` untuk `capture-panel.mjs`:
 *
 *   node tools/web/capture-panel.mjs --interact tools/web/panel-align.mjs --no-shots --tag align
 *
 * Untuk tiap baris `ListBoard` (`.adm-list-row`, termasuk tabel sosial Kontak):
 *   - meleset: pusat vertikal isi tiap sel (gabungan kotak anak-anaknya) dibandingkan dengan pusat acuan, lebih dari
 *     2 px. Acuan desktop = pusat baris (baris tabel, sel `vertical-align: middle`); ponsel = pusat sel itu sendiri
 *     di area gridnya, karena baris dua tingkat sengaja menaruh sisi kanan di atas.
 *   - membungkus: anak sel selain kolom utama yang jatuh ke baris kedua (mis. ikon hapus di bawah lencana).
 * Mencetak `ALIGN <rute> <lebar> <jumlah> (sel diperiksa N)` dan paling banyak lima rincian per halaman. Tidak menulis apa pun.
 */
export default async function audit(page, ctx) {
  const { issues, checked } = await page.evaluate(() => {
    const out = [];
    let cellsChecked = 0;
    const rows = document.querySelectorAll(".adm-list-row");
    rows.forEach((row, rowIndex) => {
      const mobile = getComputedStyle(row).display === "grid";
      const rowBox = row.getBoundingClientRect();
      const cells = Array.from(row.children);
      cells.forEach((td, col) => {
        const area = td.getAttribute("data-area");
        if (getComputedStyle(td).display === "none") return;
        const items = [];
        for (const child of td.children) {
          if (child.classList.contains("adm-cell-actions")) items.push(...child.children);
          else items.push(child);
        }
        const boxes = items
          .filter((el) => getComputedStyle(el).display !== "none")
          .map((el) => el.getBoundingClientRect())
          .filter((b) => b.width > 0 && b.height > 0);
        if (boxes.length === 0) return;
        cellsChecked += 1;
        const top = Math.min(...boxes.map((b) => b.top));
        const bottom = Math.max(...boxes.map((b) => b.bottom));
        const center = (top + bottom) / 2;
        const tdBox = td.getBoundingClientRect();
        const reference = mobile ? (tdBox.top + tdBox.bottom) / 2 : (rowBox.top + rowBox.bottom) / 2;
        const off = Math.abs(center - reference);
        const label = `${row.closest("table")?.querySelector("caption")?.textContent?.trim() ?? "?"} r${rowIndex} c${col}`;
        if (off > 2) out.push(`meleset ${off.toFixed(1)}px ${label}`);
        const main = area === "main" || (!mobile && col === 0);
        if (!main && boxes.length > 1) {
          const lines = [];
          for (const b of boxes) {
            const mid = (b.top + b.bottom) / 2;
            if (!lines.some((m) => Math.abs(m - mid) < 6)) lines.push(mid);
          }
          if (lines.length > 1) out.push(`membungkus ${lines.length} baris ${label}`);
        }
      });
    });
    return { issues: out, checked: cellsChecked };
  });
  console.log(`ALIGN ${ctx.route} ${ctx.width} ${issues.length} (sel diperiksa ${checked})`);
  for (const line of issues.slice(0, 5)) console.log(`  ${line}`);
}
