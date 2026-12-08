"use client";

import { useMemo } from "react";

import {
  ListBoard,
  RowAction,
  RowActions,
  RowTitle,
  type ListColumn,
} from "@/shared/components/ListBoard";

import type { TimelineEntry } from "../contracts/timeline";
import { useTimelineList } from "../hooks/useTimeline";

/** "2024" untuk satu tahun, "2023 sampai 2025" untuk rentang. Tidak pernah "sampai kini" (F-05). */
export function yearLabel(
  entry: Pick<TimelineEntry, "year" | "yearEnd">,
): string {
  return entry.yearEnd === null || entry.yearEnd === entry.year
    ? String(entry.year)
    : `${entry.year} sampai ${entry.yearEnd}`;
}

/** Urut tahun, lalu urutan manual untuk tahun yang sama: sama dengan halaman Tentang (`orderJourney` mode year). */
export function sortTimeline(entries: TimelineEntry[]): TimelineEntry[] {
  return [...entries].sort(
    (a, b) => a.year - b.year || a.sortOrder - b.sortOrder,
  );
}

/** Timeline (U26): daftar tonggak urut tahun, judul Indonesia dan English berdampingan. */
export function TimelineBoard({
  onEdit,
  onDelete,
  onAdd,
}: {
  onEdit: (entry: TimelineEntry) => void;
  onDelete: (entry: TimelineEntry) => void;
  onAdd: () => void;
}) {
  const list = useTimelineList();
  const entries = useMemo(() => sortTimeline(list.data ?? []), [list.data]);

  const columns: ListColumn<TimelineEntry>[] = [
    {
      key: "year",
      header: "Tahun",
      width: "150px",
      mobile: "side",
      cell: (e) => <strong className="adm-year">{yearLabel(e)}</strong>,
    },
    {
      key: "title",
      header: "Tonggak",
      mobile: "main",
      cell: (e) => (
        <RowTitle
          title={e.translations?.id.title ?? e.title}
          badges={
            e.status === "draft" ? (
              <span className="adm-badge" data-tone="muted">
                Draf
              </span>
            ) : null
          }
          meta={
            e.translations?.en.title ? (
              <span lang="en">{e.translations.en.title}</span>
            ) : (
              <span className="adm-list-empty">Judul English belum diisi</span>
            )
          }
        />
      ),
    },
    {
      key: "actions",
      header: <span className="adm-sr">Aksi</span>,
      width: "100px",
      mobile: "control",
      cell: (e) => (
        <RowActions>
          <RowAction
            kind="edit"
            label={`Ubah tonggak ${yearLabel(e)}`}
            onClick={() => onEdit(e)}
          />
          <RowAction
            kind="delete"
            label={`Hapus tonggak ${yearLabel(e)}`}
            onClick={() => onDelete(e)}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <ListBoard<TimelineEntry, never>
      caption="Tonggak perjalanan, urut tahun"
      width="narrow"
      columns={columns}
      groups={[{ id: "all", name: "Tonggak", items: entries }]}
      grouped={false}
      rowKey={(e) => e.id}
      onRowClick={onEdit}
      loading={list.isLoading}
      error={Boolean(list.error)}
      onRetry={() => void list.refetch()}
      errorBody="Timeline belum bisa dimuat. Periksa koneksi, lalu coba lagi."
      empty={{
          illustration: "calendar",
        title: "Belum ada tonggak",
        body: "Tonggak tampil di bagian Perjalanan halaman Tentang.",
        action: (
          <button type="button" className="adm-btn" onClick={onAdd}>
            Tambah tonggak
          </button>
        ),
      }}
      footer={
        <>
          {entries.length} tonggak, tampil di halaman Tentang menurut tahun.
          Tahun akhir kosong berarti satu tahun.
          <span className="adm-board-tap">
            {" "}
            Ketuk baris untuk mengubah tonggak.
          </span>
        </>
      }
    />
  );
}
