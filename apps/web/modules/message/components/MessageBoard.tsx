"use client";

import { useState } from "react";

import { shortDateTime } from "@/modules/admin/dashboard/overview";
import {
  ListBoard,
  RowTitle,
  type ListColumn,
} from "@/shared/components/ListBoard";
import { useDebounce } from "@/shared/hooks/useDebounce";

import {
  useMessageCounts,
  useMessageList,
  type ContactMessage,
  type ContactStatus,
} from "../hooks/useMessages";

export const STATUS_LABEL: Record<ContactStatus, string> = {
  new: "Baru",
  read: "Dibaca",
  replied: "Dibalas",
  spam: "Spam",
};
const STATUS_TONE: Record<ContactStatus, string> = {
  new: "accent",
  read: "muted",
  replied: "ok",
  spam: "danger",
};

type StatusFilter = "all" | ContactStatus;
const PER_PAGE = 20;

/**
 * Pesan (F-24, U17): satu-satunya daftar yang tumbuh, jadi berhalaman 20 di server, terbaru di atas.
 *
 * Pesan baru bertitik DAN tebal, bukan warna saja. Saringan status bersegmen dengan jumlah dari `meta.total`. Cari
 * ber-debounce 300 ms ke server (`q`). Ketuk baris membuka laci bawah untuk kedua peran.
 */
export function MessageBoard({
  onOpen,
}: {
  onOpen: (message: ContactMessage) => void;
}) {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const debounced = useDebounce(query);
  const list = useMessageList({
    page,
    perPage: PER_PAGE,
    q: debounced.trim() || undefined,
    status: filter === "all" ? undefined : filter,
  });
  const { counts } = useMessageCounts();
  const rows = list.data?.data ?? [];
  const totalPages = list.data?.meta.totalPages ?? 1;
  const total = list.data?.meta.total ?? 0;

  const columns: ListColumn<ContactMessage>[] = [
    {
      key: "from",
      header: "Pengirim dan pesan",
      cell: (m) => (
        <span className="adm-msg">
          <span
            className="adm-msg-dot"
            data-new={m.status === "new"}
            aria-hidden="true"
          />
          <span>
            <RowTitle
              title={m.name}
              badges={
                m.status === "new" ? (
                  <span className="adm-sr">
                    <span>Baru.</span>
                  </span>
                ) : null
              }
              meta={
                <span className="adm-msg-snippet">
                  <span>{m.message}</span>
                </span>
              }
            />
          </span>
        </span>
      ),
    },
    {
      key: "email",
      header: "Surel",
      width: "220px",
      mobile: "hidden",
      cell: (m) => (
        <span className="adm-list-muted adm-ellipsis">
          <span>{m.email}</span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "100px",
      mobile: "control",
      cell: (m) => (
        <span className="adm-badge" data-tone={STATUS_TONE[m.status]}>
          {STATUS_LABEL[m.status]}
        </span>
      ),
    },
    {
      key: "at",
      header: "Masuk",
      width: "130px",
      numeric: true,
      mobile: "side",
      cell: (m) => (
        <time dateTime={m.createdAt} className="adm-list-muted">
          {shortDateTime(m.createdAt)}
        </time>
      ),
    },
  ];

  const options: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "Semua" },
    { key: "new", label: "Baru" },
    { key: "read", label: "Dibaca" },
    { key: "replied", label: "Dibalas" },
    { key: "spam", label: "Spam" },
  ];

  return (
    <ListBoard<ContactMessage, StatusFilter>
      caption="Pesan masuk, terbaru di atas"
      grouped={false}
      columns={columns}
      groups={[{ id: "page", name: "Pesan", items: rows }]}
      rowKey={(m) => m.id}
      rowAttrs={(m) => ({ "data-unread": m.status === "new" })}
      onRowClick={onOpen}
      search={{
        value: query,
        onChange: (v) => {
          setQuery(v);
          setPage(1);
        },
        placeholder: "Cari nama, surel, atau isi",
        label: "Cari pesan",
      }}
      filters={{
        label: "Saring status pesan",
        value: filter,
        onChange: (v) => {
          setFilter(v);
          setPage(1);
        },
        options: options.map((o) => ({
          ...o,
          count: counts[o.key],
          attention: o.key === "new",
        })),
      }}
      loading={list.isLoading}
      error={Boolean(list.error)}
      onRetry={() => void list.refetch()}
      errorBody="Pesan belum bisa dimuat. Periksa koneksi, lalu coba lagi."
      empty={{
          illustration: "inbox",
        title: "Belum ada pesan",
        body: "Kiriman dari form kontak situs akan masuk ke sini.",
      }}
      onClearFilters={() => {
        setQuery("");
        setFilter("all");
        setPage(1);
      }}
      below={
        totalPages > 1 ? (
          <nav className="adm-pager" aria-label="Halaman pesan">
            <button
              type="button"
              className="adm-btn"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Sebelumnya
            </button>
            <span>
              Halaman {page} dari {totalPages}
            </span>
            <button
              type="button"
              className="adm-btn"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Berikutnya
            </button>
          </nav>
        ) : null
      }
      footer={
        <>
          {list.isLoading
            ? "Memuat..."
            : `${total} pesan${filter === "all" ? "" : ` berstatus ${STATUS_LABEL[filter].toLowerCase()}`}.`}{" "}
          Pesan baru bertitik dan tebal. Membuka pesan menandainya dibaca.
        </>
      }
    />
  );
}
