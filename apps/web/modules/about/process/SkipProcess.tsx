/**
 * Tautan lewati proses sangrai (F-05 U4): tersembunyi sampai mendapat fokus, lalu tampil di atas seksi proses dan
 * memindah pembaca ke seksi perjalanan. Seksi tujuannya ber-`tabIndex={-1}`, jadi fokus ikut pindah. Lompatan ini
 * mendarat di luar rentang pemutar babak, jadi tidak ditangkap (cetak biru tentang.md §4.3 butir 6).
 */
export function SkipProcess({ label, target }: { label: string; target: string }) {
  return (
    <a className="ab-skip aa-link" href={`#${target}`}>
      {label}
    </a>
  );
}
