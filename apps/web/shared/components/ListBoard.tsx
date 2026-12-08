"use client";

import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";

import {
  EmptyState,
  ErrorState,
  SearchEmptyState,
} from "@/shared/components/States";

import "./list-board.css";

/**
 * Papan daftar panel (docs/design/panel.md 4.1), diekstrak dari Menu utama yang lulus gate.
 *
 * Satu kartu yang mengisi sisa layar: bilah alat (cari dan saringan bersegmen berjumlah), kelompok dengan kepala
 * lengket, baris bergrid di desktop dan baris dua tingkat di ponsel, kaki ringkasan. Keadaannya bawaan: kerangka,
 * galat dengan Coba lagi, kosong berilustrasi, dan tanpa hasil dengan "Hapus saringan". Galat tidak pernah tampil
 * sebagai kosong (T6).
 *
 * Penempatan sel di ponsel ditentukan kolomnya lewat `mobile`: `main` (kiri, dua baris), `side` (kanan atas),
 * `control` (kanan bawah), atau `hidden`. Tanpa gulir samping di 360.
 *
 * CSS-nya diimpor komponen ini, bukan `admin.css`, jadi hanya rute panel yang memuatnya (K28).
 */
export interface ListColumn<T> {
  key: string;
  header: ReactNode;
  cell: (item: T) => ReactNode;
  numeric?: boolean;
  /** Lebar kolom desktop (CSS), mis. "132px". Kolom tanpa lebar mengambil sisa. */
  width?: string;
  mobile?: "main" | "side" | "control" | "hidden";
}

export interface ListGroup<T> {
  id: string;
  name: ReactNode;
  items: T[];
  note?: ReactNode;
  /** Kelompok yang perlu perhatian (mis. Tanpa kategori) diberi latar hangat. */
  tone?: "warn";
}

export interface ListFilter<K extends string> {
  key: K;
  label: string;
  count: number;
  /** Jumlah di atas nol diberi nada perhatian. */
  attention?: boolean;
}

export function ListBoard<T, K extends string = string>({
  caption,
  columns,
  groups,
  rowKey,
  onRowClick,
  rowAttrs,
  search,
  filters,
  loading,
  error,
  onRetry,
  errorBody,
  empty,
  onClearFilters,
  footer,
  width = "wide",
  grouped = true,
  below,
}: {
  caption: string;
  columns: ListColumn<T>[];
  groups: ListGroup<T>[];
  rowKey: (item: T) => string;
  /** Hanya untuk peran yang boleh mengubah. Tanpa ini baris tidak bisa diklik. */
  onRowClick?: (item: T) => void;
  rowAttrs?: (
    item: T,
  ) => Record<`data-${string}`, string | boolean | undefined>;
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    label: string;
  };
  filters?: {
    label: string;
    options: ListFilter<K>[];
    value: K;
    onChange: (value: K) => void;
  };
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  errorBody?: string;
  /** Keadaan kosong saat tidak ada satu baris pun (sebelum disaring). */
  empty: { title: string; body?: string; action?: ReactNode };
  /** Dipanggil "Hapus saringan"; dipakai juga untuk tahu apakah ada saringan aktif. */
  onClearFilters?: () => void;
  footer?: ReactNode;
  /** `narrow` untuk daftar yang dibaca menyeberang (kolom tidak melar menjauhkan isinya). */
  width?: "narrow" | "wide";
  /** `false`: satu kelompok tanpa kepala. */
  grouped?: boolean;
  /** Isi tambahan di bawah daftar di dalam kartu (mis. paginasi). */
  below?: ReactNode;
}) {
  const filtered = Boolean(
    (search && search.value.trim() !== "") ||
    (filters && filters.value !== filters.options[0]?.key),
  );
  const rows = groups.reduce((n, g) => n + g.items.length, 0);
  const colSpan = columns.length;

  let body: ReactNode;
  if (error) {
    body = (
      <ErrorState
        body={
          errorBody ??
          "Daftar belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        }
        onRetry={onRetry}
      />
    );
  } else if (loading) {
    body = (
      <div className="adm-list-skel" aria-label="Memuat daftar">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="adm-skel" style={{ height: 40 }} />
        ))}
      </div>
    );
  } else if (rows === 0 && filtered && onClearFilters) {
    body = (
      <SearchEmptyState query={search?.value ?? ""} onClear={onClearFilters} />
    );
  } else if (rows === 0) {
    body = (
      <EmptyState title={empty.title} body={empty.body} action={empty.action} />
    );
  } else {
    body = (
      <table className="adm-list" data-clickable={Boolean(onRowClick)}>
        {/* Teks dibungkus span: pemeriksa tumpang-tindih check-layout hanya mengklip lewat induk teks, jadi teks yang
            langsung di dalam `.adm-sr` terhitung menimpa baris pertama (celah alat, dicatat untuk learning loop). */}
        <caption className="adm-sr">
          <span>{caption}</span>
        </caption>
        <colgroup>
          {columns.map((c) => (
            <col key={c.key} style={c.width ? { width: c.width } : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" data-numeric={c.numeric || undefined}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        {groups
          .filter((g) => g.items.length > 0)
          .map((group) => (
            <tbody key={group.id} data-tone={group.tone}>
              {grouped ? (
                <tr className="adm-list-group">
                  <th scope="rowgroup" colSpan={colSpan}>
                    <span className="adm-list-group-name">{group.name}</span>
                    <span className="adm-list-group-count">
                      {group.items.length} item
                    </span>
                    {group.note ? (
                      <span className="adm-list-group-note">{group.note}</span>
                    ) : null}
                  </th>
                </tr>
              ) : null}
              {group.items.map((item) => (
                <tr
                  key={rowKey(item)}
                  className="adm-list-row"
                  data-clickable={Boolean(onRowClick)}
                  onClick={onRowClick ? () => onRowClick(item) : undefined}
                  {...(rowAttrs?.(item) ?? {})}
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      data-col={c.key}
                      data-area={c.mobile ?? "main"}
                      data-numeric={c.numeric || undefined}
                    >
                      {c.cell(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
      </table>
    );
  }

  return (
    <div className="adm-card adm-board" data-fixed="fill" data-width={width}>
      {/* Saat galat, jumlah saringan dan kaki ringkasan tidak dirender: "0 item" akan menyamarkan galat sebagai
          kosong (K3). */}
      {!error && (search || filters) ? (
        <div className="adm-toolbar">
          {search ? (
            <label className="adm-search">
              <Search size={16} aria-hidden="true" />
              <span className="adm-sr">{search.label}</span>
              <input
                className="adm-input"
                type="search"
                value={search.value}
                placeholder={search.placeholder}
                onChange={(event) => search.onChange(event.target.value)}
              />
            </label>
          ) : null}
          {filters ? <SegmentedFilter {...filters} /> : null}
        </div>
      ) : null}

      <div className="adm-board-body">{body}</div>
      {error ? null : below}

      {footer && !error ? <p className="adm-board-foot">{footer}</p> : null}
    </div>
  );
}

/** Tombol bersegmen berjumlah. Dipakai bilah alat daftar dan status pesan. */
export function SegmentedFilter<K extends string>({
  label,
  options,
  value,
  onChange,
  hideCounts = false,
}: {
  label: string;
  options: ListFilter<K>[];
  value: K;
  onChange: (value: K) => void;
  /** Untuk pemilih status (laci pesan), bukan saringan. */
  hideCounts?: boolean;
}) {
  return (
    <div className="adm-seg" role="group" aria-label={label}>
      {options.map((f) => (
        <button
          key={f.key}
          type="button"
          aria-pressed={value === f.key}
          onClick={() => onChange(f.key)}
          data-attn={f.attention && f.count > 0 ? "true" : undefined}
        >
          {f.label}
          {hideCounts ? null : <span className="adm-seg-count">{f.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Sakelar Tersedia atau Habis: posisi kenop DAN kata, bukan warna saja (R-078). */
export function SoldOutSwitch({
  title,
  soldOut,
  onToggle,
}: {
  title: string;
  soldOut: boolean;
  onToggle: (soldOut: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!soldOut}
      aria-label={`Tersedia: ${title}`}
      className="adm-switch"
      onClick={(event) => {
        event.stopPropagation();
        onToggle(!soldOut);
      }}
    >
      <span className="adm-switch-knob" aria-hidden="true" />
      <span className="adm-switch-text" aria-hidden="true">
        {soldOut ? "Habis" : "Tersedia"}
      </span>
    </button>
  );
}

/** Tombol ikon baris berlabel (panel.md 2.4): terlihat di setiap baris, tanpa menu "⋯". */
export function RowActions({ children }: { children: ReactNode }) {
  return <div className="adm-cell-actions">{children}</div>;
}

export function RowAction({
  label,
  kind,
  onClick,
  disabled,
}: {
  label: string;
  kind: "edit" | "delete" | "remove";
  onClick: () => void;
  disabled?: boolean;
}) {
  const Icon = kind === "edit" ? Pencil : kind === "remove" ? X : Trash2;
  return (
    <button
      type="button"
      className="adm-btn"
      data-variant="ghost"
      data-icon="true"
      data-kind={kind}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      <Icon size={15} aria-hidden="true" />
    </button>
  );
}

/** Aksi utama kepala halaman: label panjang di desktop, pendek di ponsel. */
export function AddButton({
  label,
  short = "Tambah",
  onClick,
}: {
  label: string;
  short?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="adm-btn"
      data-variant="primary"
      data-check="primary-action"
      onClick={onClick}
    >
      <Plus size={16} aria-hidden="true" />
      <span className="adm-label-long">{label}</span>
      <span className="adm-label-short">{short}</span>
    </button>
  );
}

/** Nama baris dengan lencana, dan baris keterangan kecil di bawahnya. */
export function RowTitle({
  title,
  badges,
  meta,
}: {
  title: ReactNode;
  badges?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <>
      <span className="adm-list-name">
        <span className="adm-list-title">{title}</span>
        {badges}
      </span>
      {meta ? <span className="adm-list-meta">{meta}</span> : null}
    </>
  );
}
