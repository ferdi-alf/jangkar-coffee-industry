"use client";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { DashboardAction, DashboardHome } from "@/modules/admin/dashboard/DashboardHome";

/**
 * Beranda panel: Ringkasan situs (F-13), komposisi "Meja pagi" di docs/design/panel.md bagian 3.
 *
 * SETIAP ANGKA DI HALAMAN INI BERASAL DARI DATA YANG BENAR-BENAR ADA. Tidak ada grafik pendapatan dan tidak
 * ada konversi: Jangkar tidak menjual lewat situs ini, jadi grafik penjualan hanya akan jadi angka karangan.
 * Kunjungan dicatat `proxy.ts` per muat halaman; dua batasnya tertulis di kartunya (R-086), dan pencatat
 * yang mati (`trackingConfigured`) tampil di daftar perhatian, supaya tidak tertukar dengan situs yang sepi.
 */
export default function DashboardPage() {
  return (
    <AdminShell page="dashboard" actions={<DashboardAction />}>
      <DashboardHome />
    </AdminShell>
  );
}
