"use client";

import { useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { useSession } from "@/modules/admin/hooks/useSession";
import { UserBoard } from "@/modules/user/components/UserBoard";
import { USER_CODES, UserFormDialog } from "@/modules/user/components/UserFormDialog";
import type { AdminUser } from "@/modules/user/contracts/user";
import { useDeleteUser, useUserList } from "@/modules/user/hooks/useUsers";
import { countActiveOwners } from "@/modules/user/lib/user-actions";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { AddButton } from "@/shared/components/ListBoard";
import { errorSentence } from "@/shared/lib/form-errors";

/**
 * Pengguna (F-12): akun panel. Hanya owner (`users.manage`).
 *
 * Tiga pagar R-084 ada di SERVER (`user.service.ts`): tidak menurunkan atau menonaktifkan akun sendiri, dan owner
 * aktif terakhir tidak bisa dihapus maupun diturunkan. Layar mematikan aksi yang pasti ditolak dan menulis
 * alasannya; itu kenyamanan, bukan pengamanan.
 */
export default function PenggunaPage() {
  const { user: me } = useSession();
  const list = useUserList();
  const remove = useDeleteUser();
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<AdminUser | null>(null);
  const owners = countActiveOwners(list.data ?? []);

  return (
    <AdminShell permission="users.manage" actions={<AddButton label="Tambah akun" onClick={() => setCreating(true)} />}>
      <UserBoard onEdit={setEditing} onDelete={setRemoving} />

      <UserFormDialog
        open={creating || Boolean(editing)}
        user={editing}
        me={{ id: me?.id ?? "" }}
        activeOwners={owners}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onDelete={setRemoving}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        title="Hapus akun ini?"
        description={removing ? `${removing.name}, ${removing.email}` : undefined}
        onClose={() => setRemoving(null)}
        footer={
          <>
            <button type="button" className="adm-btn" data-autofocus onClick={() => setRemoving(null)}>
              Batal
            </button>
            <button
              type="button"
              className="adm-btn"
              data-variant="danger"
              disabled={remove.isPending}
              onClick={() => {
                if (!removing) return;
                remove.mutate(removing.id, {
                  onSuccess: () => {
                    toast.success(`Akun ${removing.name} dihapus.`);
                    setRemoving(null);
                    setEditing(null);
                  },
                  onError: (error) =>
                    toast.error(errorSentence(error, `Akun ${removing.name} belum terhapus. Coba lagi.`, USER_CODES)),
                });
              }}
            >
              {remove.isPending ? "Menghapus..." : "Hapus akun"}
            </button>
          </>
        }
      >
        <p className="adm-dialog-text">
          Orang ini tidak bisa masuk lagi. Jejak perubahan yang pernah ia buat tetap tersimpan. Untuk mencabut akses
          sementara, nonaktifkan akunnya alih-alih menghapus.
        </p>
      </ConfirmDialog>
    </AdminShell>
  );
}
