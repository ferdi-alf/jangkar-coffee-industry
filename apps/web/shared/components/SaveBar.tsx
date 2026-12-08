"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import { ConfirmDialog } from "@/shared/components/ConfirmDialog";

import "./save-bar.css";

/**
 * Bilah simpan lengket untuk form halaman (docs/design/panel.md 4.2): Isi situs, SEO, Kontak, Outlet, Profil.
 *
 * Satu bilah di bawah badan, bukan kaki di dalam kartu. Tombol Simpan adalah aksi utama layar
 * (`data-check="primary-action"`) dan aktif hanya bila ada perubahan. `notice` duduk di atas tombol, untuk
 * peringatan yang harus terbaca tepat sebelum menyimpan (izin indeks SEO mati).
 */
export function SaveBar({
  dirty,
  saving,
  onSave,
  onReset,
  label = "Simpan perubahan",
  status,
  notice,
  disabled,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onReset?: () => void;
  label?: string;
  /** Kalimat di kiri bilah; bawaan menurut `dirty`. */
  status?: ReactNode;
  notice?: ReactNode;
  /** Mis. unggah gambar masih berjalan. */
  disabled?: boolean;
}) {
  return (
    <div className="adm-savebar" data-dirty={dirty}>
      {notice ? <div className="adm-savebar-notice">{notice}</div> : null}
      <div className="adm-savebar-row">
        <p className="adm-savebar-status" aria-live="polite">
          {status ?? (dirty ? "Ada perubahan yang belum disimpan." : "Semua perubahan tersimpan.")}
        </p>
        {onReset && dirty ? (
          <button type="button" className="adm-btn" data-variant="ghost" disabled={saving} onClick={onReset}>
            Batalkan
          </button>
        ) : null}
        <button
          type="button"
          className="adm-btn"
          data-variant="primary"
          data-check="primary-action"
          disabled={!dirty || saving || disabled}
          onClick={onSave}
        >
          {saving ? "Menyimpan..." : label}
        </button>
      </div>
    </div>
  );
}

/**
 * Penanda halaman yang punya perubahan belum disimpan (K17). Satu store modul, dibaca `AdminShell` lewat
 * `useSyncExternalStore` supaya tautan sidebar bisa bertanya dulu sebelum pindah halaman. App Router tidak punya
 * pencegat navigasi resmi, jadi penjaganya di tautan itu sendiri.
 */
const unsaved = {
  owners: new Set<symbol>(),
  listeners: new Set<() => void>(),
  subscribe(listener: () => void): () => void {
    unsaved.listeners.add(listener);
    return () => unsaved.listeners.delete(listener);
  },
  get: (): boolean => unsaved.owners.size > 0,
  set(owner: symbol, dirty: boolean): void {
    const had = unsaved.owners.has(owner);
    if (dirty === had) return;
    if (dirty) unsaved.owners.add(owner);
    else unsaved.owners.delete(owner);
    for (const listener of unsaved.listeners) listener();
  },
};

export function useHasUnsaved(): boolean {
  return useSyncExternalStore(unsaved.subscribe, unsaved.get, () => false);
}

/**
 * Dipasang form halaman: selama `dirty`, menutup tab memicu peringatan bawaan peramban (`beforeunload`) dan
 * tautan sidebar meminta konfirmasi.
 */
export function useUnsavedGuard(dirty: boolean): void {
  const [owner] = useState(() => Symbol("form"));
  useEffect(() => {
    unsaved.set(owner, dirty);
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      unsaved.set(owner, false);
    };
  }, [dirty, owner]);
}

/**
 * "Buang perubahan?" untuk menutup overlay atau pindah seksi dengan isian yang belum disimpan (K17).
 * `guard(action)` menjalankan aksinya langsung bila bersih, selain itu menunda sampai pengguna memilih Buang.
 * Fokus awal di Batal.
 */
export function useDiscardConfirm(dirty: boolean): {
  guard: (action: () => void) => void;
  dialog: ReactNode;
} {
  const [pending, setPending] = useState<(() => void) | null>(null);
  const guard = useCallback(
    (action: () => void) => {
      if (dirty) setPending(() => action);
      else action();
    },
    [dirty],
  );
  const dialog = (
    <DiscardDialog
      open={pending !== null}
      onCancel={() => setPending(null)}
      onDiscard={() => {
        const action = pending;
        setPending(null);
        action?.();
      }}
    />
  );
  return { guard, dialog };
}

export function DiscardDialog({
  open,
  onCancel,
  onDiscard,
}: {
  open: boolean;
  onCancel: () => void;
  onDiscard: () => void;
}) {
  return (
    <ConfirmDialog
      open={open}
      title="Buang perubahan?"
      description="Isian yang belum disimpan akan hilang."
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="adm-btn" data-autofocus onClick={onCancel}>
            Batal
          </button>
          <button type="button" className="adm-btn" data-variant="danger" onClick={onDiscard}>
            Buang perubahan
          </button>
        </>
      }
    />
  );
}
