"use client";

import { useEffect, useState } from "react";

import { useDeleteMedia } from "./useMedia";

/** Hanya berkas di storage Supabase milik kita; jalur statis `public/` tidak punya baris media (K21). */
export function isStorageUrl(url: string | null | undefined): url is string {
  return Boolean(url && url.includes("/storage/v1/object/public/"));
}

export interface MediaCleanup {
  /** Dipanggil setiap medan gambar berganti: `previous` nilai sebelumnya, `next` nilai baru (null = dikosongkan). */
  track: (
    previous: string | null | undefined,
    next: string | null | undefined,
  ) => void;
  /** Sesudah simpan BERHASIL: hapus berkas lama yang diganti dan unggahan sesi yang tidak dipakai akhirnya. */
  commit: (kept: (string | null | undefined)[]) => Promise<void>;
  /** Tutup tanpa simpan: hapus unggahan sesi ini saja; berkas lama tetap, situs tetap menampilkannya. */
  discard: () => Promise<void>;
}

/**
 * Inti pembersih, murni dan teruji (`useMediaCleanup.test.ts`). `remove` yang gagal DITELAN: berkas yatim jauh
 * lebih ringan akibatnya daripada form yang menolak tertutup karena pembersihan gagal.
 *
 * Sebelum ini `MediaUploadField` menghapus berkas lama SEKETIKA tombol Hapus ditekan: menutup form tanpa menyimpan
 * meninggalkan situs menunjuk berkas yang sudah tidak ada.
 */
export function createMediaCleanup(
  remove: (url: string) => Promise<unknown>,
): MediaCleanup {
  const originals = new Set<string>();
  const uploads = new Set<string>();

  async function drop(urls: string[]): Promise<void> {
    await Promise.all(urls.map((url) => remove(url).catch(() => undefined)));
  }

  return {
    track(previous, next) {
      if (isStorageUrl(previous) && !uploads.has(previous))
        originals.add(previous);
      if (isStorageUrl(next)) uploads.add(next);
    },
    async commit(kept) {
      const keep = new Set(kept.filter(isStorageUrl));
      const doomed = [...originals, ...uploads].filter((url) => !keep.has(url));
      originals.clear();
      uploads.clear();
      await drop(doomed);
    },
    async discard() {
      const doomed = [...uploads];
      originals.clear();
      uploads.clear();
      await drop(doomed);
    },
  };
}

/**
 * Pembersih media satu form (T22). Pasang satu per form; panggil `track` dari `onChange` medan gambar, `commit`
 * di `onSuccess` simpan, `discard` saat menutup atau membatalkan. Melepas komponen tanpa simpan sama dengan discard.
 */
export function useMediaCleanup(): MediaCleanup {
  const { mutateAsync } = useDeleteMedia();
  const [cleanup] = useState(() =>
    createMediaCleanup((url) => mutateAsync({ url })),
  );
  useEffect(() => () => void cleanup.discard(), [cleanup]);
  return cleanup;
}
