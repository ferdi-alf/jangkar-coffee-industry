"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { useSession } from "@/modules/admin/hooks/useSession";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { ListBoard, RowAction, RowActions, RowTitle, SoldOutSwitch, type ListColumn } from "@/shared/components/ListBoard";
import { errorSentence } from "@/shared/lib/form-errors";

import type { ProductListItem } from "../contracts/product";
import { useProductList, useSetChannel } from "../hooks/useProducts";
import { useSoldOutSwitch } from "../hooks/useSoldOutSwitch";
import { groupKeliling } from "../lib/list-boards";
import { matchesSearch, priceText } from "../lib/menu-board";

type KelilingFilter = "all" | "soldout";

/** Aksi utama halaman: impor, untuk owner dan staff (`keliling-menu.manage`). */
export function ImportButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="adm-btn" data-variant="primary" data-check="primary-action" onClick={onClick}>
      <Download size={16} aria-hidden="true" />
      <span className="adm-label-long">Impor dari menu utama</span>
      <span className="adm-label-short">Impor</span>
    </button>
  );
}

/**
 * Menu keliling (F-17, U10): item yang dibawa armada.
 *
 * Kelompok Coffee dan Non-Coffee adalah ATURAN TAMPILAN dari slug kategori `non-coffee` (R-080), konstanta yang sama
 * dengan situs, jadi mengganti nama kategori tidak memindah kelompok (R-081).
 *
 * Keluarkan TIDAK menghapus produk: ia hanya mematikan kanal keliling, produknya tetap di Menu utama. Owner dan
 * staff boleh mengeluarkan dan memasang tanda habis; Ubah hanya owner (`POST/PATCH /products` milik owner).
 */
export function KelilingBoard({ onEdit, onImport }: { onEdit: (id: string) => void; onImport: () => void }) {
  const { can } = useSession();
  const manageProducts = can("menu-products.manage");
  const manageKeliling = can("keliling-menu.manage");
  const toggleAllowed = can("menu-products.toggle-sold-out");

  const [filter, setFilter] = useState<KelilingFilter>("all");
  const [query, setQuery] = useState("");
  const [removing, setRemoving] = useState<ProductListItem | null>(null);

  /* `channel=keliling` hanya memulangkan yang kanalnya menyala: isi menu armada, bukan seluruh katalog. */
  const list = useProductList({ page: 1, perPage: 100, channel: "keliling" });
  const soldOut = useSoldOutSwitch();
  const setChannel = useSetChannel();

  const items = useMemo(() => soldOut.apply(list.data?.data ?? []), [list.data, soldOut]);
  const groups = useMemo(() => {
    const shown = items.filter((i) => (filter === "soldout" ? i.isSoldOut : true) && matchesSearch(i, query));
    return groupKeliling(shown).map((g) => ({ id: g.id, name: g.name, items: g.items }));
  }, [items, filter, query]);
  const soldOutCount = items.filter((i) => i.isSoldOut).length;

  function removeFromMenu(item: ProductListItem): void {
    setChannel.mutate(
      { id: item.id, channels: [{ channel: "keliling", available: false }] },
      {
        onSuccess: () => {
          toast.success(`${item.title} dikeluarkan dari menu keliling.`);
          setRemoving(null);
        },
        onError: (error) =>
          toast.error(`${item.title} belum dikeluarkan. ${errorSentence(error, "Coba lagi.")}`),
      },
    );
  }

  const columns: ListColumn<ProductListItem>[] = [];
  if (toggleAllowed) {
    columns.push({
      key: "switch",
      header: "Tersedia",
      width: "132px",
      mobile: "control",
      cell: (item) => (
        <SoldOutSwitch title={item.title} soldOut={item.isSoldOut} onToggle={(v) => soldOut.toggle(item, v)} />
      ),
    });
  }
  columns.push(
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
            </>
          }
          meta={
            <>
              <code>{item.sku}</code>
              <span className="adm-list-inline">{priceText(item)}</span>
            </>
          }
        />
      ),
    },
    {
      key: "price",
      header: "Harga",
      width: "130px",
      numeric: true,
      mobile: "hidden",
      cell: (item) => (
        <span className={item.basePrice === null && !item.priceNote ? "adm-list-empty" : undefined}>
          {priceText(item)}
        </span>
      ),
    },
  );
  if (manageKeliling || manageProducts) {
    columns.push({
      key: "actions",
      header: <span className="adm-sr">Aksi</span>,
      width: manageProducts ? "100px" : "60px",
      mobile: "side",
      cell: (item) => (
        <RowActions>
          {manageProducts ? (
            <RowAction kind="edit" label={`Ubah ${item.title}`} onClick={() => onEdit(item.id)} />
          ) : null}
          {manageKeliling ? (
            <RowAction kind="remove" label={`Keluarkan ${item.title} dari menu keliling`} onClick={() => setRemoving(item)} />
          ) : null}
        </RowActions>
      ),
    });
  }

  return (
    <>
      <ListBoard<ProductListItem, KelilingFilter>
        caption="Menu keliling, Coffee dan Non-Coffee"
        width="narrow"
        columns={columns}
        groups={groups}
        rowKey={(item) => item.id}
        rowAttrs={(item) => ({ "data-soldout": item.isSoldOut })}
        onRowClick={manageProducts ? (item) => onEdit(item.id) : undefined}
        search={{ value: query, onChange: setQuery, placeholder: "Cari nama atau SKU", label: "Cari item keliling" }}
        filters={{
          label: "Saring menu keliling",
          value: filter,
          onChange: setFilter,
          options: [
            { key: "all", label: "Semua", count: items.length },
            { key: "soldout", label: "Habis", count: soldOutCount, attention: true },
          ],
        }}
        loading={list.isLoading}
        error={Boolean(list.error)}
        onRetry={() => void list.refetch()}
        errorBody="Menu keliling belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        empty={{
          illustration: "cart",
          title: "Belum ada item di menu keliling",
          body: "Impor item dari menu utama supaya tampil di menu armada situs.",
          action: manageKeliling ? (
            <button type="button" className="adm-btn" onClick={onImport}>
              Impor dari menu utama
            </button>
          ) : undefined,
        }}
        onClearFilters={() => {
          setFilter("all");
          setQuery("");
        }}
        footer={
          <>
            {list.isLoading ? "Memuat..." : `${items.length} item di menu armada.`} Kelompok mengikuti kategori: yang
            berkategori Non-Coffee masuk Non-Coffee, sisanya Coffee, sama dengan situs.
            {manageProducts ? <span className="adm-board-tap"> Ketuk baris untuk mengubah item.</span> : null}
          </>
        }
      />

      <ConfirmDialog
        open={Boolean(removing)}
        title="Keluarkan dari menu keliling?"
        description={removing ? `${removing.sku} ${removing.title}` : undefined}
        onClose={() => setRemoving(null)}
        footer={
          <>
            <button type="button" className="adm-btn" data-autofocus onClick={() => setRemoving(null)}>
              Batal
            </button>
            <button
              type="button"
              className="adm-btn"
              data-variant="danger"
              disabled={setChannel.isPending}
              onClick={() => removing && removeFromMenu(removing)}
            >
              {setChannel.isPending ? "Menyimpan..." : "Keluarkan"}
            </button>
          </>
        }
      >
        <p className="adm-dialog-text">
          Produknya tidak dihapus. Item ini berhenti tampil di menu armada dan tetap ada di Menu utama, jadi bisa
          diimpor lagi kapan saja.
        </p>
      </ConfirmDialog>
    </>
  );
}
