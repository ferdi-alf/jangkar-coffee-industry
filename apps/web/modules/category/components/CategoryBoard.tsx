"use client";

import { useMemo, useState } from "react";

import { useSession } from "@/modules/admin/hooks/useSession";
import { useProductList } from "@/modules/product/hooks/useProducts";
import { categoryCounts, uncategorizedCount } from "@/modules/product/lib/list-boards";
import { ListBoard, RowAction, RowActions, RowTitle, type ListColumn } from "@/shared/components/ListBoard";

import { useCategoryList, type CategoryItem } from "../hooks/useCategories";

const STATUS = { published: "Tayang", draft: "Draf", archived: "Arsip" } as const;

export interface CategoryRow extends CategoryItem {
  count: number;
}

/**
 * Kategori (F-14, U13): urut `sortOrder`, karena urutan adalah data yang dikelola dan sama dengan urutan kartu menu
 * situs. Jumlah item menjawab "kategori ini dipakai?" sebelum hapus; dihitung dari daftar menu dan roastery yang
 * memang sudah dimuat (tanpa N+1).
 */
export function useCategoryRows() {
  const categories = useCategoryList({ page: 1, perPage: 100 });
  const menu = useProductList({ page: 1, perPage: 100, ecommerce: false });
  const roastery = useProductList({ page: 1, perPage: 100, ecommerce: true });
  const products = useMemo(
    () => [...(menu.data?.data ?? []), ...(roastery.data?.data ?? [])],
    [menu.data, roastery.data],
  );
  const rows = useMemo<CategoryRow[]>(() => {
    const counts = categoryCounts(products);
    return [...(categories.data?.data ?? [])]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "id"))
      .map((c) => ({ ...c, count: counts[c.id] ?? 0 }));
  }, [categories.data, products]);
  return {
    rows,
    uncategorized: uncategorizedCount(products),
    loading: categories.isLoading || menu.isLoading || roastery.isLoading,
    error: Boolean(categories.error || menu.error || roastery.error),
    retry: () => {
      void categories.refetch();
      void menu.refetch();
      void roastery.refetch();
    },
  };
}

export function CategoryBoard({
  onEdit,
  onDelete,
}: {
  onEdit: (id: string) => void;
  onDelete: (row: CategoryRow) => void;
}) {
  const { can } = useSession();
  const manage = can("categories.manage");
  const [query, setQuery] = useState("");
  const data = useCategoryRows();
  const q = query.trim().toLowerCase();
  const shown = q ? data.rows.filter((r) => r.name.toLowerCase().includes(q)) : data.rows;

  const columns: ListColumn<CategoryRow>[] = [
    {
      key: "order",
      header: "Urutan",
      width: "84px",
      numeric: true,
      mobile: "hidden",
      cell: (r) => r.sortOrder,
    },
    {
      key: "name",
      header: "Kategori",
      cell: (r) => (
        <RowTitle
          title={r.name}
          badges={
            r.status !== "published" ? (
              <span className="adm-badge" data-tone="warn">
                {STATUS[r.status]}
              </span>
            ) : null
          }
          meta={
            <>
              <span className="adm-list-inline">Urutan {r.sortOrder}</span>
              {r.description ? <span>{r.description}</span> : null}
            </>
          }
        />
      ),
    },
    {
      key: "count",
      header: "Item",
      width: "140px",
      numeric: true,
      mobile: "side",
      cell: (r) =>
        r.count === 0 ? <span className="adm-list-empty">Belum ada item</span> : `${r.count} item`,
    },
  ];
  if (manage) {
    columns.push({
      key: "actions",
      header: <span className="adm-sr">Aksi</span>,
      width: "100px",
      mobile: "hidden",
      cell: (r) => (
        <RowActions>
          <RowAction kind="edit" label={`Ubah ${r.name}`} onClick={() => onEdit(r.id)} />
          <RowAction kind="delete" label={`Hapus ${r.name}`} onClick={() => onDelete(r)} />
        </RowActions>
      ),
    });
  }

  return (
    <ListBoard<CategoryRow>
      caption="Kategori menurut urutan"
      width="narrow"
      grouped={false}
      columns={columns}
      groups={[{ id: "all", name: "Kategori", items: shown }]}
      rowKey={(r) => r.id}
      onRowClick={manage ? (r) => onEdit(r.id) : undefined}
      search={{ value: query, onChange: setQuery, placeholder: "Cari kategori", label: "Cari kategori" }}
      loading={data.loading}
      error={data.error}
      onRetry={data.retry}
      errorBody="Kategori belum bisa dimuat. Periksa koneksi, lalu coba lagi."
      empty={{
          illustration: "clipboard",
        title: "Belum ada kategori",
        body: "Kategori menjadi kartu di menu situs. Item tanpa kategori tidak tampil.",
      }}
      onClearFilters={() => setQuery("")}
      footer={
        <>
          {data.loading ? "Memuat..." : `${data.rows.length} kategori.`}{" "}
          {data.uncategorized > 0
            ? `${data.uncategorized} item belum berkategori dan tidak tampil di situs.`
            : "Semua item punya kategori."}
          {manage ? <span className="adm-board-tap"> Ketuk baris untuk mengubah kategori.</span> : null}
        </>
      }
    />
  );
}
