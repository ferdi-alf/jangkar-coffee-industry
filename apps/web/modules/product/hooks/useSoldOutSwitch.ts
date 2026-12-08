"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { errorSentence } from "@/shared/lib/form-errors";

import type { ProductListItem } from "../contracts/product";
import { useToggleSoldOut } from "./useProducts";

/**
 * Sakelar habis optimistis (K25, R-078), dipakai Menu utama dan Menu keliling.
 *
 * Baris berubah seketika lewat penimpa lokal; sesudah daftar dimuat ulang (onSuccess hook menunggu invalidasi)
 * nilai server yang berlaku. Ditolak: penimpa dibuang sehingga sakelar kembali, dan toast menyebut nama item.
 */
export function useSoldOutSwitch() {
  const { mutateAsync } = useToggleSoldOut();
  const [override, setOverride] = useState<Record<string, boolean>>({});

  const toggle = useCallback(
    (item: Pick<ProductListItem, "id" | "title">, isSoldOut: boolean) => {
      setOverride((o) => ({ ...o, [item.id]: isSoldOut }));
      /* mutateAsync, bukan mutate dengan callback per panggilan: TanStack hanya menjalankan callback panggilan
         TERAKHIR, jadi dua sakelar yang ditekan beruntun akan meninggalkan penimpa basi di baris pertama. */
      mutateAsync({ id: item.id, isSoldOut })
        .then(() => toast.success(isSoldOut ? `${item.title} ditandai habis.` : `${item.title} tersedia lagi.`))
        .catch((error: unknown) =>
          toast.error(`Tanda habis ${item.title} belum tersimpan. ${errorSentence(error, "Coba lagi.")}`),
        )
        .finally(() =>
          setOverride((o) => {
            const next = { ...o };
            delete next[item.id];
            return next;
          }),
        );
    },
    [mutateAsync],
  );

  return useMemo(
    () => ({
      toggle,
      apply: <T extends Pick<ProductListItem, "id" | "isSoldOut">>(items: T[]): T[] =>
        items.map((i) => (i.id in override ? { ...i, isSoldOut: override[i.id]! } : i)),
    }),
    [toggle, override],
  );
}
