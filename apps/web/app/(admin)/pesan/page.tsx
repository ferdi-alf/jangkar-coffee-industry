"use client";

import { useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { useSession } from "@/modules/admin/hooks/useSession";
import { MessageBoard } from "@/modules/message/components/MessageBoard";
import { MessageDrawer } from "@/modules/message/components/MessageDrawer";
import { useDeleteMessage, useSetMessageStatus, type ContactMessage } from "@/modules/message/hooks/useMessages";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { errorSentence } from "@/shared/lib/form-errors";

/**
 * Pesan (F-24): kiriman form kontak situs. Owner dan staff membaca dan menandai status; hapus hanya owner.
 * Membuka pesan baru menandainya dibaca (`contact-messages.mark-read`).
 */
export default function PesanPage() {
  const { can } = useSession();
  const [open, setOpen] = useState<ContactMessage | null>(null);
  const [removing, setRemoving] = useState<ContactMessage | null>(null);
  const setStatus = useSetMessageStatus();
  const remove = useDeleteMessage();

  function openMessage(message: ContactMessage): void {
    if (message.status === "new" && can("contact-messages.mark-read")) {
      setOpen({ ...message, status: "read" });
      setStatus.mutate({ id: message.id, status: "read" }, { onError: () => setOpen(message) });
      return;
    }
    setOpen(message);
  }

  return (
    <AdminShell permission="contact-messages.view">
      <MessageBoard onOpen={openMessage} />

      <MessageDrawer message={open} onClose={() => setOpen(null)} onChange={setOpen} onDelete={setRemoving} />

      <ConfirmDialog
        open={Boolean(removing)}
        title="Hapus pesan ini?"
        description={removing ? `Dari ${removing.name}, ${removing.email}` : undefined}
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
              onClick={() =>
                removing &&
                remove.mutate(removing.id, {
                  onSuccess: () => {
                    toast.success(`Pesan dari ${removing.name} dihapus.`);
                    setRemoving(null);
                    setOpen(null);
                  },
                  onError: (error) => toast.error(errorSentence(error, "Pesan belum terhapus. Coba lagi.")),
                })
              }
            >
              {remove.isPending ? "Menghapus..." : "Hapus pesan"}
            </button>
          </>
        }
      >
        <p className="adm-dialog-text">Pesan yang dihapus tidak bisa dikembalikan.</p>
      </ConfirmDialog>
    </AdminShell>
  );
}
