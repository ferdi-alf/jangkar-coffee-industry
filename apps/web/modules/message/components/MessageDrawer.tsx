"use client";

import { Mail } from "lucide-react";
import { toast } from "sonner";

import { useSession } from "@/modules/admin/hooks/useSession";
import { shortDateTime } from "@/modules/admin/dashboard/overview";
import { SegmentedFilter } from "@/shared/components/ListBoard";
import { DetailDrawer } from "@/shared/components/DetailDrawer";
import { errorSentence } from "@/shared/lib/form-errors";

import {
  STATUSES,
  useSetMessageStatus,
  type ContactMessage,
  type ContactStatus,
} from "../hooks/useMessages";
import { STATUS_LABEL } from "./MessageBoard";

/**
 * Laci pesan (U18): `DetailDrawer` bawah 85 % (aturan proyek). Isinya dari baris daftar, tanpa kueri kedua.
 * "Balas lewat email" adalah aksi utama laci; status bersegmen; Hapus hanya owner.
 */
export function MessageDrawer({
  message,
  onClose,
  onChange,
  onDelete,
}: {
  message: ContactMessage | null;
  onClose: () => void;
  onChange: (message: ContactMessage) => void;
  onDelete: (message: ContactMessage) => void;
}) {
  const { can } = useSession();
  const setStatus = useSetMessageStatus();

  return (
    <DetailDrawer
      open={Boolean(message)}
      title={message ? `Pesan dari ${message.name}` : "Pesan"}
      description={
        message ? `Masuk ${shortDateTime(message.createdAt)}` : undefined
      }
      onClose={onClose}
    >
      {message ? (
        <div className="adm-msg-detail">
          <div>
            <p className="adm-shared-label">Pengirim</p>
            <p className="adm-msg-from">
              <strong>{message.name}</strong>
              <span>{message.email}</span>
            </p>
          </div>

          <div>
            <p className="adm-shared-label">Isi pesan</p>
            <p className="adm-msg-body">{message.message}</p>
          </div>

          <div className="adm-msg-actions">
            <a
              className="adm-btn"
              data-variant="primary"
              href={`mailto:${message.email}`}
            >
              <Mail size={16} aria-hidden="true" />
              Balas lewat email
            </a>
            {can("contact-messages.delete") ? (
              <button
                type="button"
                className="adm-btn adm-msg-delete"
                data-variant="ghost"
                data-tone="danger"
                onClick={() => onDelete(message)}
              >
                Hapus pesan
              </button>
            ) : null}
          </div>

          {can("contact-messages.mark-read") ? (
            <div>
              <p className="adm-shared-label">Tandai sebagai</p>
              <SegmentedFilter<ContactStatus>
                label="Status pesan"
                value={message.status}
                options={STATUSES.map((s) => ({
                  key: s,
                  label: STATUS_LABEL[s],
                  count: 0,
                }))}
                hideCounts
                onChange={(status) =>
                  setStatus.mutate(
                    { id: message.id, status },
                    {
                      onSuccess: () => {
                        onChange({ ...message, status });
                        toast.success(
                          `Pesan ${message.name} ditandai ${STATUS_LABEL[status].toLowerCase()}.`,
                        );
                      },
                      onError: (error) =>
                        toast.error(
                          `Status pesan belum berubah. ${errorSentence(error, "Coba lagi.")}`,
                        ),
                    },
                  )
                }
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </DetailDrawer>
  );
}
