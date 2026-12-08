"use client";

import { useQuery } from "@tanstack/react-query";

import type { Overview } from "@/modules/admin/dashboard/overview";
import { qk } from "@/shared/constants/query-keys";
import { api } from "@/shared/lib/api-client";

/**
 * Ringkasan situs (`GET /stats/overview`), SATU kueri bersama untuk dashboard dan pil hitungan sidebar (polish P5).
 * `staleTime` 60 detik: berpindah halaman panel memakai cache, bukan permintaan baru per halaman. Mutasi produk dan
 * pesan membatalkannya, jadi angka habis dan belum dibaca ikut segar sesudah diubah.
 */
export function useOverview(enabled = true) {
  return useQuery({
    queryKey: qk.stats,
    queryFn: () => api.get<Overview>("/stats/overview"),
    staleTime: 60_000,
    enabled,
  });
}
