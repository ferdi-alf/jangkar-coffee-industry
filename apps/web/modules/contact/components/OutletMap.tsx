"use client";

import { useEffect, useRef } from "react";

import "leaflet/dist/leaflet.css";

import type { OutletInfo } from "@/modules/home/lib/outlet";

/**
 * Peta HQ Sako (F-06 U4), dipindah dari `modules/home/components`. Dipasang `LazyMap`, tidak pernah
 * langsung oleh halaman.
 *
 * Leaflet polos, BUKAN react-leaflet. Pembungkus React-nya menambah sekitar
 * 100 KB untuk kemudahan yang tidak dibutuhkan di sini: satu peta, satu
 * penanda, tanpa interaksi React sama sekali.
 *
 * Leaflet diimpor DINAMIS di dalam effect, jadi ia baru diunduh ketika komponen
 * ini benar-benar dipasang. Induknya memasangnya lewat IntersectionObserver,
 * sehingga pengunjung yang tidak pernah menggulir sampai sini tidak membayar
 * satu byte pun.
 *
 * Tile-nya terang lalu disaring CSS agar warnanya jatuh ke palet crest, karena
 * peta berwarna penuh akan jadi satu-satunya benda di halaman yang tidak patuh
 * palet.
 *
 * KOORDINATNYA DATANG DARI TABEL `outlet`, disunting di /outlet pada panel.
 * Selama `coordsApproximate` masih menyala, koordinatnya perkiraan.
 * Karena itu tombol arah memakai ALAMAT TEKS yang terverifikasi, bukan
 * koordinat ini, supaya pengunjung tetap sampai ke tempat yang benar.
 */
export function OutletMap({ label, outlet }: { label: string; outlet: OutletInfo }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    let map: { remove: () => void } | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !holder.current) return;

      const instance = L.map(el, {
        center: [outlet.lat, outlet.lng],
        zoom: 15,
        scrollWheelZoom: false,
        /* Kontainer peta tidak dijadikan perhentian Tab. Tombol zoom dan tautan atribusi tetap terjangkau
           papan ketik dan bisa ditinggalkan dengan Tab berikutnya (V8). */
        keyboard: false,
        attributionControl: true,
      });
      map = instance;

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        /* Layar 2x meminta ubin satu tingkat lebih rinci, supaya peta tidak buram di ponsel. */
        detectRetina: true,
        attribution: "&copy; OpenStreetMap",
      }).addTo(instance);

      // Penanda digambar sendiri, bukan ikon PNG bawaan Leaflet, supaya tidak
      // ada permintaan gambar tambahan dan warnanya patuh palet.
      L.marker([outlet.lat, outlet.lng], {
        icon: L.divIcon({
          className: "ct-pin",
          html: '<span class="ct-pin-dot"></span>',
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
      }).addTo(instance);
    })();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [outlet.lat, outlet.lng]);

  /* `region`, bukan `img`: peta memuat tombol zoom dan tautan atribusi yang bisa difokus, dan `img`
     menyembunyikan anak-anaknya dari pembaca layar. */
  return <div className="ct-map-canvas" ref={holder} role="region" aria-label={label} />;
}
