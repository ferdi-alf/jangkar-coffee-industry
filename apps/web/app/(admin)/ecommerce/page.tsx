"use client";

import { useState } from "react";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { useSession } from "@/modules/admin/hooks/useSession";
import { DeleteMenuItem } from "@/modules/product/components/MenuBoard";
import { ProductFormDrawer } from "@/modules/product/components/ProductFormDrawer";
import { RoasteryBoard } from "@/modules/product/components/RoasteryBoard";
import type { ProductDetail } from "@/modules/product/contracts/product";
import { useDeleteProduct, useProductDetail } from "@/modules/product/hooks/useProducts";
import { AddButton } from "@/shared/components/ListBoard";

/**
 * Produk roastery (F-18): barang kemasan yang dijual di Shopee dan Tokopedia.
 *
 * Terpisah dari /menu, dan pemisahannya nyata di basis data lewat `product.is_ecommerce`. Halaman ini membuat
 * produk dengan penanda itu menyala, jadi satu produk tidak bisa nyasar ke daftar yang salah. Form ecommerce
 * membawa unggah gambar dan tautan toko, karena halaman Produk situs merender keduanya.
 */
export default function EcommercePage() {
  const { can } = useSession();
  const manage = can("roastery-products.manage");
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<ProductDetail | null>(null);
  const detail = useProductDetail(editing);
  const remove = useDeleteProduct();
  const product = (detail.data as ProductDetail | undefined) ?? null;

  return (
    <AdminShell
      permission="roastery-products.view"
      actions={manage ? <AddButton label="Tambah produk roastery" onClick={() => setCreating(true)} /> : null}
    >
      <RoasteryBoard onEdit={setEditing} />

      {manage ? (
        <>
          <ProductFormDrawer open={creating} product={null} variant="ecommerce" onClose={() => setCreating(false)} />
          <ProductFormDrawer
            open={Boolean(editing)}
            product={product}
            variant="ecommerce"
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
