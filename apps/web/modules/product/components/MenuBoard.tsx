"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { useSession } from "@/modules/admin/hooks/useSession";
import { useCategoryList } from "@/modules/category/hooks/useCategories";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import {
  AddButton,
  ListBoard,
  RowAction,
  RowActions,
  RowTitle,
  SoldOutSwitch,
  type ListColumn,
} from "@/shared/components/ListBoard";
import { errorSentence } from "@/shared/lib/form-errors";

import type { ProductListItem } from "../contracts/product";
import { useDeleteProduct, useProductList } from "../hooks/useProducts";
import { useSoldOutSwitch } from "../hooks/useSoldOutSwitch";
import { channelText, filterCounts, groupMenu, priceText, type MenuFilter } from "../lib/menu-board";

/**
 * Papan Menu utama (F-15, F-16; docs/design/panel.md bagian 6).
 *
 * Menu outlet hanya puluhan item, jadi dimuat UTUH dalam satu permintaan (batas API 100) lalu dikelompokkan,
 * disaring, dan dicari di klien. Pengelompokannya sama dengan situs (R-079), sehingga yang dilihat staff di
 * panel cocok dengan yang dilihat tamu.
 *
 * Sakelar habis untuk owner DAN staff (alur 4). Dulu staff tidak punya jalan sama sekali: kotak "Sedang habis"
 * hanya ada di form ubah yang menyimpan lewat endpoint owner (temuan T3). Sakelar memakai
 * `PATCH /products/:id/sold-out`, dioptimistis, dan kembali dengan toast bila server menolak.
 *
 * Aksi yang tidak boleh untuk peran itu TIDAK dirender (T2). Pagar tetap di server.
 */
const FILTERS: { key: MenuFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "soldout", label: "Habis" },
  { key: "uncategorized", label: "Tanpa kategori" },
  { key: "unpublished", label: "Belum tayang" },
];

const STATUS = { draft: "Draf", archived: "Arsip", published: "Tayang" } as const;

export function MenuAddButton({ onAdd }: { onAdd: () => void }) {
  return <AddButton label="Tambah item menu" onClick={onAdd} />;
}

export function MenuBoard({ onEdit }: { onEdit: (id: string) => void }) {
  const { can } = useSession();
  const manage = can("menu-products.manage");
  const toggleAllowed = can("menu-products.toggle-sold-out");

  const [filter, setFilter] = useState<MenuFilter>("all");
  const [query, setQuery] = useState("");
  const [removing, setRemoving] = useState<ProductListItem | null>(null);

  const list = useProductList({ page: 1, perPage: 100, ecommerce: false });
  const categories = useCategoryList({ page: 1, perPage: 100 });
  const remove = useDeleteProduct();
  const soldOut = useSoldOutSwitch();

  const items = useMemo(() => soldOut.apply(list.data?.data ?? []), [list.data, soldOut]);
  const counts = useMemo(() => filterCounts(items), [items]);
  const groups = useMemo(
    () =>
      groupMenu(
        items,
        (categories.data?.data ?? []).map((c) => ({ id: c.id, name: c.name, sortOrder: c.sortOrder })),
        filter,
        query,
      ),
    [items, categories.data, filter, query],
  );

  const columns: ListColumn<ProductListItem>[] = [
    {
      key: "switch",
      header: "Tersedia",
      width: "132px",
      mobile: "control",
      cell: (item) =>
        toggleAllowed ? (
          <SoldOutSwitch title={item.title} soldOut={item.isSoldOut} onToggle={(v) => soldOut.toggle(item, v)} />
        ) : null,
    },
    {
      key: "item",
      header: "Item",
      cell: (item) => (
        <RowTitle
          title={item.title}
          badges={
            <>
              {item.isSoldOut ? (
                <span className="adm-badge" data-tone="danger">
                  Habis
                </span>
              ) : null}
              {item.isFavourite ? (
                <span className="adm-badge" data-tone="muted">
                  Favorit
                </span>
              ) : null}
              {item.status !== "published" ? (
                <span className="adm-badge" data-tone="warn">
                  {STATUS[item.status]}
                </span>
              ) : null}
            </>
          }
          meta={
            <>
              <code>{item.sku}</code>
              <span className="adm-list-inline">{channelText(item)}</span>
            </>
          }
        />
      ),
    },
    {
      key: "channel",
      header: "Kanal",
      width: "130px",
      mobile: "hidden",
      cell: (item) => <span className="adm-list-muted">{channelText(item)}</span>,
    },
    {
      key: "price",
      header: "Harga",
      width: "130px",
      numeric: true,
      mobile: "side",
      cell: (item) => (
        <span className={item.basePrice === null && !item.priceNote ? "adm-list-empty" : undefined}>
          {priceText(item)}
        </span>
      ),
    },
  ];
  if (manage) {
    columns.push({
      key: "actions",
      header: <span className="adm-sr">Aksi</span>,
      width: "100px",
      mobile: "hidden",
      cell: (item) => (
        <RowActions>
          <RowAction kind="edit" label={`Ubah ${item.title}`} onClick={() => onEdit(item.id)} />
          <RowAction kind="delete" label={`Hapus ${item.title}`} onClick={() => setRemoving(item)} />
        </RowActions>
      ),
    });
  }

  return (
    <>
      <ListBoard<ProductListItem, MenuFilter>
        caption="Menu utama per kategori"
        width="narrow"
        columns={columns}
        groups={groups.map((g) => ({
          id: g.id,
          name: g.name,
          items: g.items,
          tone: g.uncategorized ? "warn" : undefined,
          note: g.uncategorized ? "Tidak tampil di situs sampai diberi kategori." : undefined,
        }))}
        rowKey={(item) => item.id}
        rowAttrs={(item) => ({ "data-soldout": item.isSoldOut })}
        onRowClick={manage ? (item) => onEdit(item.id) : undefined}
        search={{ value: query, onChange: setQuery, placeholder: "Cari nama atau SKU", label: "Cari item menu" }}
        filters={{
          label: "Saring menu",
          value: filter,
          onChange: setFilter,
          options: FILTERS.map((f) => ({ ...f, count: counts[f.key], attention: f.key !== "all" })),
        }}
        loading={list.isLoading}
        error={Boolean(list.error)}
        onRetry={() => void list.refetch()}
        errorBody="Menu belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        empty={{
          illustration: "cart",
          title: "Belum ada item menu",
          body: "Item yang ditambahkan di sini tampil di menu outlet situs.",
        }}
        onClearFilters={() => {
          setFilter("all");
          setQuery("");
        }}
        footer={
          <>
            {list.isLoading ? "Memuat..." : `${counts.all} item di menu outlet.`} Tanda habis langsung tampil di situs,
            dicoret dan berlabel.
            {manage ? <span className="adm-board-tap"> Ketuk baris untuk mengubah item.</span> : null}
          </>
        }
      />

      <DeleteMenuItem item={removing} onClose={() => setRemoving(null)} remove={remove} />
    </>
  );
}

/** Konfirmasi hapus, dipakai baris (desktop) dan kaki form ubah (ponsel). */
export function DeleteMenuItem({
  item,
  onClose,
  remove,
  onDeleted,
}: {
  item: Pick<ProductListItem, "id" | "sku" | "title"> | null;
  onClose: () => void;
  remove: ReturnType<typeof useDeleteProduct>;
  onDeleted?: () => void;
}) {
  return (
    <ConfirmDialog
      open={Boolean(item)}
      title="Hapus item ini?"
      description={item ? `${item.sku} ${item.title}` : undefined}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="adm-btn" data-autofocus onClick={onClose}>
            Batal
          </button>
          <button
            type="button"
            className="adm-btn"
            data-variant="danger"
            disabled={remove.isPending}
            onClick={() => {
              if (!item) return;
              remove.mutate(item.id, {
                onSuccess: () => {
                  toast.success(`${item.title} dihapus.`);
                  onClose();
                  onDeleted?.();
                },
                onError: (error) => toast.error(errorSentence(error, `${item.title} belum terhapus. Coba lagi.`)),
              });
            }}
          >
            {remove.isPending ? "Menghapus..." : "Hapus"}
          </button>
        </>
      }
    >
      <p style={{ margin: 0, fontSize: "0.86rem", lineHeight: 1.6 }}>
        Terjemahan, varian, dan kanal item ini ikut terhapus. Tindakan ini tidak bisa dibatalkan.
      </p>
    </ConfirmDialog>
  );
}
