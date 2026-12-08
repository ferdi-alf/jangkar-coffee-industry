"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Keadaan kosong, galat, dan tanpa akses untuk panel (docs/design/panel.md 2.7).
 *
 * Ilustrasinya potongan dari keluarga halaman masuk L1, bukan ikon: tumpuk biji hijau untuk "belum ada"
 * (bahan yang belum disangrai), tumpuk matang untuk "semua beres". Tidak ada aset baru.
 *
 * Galat TIDAK PERNAH tampil sebagai kosong. Dulu sebelas halaman menampilkan "Belum ada ..." saat API
 * gagal, dan pemilik tidak punya cara membedakan data yang hilang dari server yang mati (T6).
 */
const ART = {
  green: { src: "/kopi/tumpuk-hijau.webp", width: 640, height: 366 },
  roasted: { src: "/kopi/tumpuk-matang.webp", width: 640, height: 422 },
} as const;

export function EmptyState({
  title,
  body,
  action,
  art = "green",
  compact = false,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  art?: keyof typeof ART;
  compact?: boolean;
}) {
  const image = ART[art];
  return (
    <div className="adm-state" data-compact={compact}>
      <Image
        className="adm-state-art"
        src={image.src}
        alt=""
        aria-hidden="true"
        width={image.width}
        height={image.height}
        sizes="120px"
      />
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
