"use client";

import { useState } from "react";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { useSession } from "@/modules/admin/hooks/useSession";
import { ImportFromMenuDialog } from "@/modules/product/components/ImportFromMenuDialog";
import { ImportButton, KelilingBoard } from "@/modules/product/components/KelilingBoard";
import { ProductFormDrawer } from "@/modules/product/components/ProductFormDrawer";
import type { ProductDetail } from "@/modules/product/contracts/product";
import { useProductDetail, useProductList } from "@/modules/product/hooks/useProducts";

/**
 * Menu keliling (F-17): apa yang dibawa armada.
 *
 * DUA CARA MENAMBAH: impor dari menu utama (sebagian besar item armada sama dengan gerai, jadi mengetik ulang
 * berarti dua produk untuk satu minuman), atau, khusus owner, buat item baru yang HANYA ada di armada (K10).
 * Item baru dari sini menyala di kanal keliling saja.
 */
export default function KelilingPage() {
  const { can } = useSession();
  const manageProducts = can("menu-products.manage");
  const manageKeliling = can("keliling-menu.manage");
  const [importing, setImporting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const detail = useProductDetail(editing);
  const list = useProductList({ page: 1, perPage: 100, channel: "keliling" });
  const alreadyIn = new Set((list.data?.data ?? []).map((row) => row.id));

  return (
    <AdminShell
      permission="keliling-menu.manage"
      actions={manageKeliling ? <ImportButton onClick={() => setImporting(true)} /> : null}
    >
      <KelilingBoard onEdit={setEditing} onImport={() => setImporting(true)} />

      <ImportFromMenuDialog
        open={importing}
        alreadyIn={alreadyIn}
        onClose={() => setImporting(false)}
        onCreate={
          manageProducts
            ? () => {
                setImporting(false);
                setCreating(true);
              }
            : undefined
        }
      />

      {manageProducts ? (
        <>
          <ProductFormDrawer
            open={creating}
            product={null}
            variant="menu"
            defaultChannels={["keliling"]}
            onClose={() => setCreating(false)}
          />
          <ProductFormDrawer
            open={Boolean(editing)}
            product={(detail.data as ProductDetail | undefined) ?? null}
            variant="menu"
            onClose={() => setEditing(null)}
          />
        </>
      ) : null}
    </AdminShell>
  );
}
