import "server-only";

import { OUTLET_MENU, type MenuCategory } from "@/modules/home/constants/menu-data";
import {
  groupOutletMenu,
  type MenuApiCategory,
  type MenuApiProduct,
} from "@/modules/menu/lib/menu";

/**
 * Menu outlet, dibaca dari basis data.
 *
 * SEBELUM INI IA KONSTANTA. Seksi menu lama (kini dihapus) mengimpor `OUTLET_MENU` langsung dari
 * berkas kode, jadi menyunting harga di halaman /menu pada panel tidak pernah
 * berpengaruh apa pun terhadap situs. Itu kegagalan yang sama yang sudah dua
 * kali diperbaiki di proyek ini: panel yang mengelola data yang tidak dilihat
 * siapa pun, pertama armada Keliling lalu Outlet.
 *
 * BEDA PENTING DENGAN keliling-menu.ts. Menu keliling mengelompokkan dengan
 * aturan tampilan dua ember yang ditulis di kode, karena poster armadanya
 * memang membagi begitu dan satu kolom kategori tidak bisa melayani dua menu
 * yang mengelompokkan berbeda. Menu outlet TIDAK boleh begitu: ia memakai
 * kategori sungguhan beserta urutannya, sehingga mengganti nama kategori di
 * /category langsung mengubah judul kartu di situs.
 *
 * Karena itu ia mengambil DUA hal sekaligus: produk dan kategori. Nama kategori
 * hidup di `category_translation` dan tidak ikut di respons produk, yang hanya
 * membawa `categorySlug`.
 */

const API = process.env.API_ORIGIN ?? "http://localhost:4000";

/* Format harga ("8000" jadi "8k") dan pengelompokan kini ada di
   `modules/menu/lib/menu.ts`, dipakai bersama menu keliling supaya satu item
   di kedua menu terbaca dengan bentuk harga yang sama. */

export async function getOutletMenu(locale: string): Promise<MenuCategory[]> {
  try {
    const [productRes, categoryRes] = await Promise.all([
      fetch(
        `${API}/products?channel=outlet&status=published&perPage=100&sort=sort_order&order=asc&locale=${locale}`,
        { next: { revalidate: 300 } },
      ),
      /* TANPA `status=published` di query, dan itu disengaja: berbeda dengan
         /products, endpoint /categories TIDAK mengenal saring status, jadi
         mengirimnya hanya akan terbaca seperti pagar yang sebenarnya tidak
         ada. Penyaringannya dikerjakan di bawah, terhadap medan `status` yang
         memang ikut di responsnya. */
      fetch(`${API}/categories?perPage=100&sort=sort_order&order=asc&locale=${locale}`, {
        next: { revalidate: 300 },
      }),
    ]);
    if (!productRes.ok) throw new Error(`produk HTTP ${productRes.status}`);
    if (!categoryRes.ok) throw new Error(`kategori HTTP ${categoryRes.status}`);

    const products = (await productRes.json()) as { success: boolean; data: MenuApiProduct[] };
    const categories = (await categoryRes.json()) as { success: boolean; data: MenuApiCategory[] };
    if (!products.success || products.data.length === 0) throw new Error("produk kosong");
    if (!categories.success || categories.data.length === 0) throw new Error("kategori kosong");

    /* Ember dibuat dari KATEGORI, dan urutannya urutan kategori (lihat
       `groupOutletMenu`). Membuatnya dari produk akan membuat urutan kartu
       mengikuti produk pertama yang kebetulan muncul, bukan urutan yang disusun
       pemilik di /category. Kategori kosong dibuang di sana juga, jadi kategori
       yang dibuat tapi belum diisi tidak meninggalkan kartu kosong. */
    const { groups, orphans } = groupOutletMenu(products.data, categories.data);

    /* Produk tanpa kategori TIDAK bisa ditempatkan di kartu mana pun, karena
       kartu itu sendiri adalah kategorinya. Membuat kartu "Lainnya" berarti
       mengarang judul yang tidak pernah ditulis siapa pun, jadi ia dilewati.
       Tapi dilewati DIAM-DIAM adalah cara paling pasti membuat pemilik bingung
       kenapa item barunya tidak muncul, maka SKU-nya disebut di log build, dan
       halaman /menu di panel menandainya dengan lencana "Tanpa kategori". */
    if (orphans.length > 0) {
      console.warn(
        `[menu] ${orphans.length} produk tidak punya kategori dan TIDAK tampil di menu situs: ${orphans.join(", ")}`,
      );
    }

    return groups;
  } catch (error) {
    console.warn(
      "[menu] gagal membaca menu outlet dari API, memakai konstanta cadangan:",
      error instanceof Error ? error.message : error,
    );
    return OUTLET_MENU;
  }
}
