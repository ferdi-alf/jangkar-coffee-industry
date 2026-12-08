"use client";

import { useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { useSession } from "@/modules/admin/hooks/useSession";
import { CategoryBoard, useCategoryRows, type CategoryRow } from "@/modules/category/components/CategoryBoard";
import { CategoryFormDrawer } from "@/modules/category/components/CategoryFormDrawer";
import { useDeleteCategory } from "@/modules/category/hooks/useCategories";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { AddButton } from "@/shared/components/ListBoard";
import { errorSentence } from "@/shared/lib/form-errors";

/**
 * Kategori (F-14): kelompok menu dan urutannya. Tambah, ubah, hapus hanya owner; staff melihat.
 *
 * Menghapus kategori TIDAK menghapus produknya: produk menjadi tanpa kategori dan tidak tampil di menu situs sampai
 * diberi kategori lagi (R-079). Dialog hapus menyebut berapa item yang terdampak.
 */
export default function CategoryPage() {
  const { can } = useSession();
  const manage = can("categories.manage");
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<CategoryRow | null>(null);
  const remove = useDeleteCategory();
  const { rows } = useCategoryRows();
  const nextSortOrder = rows.reduce((max, r) => Math.max(max, r.sortOrder), 0) + 1;

  return (
    <AdminShell
      permission="categories.view"
      actions={manage ? <AddButton label="Tambah kategori" onClick={() => setCreating(true)} /> : null}
    >
      <CategoryBoard onEdit={setEditing} onDelete={setRemoving} />

      {manage ? (
        <>
          <CategoryFormDrawer
            open={creating || Boolean(editing)}
            categoryId={editing}
            nextSortOrder={nextSortOrder}
            onClose={() => {
              setCreating(false);
              setEditing(null);
            }}
          />
          <ConfirmDialog
            open={Boolean(removing)}
            title="Hapus kategori ini?"
            description={removing?.name}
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
                  disabled={remove.isPending}
                  onClick={() =>
                    removing &&
                    remove.mutate(removing.id, {
                      onSuccess: () => {
                        toast.success(`Kategori ${removing.name} dihapus.`);
                        setRemoving(null);
                      },
                      onError: (error) =>
                        toast.error(errorSentence(error, `Kategori ${removing.name} belum terhapus. Coba lagi.`)),
                    })
                  }
                >
                  {remove.isPending ? "Menghapus..." : "Hapus kategori"}
                </button>
              </>
            }
          >
            <p className="adm-dialog-text">
              {removing && removing.count > 0
                ? `${removing.count} item di kategori ini akan menjadi tanpa kategori dan tidak tampil di situs sampai diberi kategori lagi. Itemnya sendiri tidak terhapus.`
                : "Kategori ini belum punya item. Tidak ada item yang terdampak."}
            </p>
          </ConfirmDialog>
        </>
      ) : null}
    </AdminShell>
  );
}
