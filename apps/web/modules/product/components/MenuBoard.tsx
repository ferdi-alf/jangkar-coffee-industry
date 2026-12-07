"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { useSession } from "@/modules/admin/hooks/useSession";
import { useCategoryList } from "@/modules/category/hooks/useCategories";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { EmptyState, ErrorState } from "@/shared/components/States";
import { ApiError } from "@/shared/lib/api-client";

import type { ProductListItem } from "../contracts/product";
import { useDeleteProduct, useProductList, useToggleSoldOut } from "../hooks/useProducts";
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
  return (
    <button type="button" className="adm-btn" data-variant="primary" data-check="primary-action" onClick={onAdd}>
      <Plus size={16} aria-hidden="true" />
      <span className="adm-label-long">Tambah item menu</span>
      <span className="adm-label-short">Tambah</span>
    </button>
  );
}

export function MenuBoard({ onEdit }: { onEdit: (id: string) => void }) {
  const { can } = useSession();
  const manage = can("menu-products.manage");
  const toggleAllowed = can("menu-products.toggle-sold-out");

  const [filter, setFilter] = useState<MenuFilter>("all");
  const [query, setQuery] = useState("");
  const [override, setOverride] = useState<Record<string, boolean>>({});
  const [removing, setRemoving] = useState<ProductListItem | null>(null);

  const list = useProductList({ page: 1, perPage: 100, ecommerce: false });
  const categories = useCategoryList({ page: 1, perPage: 100 });
  const toggle = useToggleSoldOut();
  const remove = useDeleteProduct();

  const items = useMemo(
    () => (list.data?.data ?? []).map((i) => (i.id in override ? { ...i, isSoldOut: override[i.id]! } : i)),
    [list.data, override],
  );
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

  function setSoldOut(item: ProductListItem, isSoldOut: boolean) {
    setOverride((o) => ({ ...o, [item.id]: isSoldOut }));
    toggle.mutate(
      { id: item.id, isSoldOut },
      {
        onSuccess: () => toast.success(isSoldOut ? `${item.title} ditandai habis.` : `${item.title} tersedia lagi.`),
        onError: () => toast.error(`Tanda habis ${item.title} belum tersimpan. Coba lagi.`),
        /* Sesudah daftar dimuat ulang (onSuccess hook menunggu invalidasi), nilai server yang berlaku. */
        onSettled: () =>
          setOverride((o) => {
            const next = { ...o };
            delete next[item.id];
            return next;
          }),
      },
    );
  }

  const loading = list.isLoading;
  const failed = Boolean(list.error);
  const filtered = filter !== "all" || query.trim() !== "";

  return (
    <div className="adm-card adm-board" data-fixed="fill">
      <div className="adm-toolbar">
        <label className="adm-search">
          <Search size={16} aria-hidden="true" />
          <span className="adm-sr">Cari item menu</span>
          <input
            className="adm-input"
            type="search"
            value={query}
            placeholder="Cari nama atau SKU"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="adm-seg" role="group" aria-label="Saring menu">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              data-attn={f.key !== "all" && counts[f.key] > 0 ? "true" : undefined}
            >
              {f.label}
              <span className="adm-seg-count">{counts[f.key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="adm-board-body">
        {failed ? (
          <ErrorState body="Menu belum bisa dimuat. Periksa koneksi, lalu coba lagi." onRetry={() => void list.refetch()} />
        ) : loading ? (
          <div className="adm-board-skel" aria-label="Memuat menu">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="adm-skel" style={{ height: 40 }} />
            ))}
          </div>
        ) : groups.length === 0 ? (
          filtered ? (
            <EmptyState
              compact
              title="Tidak ada item yang cocok"
              body={query ? `Tidak ada item dengan kata "${query.trim()}".` : "Tidak ada item di saringan ini."}
              action={
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                  }}
                >
                  Hapus saringan
                </button>
              }
            />
          ) : (
            <EmptyState title="Belum ada item menu" body="Item yang ditambahkan di sini tampil di menu outlet situs." />
          )
        ) : (
          <table className="adm-menu" data-manage={manage}>
            <caption className="adm-sr">Menu utama per kategori</caption>
            <thead>
              <tr>
                <th scope="col">Tersedia</th>
                <th scope="col">Item</th>
                <th scope="col">Kanal</th>
                <th scope="col" data-numeric="true">
                  Harga
                </th>
                {manage ? (
                  <th scope="col">
                    <span className="adm-sr">Aksi</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.id} data-uncategorized={group.uncategorized}>
                <tr className="adm-menu-group">
                  <th scope="rowgroup" colSpan={manage ? 5 : 4}>
                    <span>{group.name}</span>
                    <span className="adm-menu-group-count">{group.items.length} item</span>
                    {group.uncategorized ? (
                      <span className="adm-menu-group-note">Tidak tampil di situs sampai diberi kategori.</span>
                    ) : null}
                  </th>
                </tr>
                {group.items.map((item) => (
                  <tr
                    key={item.id}
                    data-soldout={item.isSoldOut}
                    data-clickable={manage}
                    onClick={manage ? () => onEdit(item.id) : undefined}
                  >
                    <td className="adm-menu-switch">
                      {toggleAllowed ? (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={!item.isSoldOut}
                          aria-label={`Tersedia: ${item.title}`}
                          className="adm-switch"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSoldOut(item, !item.isSoldOut);
                          }}
                        >
                          <span className="adm-switch-knob" aria-hidden="true" />
                          <span className="adm-switch-text" aria-hidden="true">
                            {item.isSoldOut ? "Habis" : "Tersedia"}
                          </span>
                        </button>
                      ) : null}
                    </td>
                    <td className="adm-menu-item">
                      <span className="adm-menu-name">
                        <span className="adm-menu-title">{item.title}</span>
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
                      </span>
                      <span className="adm-menu-meta">
                        <code>{item.sku}</code>
                        <span className="adm-menu-channel-inline">{channelText(item)}</span>
                      </span>
                    </td>
                    <td className="adm-menu-channel">{channelText(item)}</td>
                    <td className="adm-menu-price" data-numeric="true" data-empty={item.basePrice === null && !item.priceNote}>
                      {priceText(item)}
                    </td>
                    {manage ? (
                      <td className="adm-menu-actions">
                        <div className="adm-cell-actions">
                          <button
                            type="button"
                            className="adm-btn"
                            data-variant="ghost"
                            data-icon="true"
                            aria-label={`Ubah ${item.title}`}
                            title="Ubah"
                            onClick={(event) => {
                              event.stopPropagation();
                              onEdit(item.id);
                            }}
                          >
                            <Pencil size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="adm-btn"
                            data-variant="ghost"
                            data-icon="true"
                            aria-label={`Hapus ${item.title}`}
                            title="Hapus"
                            onClick={(event) => {
                              event.stopPropagation();
                              setRemoving(item);
                            }}
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        )}
      </div>

      <p className="adm-board-foot">
        {loading ? "Memuat..." : `${counts.all} item di menu outlet.`} Tanda habis langsung tampil di situs, dicoret dan berlabel.
        {manage ? <span className="adm-board-tap"> Ketuk baris untuk mengubah item.</span> : null}
      </p>

      <DeleteMenuItem item={removing} onClose={() => setRemoving(null)} remove={remove} />
    </div>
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
                onError: (error) =>
                  toast.error(
                    error instanceof ApiError && error.status === 403
                      ? "Peran Anda tidak berwenang menghapus item."
                      : "Item belum terhapus. Coba lagi.",
                  ),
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
