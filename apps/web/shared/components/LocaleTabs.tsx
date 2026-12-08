"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * Tab ID dan EN untuk setiap input teks yang tampil publik.
 *
 * Aturan produk, dan berlaku DI SEMUA FORM, bukan hanya form produk: input
 * berisi teks publik dibungkus dua tab, dan input yang tidak bergantung bahasa
 * diletakkan di bawah blok tab. Prop `shared` yang mewujudkan bagian kedua itu,
 * jadi susunannya ditegakkan komponen dan tidak bisa lupa diterapkan.
 *
 * KEDUA PANEL SELALU ADA DI DOM, yang tidak aktif hanya disembunyikan. Ini
 * penting untuk form: kalau panel EN dilepas saat tab ID dibuka, isian EN yang
 * belum disimpan akan hilang begitu pengguna berpindah tab.
 *
 * GALAT DI TAB TERSEMBUNYI (K5). `errorCounts` menulis jumlahnya di tab ("English · 1"). Bila galat baru
 * datang dan tab aktif bersih sementara tab lain bergalat, tab itu diaktifkan dan medan bergalat pertama
 * (`aria-invalid="true"`) di panelnya mendapat fokus, karena galat di panel tersembunyi tidak terlihat dan
 * medannya tidak bisa difokus selama tersembunyi.
 */
export function LocaleTabs({
  id,
  en,
  shared,
  sharedLabel = "Berlaku untuk dua bahasa",
  errorCounts,
  activateOnError = true,
}: {
  id: ReactNode;
  en: ReactNode;
  shared?: ReactNode;
  sharedLabel?: string;
  errorCounts?: { id: number; en: number };
  activateOnError?: boolean;
}) {
  const [active, setActive] = useState<"id" | "en">("id");
  /* `focus`: panel yang medan galat pertamanya difokus sesudah render ini; berubah hanya bersama `key`. */
  const [seen, setSeen] = useState<{ key: string; focus: "id" | "en" | null }>({ key: "0:0", focus: null });
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);

  /* Penyesuaian saat render, bukan setState di dalam effect: jumlah galat yang berubah diperiksa sekali. */
  const counts = errorCounts ?? { id: 0, en: 0 };
  const key = `${counts.id}:${counts.en}`;
  if (key !== seen.key) {
    let focus: "id" | "en" | null = null;
    if (activateOnError && counts.id + counts.en > 0) {
      focus = counts[active] > 0 ? active : active === "id" ? "en" : "id";
      setActive(focus);
    }
    setSeen({ key, focus });
  }

  const focusPanel = seen.focus;
  useEffect(() => {
    if (!focusPanel) return;
    root.current
      ?.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-panel-${focusPanel}`)} [aria-invalid="true"]`)
      ?.focus();
  }, [seen, focusPanel, uid]);

  return (
    <div ref={root}>
      <div className="adm-tabs" role="tablist" aria-label="Bahasa">
        {(["id", "en"] as const).map((locale) => (
          <button
            key={locale}
            type="button"
            role="tab"
            id={`${uid}-tab-${locale}`}
            aria-selected={active === locale}
            aria-controls={`${uid}-panel-${locale}`}
            className="adm-tab"
            onClick={() => setActive(locale)}
          >
            {locale === "id" ? "Indonesia" : "English"}
            {counts[locale] > 0 ? (
              <span className="adm-tab-errors">
                {" "}
                &middot; {counts[locale]}
                <span className="adm-sr"> galat</span>
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${uid}-panel-id`}
        aria-labelledby={`${uid}-tab-id`}
        hidden={active !== "id"}
      >
        {id}
      </div>
      <div
        role="tabpanel"
        id={`${uid}-panel-en`}
        aria-labelledby={`${uid}-tab-en`}
        hidden={active !== "en"}
      >
        {en}
      </div>

      {shared ? (
        <div className="adm-shared-fields">
          <p className="adm-shared-label">{sharedLabel}</p>
          {shared}
        </div>
      ) : null}
    </div>
  );
}
