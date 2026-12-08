"use client";

import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { qk } from "@/shared/constants/query-keys";
import { api, listQuery } from "@/shared/lib/api-client";

export type ContactStatus = "new" | "read" | "replied" | "spam";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
}

export function useMessageList(params: {
  page: number;
  perPage: number;
  q?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: qk.contact.list(params as unknown as Record<string, unknown>),
    queryFn: () =>
      api.list<ContactMessage>(`/contact/messages${listQuery(params)}`),
    placeholderData: (previous) => previous,
  });
}

export const STATUSES: ContactStatus[] = ["new", "read", "replied", "spam"];

/**
 * Jumlah pesan per status untuk saringan bersegmen (K14): empat kueri `perPage=1` yang membaca `meta.total`, tanpa
 * endpoint baru. Pesan sedikit, dan TanStack menyimpannya di cache yang sama dengan daftar.
 */
export function useMessageCounts(): {
  counts: Record<ContactStatus | "all", number>;
  loading: boolean;
} {
  const results = useQueries({
    queries: [undefined, ...STATUSES].map((status) => ({
      queryKey: qk.contact.list({
        page: 1,
        perPage: 1,
        status,
      } as unknown as Record<string, unknown>),
      queryFn: () =>
        api.list<ContactMessage>(
          `/contact/messages${listQuery({ page: 1, perPage: 1, status })}`,
        ),
    })),
  });
  const total = (i: number) => results[i]?.data?.meta.total ?? 0;
  return {
    counts: {
      all: total(0),
      new: total(1),
      read: total(2),
      replied: total(3),
      spam: total(4),
    },
    loading: results.some((r) => r.isLoading),
  };
}

function useInvalidate() {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: qk.contact.all });
    /* Angka "pesan baru" di dashboard ikut berubah setiap status ditandai, jadi
       ringkasannya dibatalkan sekalian. Tanpa ini pengguna menandai lima pesan
       lalu kembali ke dashboard dan masih melihat angka lama. */
    void client.invalidateQueries({ queryKey: qk.stats });
  };
}

export function useSetMessageStatus() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContactStatus }) =>
      api.patch<{ id: string }>(`/contact/messages/${id}`, { status }),
    onSuccess: invalidate,
  });
}

export function useDeleteMessage() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) =>
      api.remove<{ id: string }>(`/contact/messages/${id}`),
    onSuccess: invalidate,
  });
}
