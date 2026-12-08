"use client";

import { useMemo, useState } from "react";

import { useSession } from "@/modules/admin/hooks/useSession";
import { ListBoard, RowAction, RowActions, RowTitle, type ListColumn } from "@/shared/components/ListBoard";

import type { ProductListItem } from "../contracts/product";
import { useDeleteProduct, useProductList } from "../hooks/useProducts";
import { storeStatus } from "../lib/list-boards";
import { matchesSearch, priceText } from "../lib/menu-board";
import { DeleteMenuItem } from "./MenuBoard";

type RoasteryFilter = "all" | "nostore";

/**
 * Produk roastery (F-18, U12): barang kemasan yang dijual di toko daring.
 *
 * Daftar bergambar 48 px, karena barang kemasan dikenali dari kemasannya. Status toko mengikuti situs: hanya tautan
 * `https:` yang menyalakan tombol toko (R-082); tanpa itu baris menulis "Tombol toko di situs tidak aktif". Harga
 * kosong ditulis "Belum ada harga", tidak pernah "Rp 0". Tambah, Ubah, Hapus hanya owner.
 */
export function RoasteryBoard({ onEdit }: { onEdit: (id: string) => void }) {
  const { can } = useSession();
  const manage = can("roastery-products.manage");
  const [filter, setFilter] = useState<RoasteryFilter>("all");
  const [query, setQuery] = useState("");
  const [removing, setRemoving] = useState<ProductListItem | null>(null);
  const remove = useDeleteProduct();

  const list = useProductList({ page: 1, perPage: 100, ecommerce: true });
  const items = useMemo(() => list.data?.data ?? [], [list.data]);
  const noStore = items.filter((i) => storeStatus(i.marketplaceLinks).inactive).length;
  const shown = useMemo(
    () =>
      items.filter(
        (i) => (filter === "nostore" ? storeStatus(i.marketplaceLinks).inactive : true) && matchesSearch(i, query),
      ),
    [items, filter, query],
  );

  const columns: ListColumn<ProductListItem>[] = [
    {
      key: "item",
      header: "Produk",
      cell: (item) => (
        <span className="adm-person">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- host storage beda antar lingkungan; panel tanpa anggaran LCP
            <img className="adm-thumb" src={item.image} alt="" width={48} height={48} loading="lazy" />
          ) : (
            <span className="adm-thumb" aria-hidden="true" />
          )}
          <span>
            <RowTitle
              title={item.title}
              badges={
                item.status !== "published" ? (
                  <span className="adm-badge" data-tone="warn">
                    {item.status === "draft" ? "Draf" : "Arsip"}
                  </span>
                ) : null
              }
              meta={
<code>{item.sku}</code>
              }
            />
          </span>
        </span>
      ),
    },
    {
      key: "store",
      header: "Toko daring",
      width: "220px",
      mobile: "control",
      cell: (item) => {
        const status = storeStatus(item.marketplaceLinks);
        return status.inactive ? (
          <span className="adm-badge" data-tone="warn">
            Tombol toko di situs tidak aktif
          </span>
        ) : (
          <span className="adm-list-muted">{status.active.map((s) => s.label).join(", ")}</span>
        );
      },
    },
    {
      key: "price",
      header: "Harga",
      width: "140px",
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
      <ListBoard<ProductListItem, RoasteryFilter>
        caption="Produk roastery"
        width="narrow"
        grouped={false}
        columns={columns}
        groups={[{ id: "all", name: "Produk", items: shown }]}
        rowKey={(item) => item.id}
        onRowClick={manage ? (item) => onEdit(item.id) : undefined}
        search={{ value: query, onChange: setQuery, placeholder: "Cari nama atau SKU", label: "Cari produk roastery" }}
        filters={{
          label: "Saring produk roastery",
          value: filter,
          onChange: setFilter,
          options: [
            { key: "all", label: "Semua", count: items.length },
            { key: "nostore", label: "Tanpa toko", count: noStore, attention: true },
          ],
        }}
        loading={list.isLoading}
        error={Boolean(list.error)}
        onRetry={() => void list.refetch()}
        errorBody="Produk roastery belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        empty={{
          illustration: "cart",
          title: "Belum ada produk roastery",
          body: "Kopi kemasan yang ditambahkan di sini tampil di halaman Produk situs.",
        }}
        onClearFilters={() => {
          setFilter("all");
          setQuery("");
        }}
        footer={
          <>
            {list.isLoading ? "Memuat..." : `${items.length} produk kemasan.`} Tombol toko di situs hanya menyala untuk
            tautan yang diawali https://.
            {manage ? <span className="adm-board-tap"> Ketuk baris untuk mengubah produk.</span> : null}
          </>
        }
      />
      <DeleteMenuItem item={removing} onClose={() => setRemoving(null)} remove={remove} />
    </>
  );
}
