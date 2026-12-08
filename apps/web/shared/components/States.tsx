"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { StateIllustration, type StateIllustrationKind } from "@/shared/components/StateIllustration";

/**
 * Keadaan kosong, galat, dan tanpa akses untuk panel (docs/design/panel.md 2.7).
 *
 * Ilustrasinya `StateIllustration` dari workbench (polish putaran 1, P4), bukan ikon dan bukan lagi tumpuk biji:
 * map dengan kertas untuk kosong, tanpa hasil, tanpa akses, dan galat; adegan per halaman (keranjang untuk menu,
 * papan klip untuk kategori dan isi, kalender untuk timeline, orang untuk pengguna, kotak masuk untuk pesan, grafik
 * untuk asal pengunjung). Bloknya `.adm-state`, jadi sorot atau fokus di blok mengipas kertasnya.
 *
 * Galat TIDAK PERNAH tampil sebagai kosong. Dulu sebelas halaman menampilkan "Belum ada ..." saat API
 * gagal, dan pemilik tidak punya cara membedakan data yang hilang dari server yang mati (T6).
 */
export type { StateIllustrationKind };

export function EmptyState({
  title,
  body,
  action,
  illustration = "empty",
  compact = false,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  illustration?: StateIllustrationKind;
  compact?: boolean;
}) {
  return (
    <div className="adm-state" data-compact={compact}>
      <StateIllustration kind={illustration} />
      <p className="adm-state-title">{title}</p>
      {body ? <p className="adm-state-body">{body}</p> : null}
      {action ? <div className="adm-state-action">{action}</div> : null}
    </div>
  );
}

/**
 * Saringan atau cari tanpa hasil (K15): kalimat dengan kata kuncinya dan "Hapus saringan" yang mengosongkan cari
 * dan saringan sekaligus. Bukan keadaan kosong: datanya ada, saringannya yang menyembunyikan.
 */
export function SearchEmptyState({ query, onClear }: { query: string; onClear: () => void }) {
  const q = query.trim();
  return (
    <EmptyState
      compact
      illustration="search"
      title="Tidak ada yang cocok"
      body={q ? `Tidak ada baris dengan kata "${q}" di saringan ini.` : "Tidak ada baris di saringan ini."}
      action={
        <button type="button" className="adm-btn" onClick={onClear}>
          Hapus saringan
        </button>
      }
    />
  );
}

export function ErrorState({
  title = "Data belum bisa dimuat",
  body = "Server tidak menjawab. Periksa koneksi, lalu coba lagi.",
  onRetry,
}: {
  title?: string;
  body?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="adm-state" data-tone="error" role="alert">
      <StateIllustration kind="error" />
      <p className="adm-state-title">{title}</p>
      <p className="adm-state-body">{body}</p>
      {onRetry ? (
        <div className="adm-state-action">
          <button type="button" className="adm-btn" onClick={onRetry}>
            Coba lagi
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function NoAccessState() {
  return (
    <div className="adm-card">
      <div className="adm-state">
        <StateIllustration kind="locked" />
        <p className="adm-state-title">Halaman ini khusus owner</p>
        <p className="adm-state-body">Akun Anda bisa membuka ringkasan, menu, dan pesan.</p>
        <div className="adm-state-action">
          <Link className="adm-btn" href="/dashboard">
            Ke Ringkasan situs
          </Link>
        </div>
      </div>
    </div>
  );
}
