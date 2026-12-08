import {
  Boxes,
  Coffee,
  Contact,
  FileText,
  History,
  LayoutDashboard,
  MailOpen,
  MapPin,
  Search,
  ShoppingBag,
  Truck,
  UserCog,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Permission } from "@/modules/admin/hooks/useSession";

/**
 * Navigasi panel, satu sumber kebenaran, dari "Peta navigasi per role" di
 * `docs/02-system-design.md`.
 *
 * RUTE TIDAK PERNAH BERPREFIKS /admin. Setiap href di sini juga harus punya pasangannya di
 * `shared/constants/routes.ts`, karena daftar itu yang dipakai middleware untuk tahu bahwa
 * segmen ini bukan kode bahasa.
 *
 * Item DISARING MENURUT PERMISSION dari `GET /auth/me`, bukan menurut nama peran. Staff
 * kebetulan mendapat delapan item karena matriksnya memberi delapan permission `view`, dan
 * menambah peran atau permission nanti tidak menyentuh berkas ini. Pagarnya tetap di server.
 *
 * Sisi Bisnis (pengalih "Kelola situs" dan "Bisnis", Q-038) BELUM ADA di sini karena halamannya
 * belum dibangun: halaman yang belum ada ditinggalkan dari menu, bukan ditautkan ke 404. Pengalih
 * ikut lahir bersama halaman Bisnis pertama.
 */
export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Permission yang membuat item ini tampil. */
  permission: Permission;
}

export interface AdminNavGroup {
  /** Kunci stabil untuk menyimpan keadaan buka-tutup di localStorage. */
  key: string;
  label: string;
  items: AdminNavItem[];
  /**
   * Grup yang bisa dibuka-tutup. HANYA SATU yang begini, sesuai permintaan pemilik proyek:
   * "buat 1 sidebar dropdown yang menampung navigation menu". Grup lain tetap judul biasa.
   */
  collapsible?: boolean;
}

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    key: "ringkasan",
    label: "Ringkasan",
    items: [
      { href: "/dashboard", label: "Ringkasan situs", icon: LayoutDashboard, permission: "site-dashboard.view" },
    ],
  },
  {
    key: "navigasi-menu",
    label: "Navigasi menu",
    collapsible: true,
    items: [
      { href: "/category", label: "Kategori", icon: Boxes, permission: "categories.view" },
      { href: "/menu", label: "Menu utama", icon: Coffee, permission: "menu-products.view" },
      { href: "/keliling", label: "Menu keliling", icon: Truck, permission: "keliling-menu.manage" },
    ],
  },
  {
    /* Produk roastery SENGAJA di luar grup menu. Barang kemasan yang dijual di marketplace bukan
       menu yang dipesan di gerai: ia punya gambar, tautan marketplace, dan tidak punya kanal. */
    key: "katalog",
    label: "Katalog",
    items: [
      { href: "/ecommerce", label: "Produk roastery", icon: ShoppingBag, permission: "roastery-products.view" },
    ],
  },
  {
    key: "isi-situs",
    label: "Isi situs",
    items: [
      { href: "/content", label: "Isi situs", icon: FileText, permission: "site-content.manage" },
      { href: "/timeline", label: "Timeline", icon: History, permission: "timeline.manage" },
      { href: "/seo", label: "SEO", icon: Search, permission: "seo.manage" },
      { href: "/kontak", label: "Kontak dan sosial", icon: Contact, permission: "site-contact.manage" },
      { href: "/outlet", label: "Outlet", icon: MapPin, permission: "outlets.view" },
    ],
  },
  {
    key: "akun",
    label: "Akun",
    items: [
      { href: "/profil", label: "Profil", icon: UserCog, permission: "profile.update" },
      { href: "/pengguna", label: "Pengguna", icon: Users, permission: "users.manage" },
      { href: "/pesan", label: "Pesan", icon: MailOpen, permission: "contact-messages.view" },
    ],
  },
];

/**
 * Menu yang boleh dilihat pemegang permission ini. Grup tanpa item tersisa ikut dibuang, supaya
 * tidak ada judul grup yang menggantung tanpa isi.
 */
export function navFor(permissions: readonly Permission[], nav: AdminNavGroup[] = ADMIN_NAV): AdminNavGroup[] {
  return nav
    .map((group) => ({ ...group, items: group.items.filter((item) => permissions.includes(item.permission)) }))
    .filter((group) => group.items.length > 0);
}

export const ADMIN_PAGE_TITLE: Record<string, { title: string; sub: string }> = {
  "/dashboard": { title: "Ringkasan situs", sub: "Yang perlu ditindak hari ini, lalu kunjungan dan kesiapan isi." },
  "/category": { title: "Kategori", sub: "Pengelompokan menu dan produk." },
  "/menu": { title: "Menu utama", sub: "Daftar yang dipesan di gerai, per kategori seperti di situs." },
  "/keliling": { title: "Menu keliling", sub: "Item yang dibawa armada. Bisa diimpor dari menu utama." },
  "/ecommerce": { title: "Produk roastery", sub: "Kopi kemasan dan tautan marketplace-nya." },
  "/outlet": { title: "Outlet", sub: "Gerai tetap beserta alamat dan koordinatnya." },
  "/content": { title: "Isi situs", sub: "Teks yang tampil di halaman publik, dua bahasa." },
  "/timeline": { title: "Timeline", sub: "Tonggak perjalanan, urut menurut tahun." },
  "/seo": { title: "SEO", sub: "Judul, deskripsi, kata kunci, dan gambar berbagi." },
  "/kontak": { title: "Kontak dan sosial", sub: "Nomor, surel, dan tautan sosial yang tampil di situs." },
  "/profil": { title: "Profil", sub: "Akun Anda sendiri." },
  "/pengguna": { title: "Pengguna", sub: "Akun panel, peran, dan siapa yang boleh masuk." },
  "/pesan": { title: "Pesan", sub: "Kiriman dari form kontak situs." },
};
