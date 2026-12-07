"use client";

import { useState } from "react";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { useSession } from "@/modules/admin/hooks/useSession";
import { DeleteMenuItem, MenuAddButton, MenuBoard } from "@/modules/product/components/MenuBoard";
import { ProductFormDrawer } from "@/modules/product/components/ProductFormDrawer";
import type { ProductDetail } from "@/modules/product/contracts/product";
import { useDeleteProduct, useProductDetail } from "@/modules/product/hooks/useProducts";

/**
 * Menu utama: daftar yang dipesan di gerai (F-15, F-16), halaman acuan panel (docs/design/panel.md bagian 6).
 *
 * Isinya HANYA produk yang `is_ecommerce` false; barang kemasan ada di /ecommerce. Owner menambah, mengubah,
 * dan menghapus; staff hanya memasang dan melepas tanda habis. Kanal `outlet` dinyalakan saat membuat, jadi
 * item baru langsung tampil di menu situs; menu keliling disusun di /keliling.
 */
export default function MenuPage() {
  const { can } = useSession();
  const manage = can("menu-products.manage");
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<ProductDetail | null>(null);
  const detail = useProductDetail(editing);
  const remove = useDeleteProduct();
  const product = (detail.data as ProductDetail | undefined) ?? null;

  return (
    <AdminShell
      permission="menu-products.view"
      actions={manage ? <MenuAddButton onAdd={() => setCreating(true)} /> : null}
    >
      <MenuBoard onEdit={setEditing} />

      {manage ? (
        <>
          <ProductFormDrawer
            open={creating}
            product={null}
            variant="menu"
            defaultChannels={["outlet"]}
            onClose={() => setCreating(false)}
          />
          <ProductFormDrawer
            open={Boolean(editing)}
            product={product}
            variant="menu"
            onClose={() => setEditing(null)}
            onDelete={() => product && setRemoving(product)}
          />
          <DeleteMenuItem
            item={removing}
            onClose={() => setRemoving(null)}
            remove={remove}
            onDeleted={() => setEditing(null)}
          />
        </>
      ) : null}
    </AdminShell>
  );
}
