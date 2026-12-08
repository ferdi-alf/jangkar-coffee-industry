"use client";

import { useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import {
  TimelineBoard,
  yearLabel,
} from "@/modules/timeline/components/TimelineBoard";
import { TimelineFormDialog } from "@/modules/timeline/components/TimelineFormDialog";
import type { TimelineEntry } from "@/modules/timeline/contracts/timeline";
import {
  useDeleteTimeline,
  useTimelineList,
} from "@/modules/timeline/hooks/useTimeline";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { AddButton } from "@/shared/components/ListBoard";
import { errorSentence } from "@/shared/lib/form-errors";

/** Timeline (F-23): tonggak perjalanan di halaman Tentang. Hanya owner (`timeline.manage`). */
export default function TimelinePage() {
  const list = useTimelineList();
  const remove = useDeleteTimeline();
  const [dialog, setDialog] = useState<{ entry: TimelineEntry | null } | null>(
    null,
  );
  const [removing, setRemoving] = useState<TimelineEntry | null>(null);

  return (
    <AdminShell
      permission="timeline.manage"
      actions={
        <AddButton
          label="Tambah tonggak"
          onClick={() => setDialog({ entry: null })}
        />
      }
    >
      <TimelineBoard
        onEdit={(entry) => setDialog({ entry })}
        onDelete={setRemoving}
        onAdd={() => setDialog({ entry: null })}
      />

      {dialog ? (
        <TimelineFormDialog
          key={dialog.entry?.id ?? "new"}
          entry={dialog.entry}
          nextSort={list.data?.length ?? 0}
          onClose={() => setDialog(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(removing)}
        title="Hapus tonggak ini?"
        description={
          removing
            ? `${yearLabel(removing)}, ${removing.translations?.id.title ?? removing.title}`
            : undefined
        }
        onClose={() => setRemoving(null)}
        footer={
          <>
            <button
              type="button"
              className="adm-btn"
              data-autofocus
              onClick={() => setRemoving(null)}
            >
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
                    toast.success(`Tonggak ${yearLabel(removing)} dihapus.`);
                    setRemoving(null);
                  },
                  onError: (error) =>
                    toast.error(
                      errorSentence(
                        error,
                        "Tonggak belum terhapus. Coba lagi.",
                      ),
                    ),
                })
              }
            >
              {remove.isPending ? "Menghapus..." : "Hapus tonggak"}
            </button>
          </>
        }
      >
        <p className="adm-dialog-text">
          Tonggak ini langsung hilang dari halaman Tentang.
        </p>
      </ConfirmDialog>
    </AdminShell>
  );
}
