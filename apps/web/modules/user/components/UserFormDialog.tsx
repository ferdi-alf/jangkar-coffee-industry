"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/shared/components/Field";
import { FormDialog } from "@/shared/components/FormDialog";
import { PasswordField } from "@/shared/components/PasswordField";
import { useDiscardConfirm } from "@/shared/components/SaveBar";
import { ApiError } from "@/shared/lib/api-client";
import { errorSentence, fieldErrors } from "@/shared/lib/form-errors";

import { USER_ERROR, type AdminUser, type Role } from "../contracts/user";
import { useCreateUser, useUpdateUser } from "../hooks/useUsers";
import { userActions } from "../lib/user-actions";

type Values = { email: string; name: string; role: Role; password: string; isActive: boolean };

/** Kalimat R-084 dan bentrok surel; kode lain dari kamus umum (K6). */
export const USER_CODES: Record<string, string> = {
  FORBIDDEN:
    "Akun ini dilindungi. Akun sendiri dan owner aktif terakhir tidak bisa diturunkan, dinonaktifkan, atau dihapus.",
  CONFLICT: "Alamat surel itu sudah dipakai akun panel lain.",
};

/**
 * Form akun (U16) di `FormDialog`: nama, surel hanya saat membuat, peran, kata sandi awal atau setel ulang, status.
 *
 * Akun dibuat langsung aktif dengan kata sandi awal dari owner (undangan surel butuh SMTP yang belum terpasang).
 * Medan yang dilarang R-084 untuk akun ini mati dengan alasannya tertulis di bawah medan.
 */
export function UserFormDialog({
  open,
  user,
  me,
  activeOwners,
  onClose,
  onDelete,
}: {
  open: boolean;
  user: AdminUser | null;
  me: { id: string };
  activeOwners: number;
  onClose: () => void;
  onDelete?: (user: AdminUser) => void;
}) {
  const create = useCreateUser();
  const update = useUpdateUser();
  const pending = create.isPending || update.isPending;
  const actions = user ? userActions(user, me, activeOwners) : null;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<Values>({ mode: "onBlur" });

  useEffect(() => {
    if (!open) return;
    reset(
      user
        ? { email: user.email, name: user.name, role: user.role, password: "", isActive: user.isActive }
        : { email: "", name: "", role: "staff", password: "", isActive: true },
    );
  }, [open, user, reset]);

  const discard = useDiscardConfirm(isDirty);
  const close = () => discard.guard(onClose);

  function onError(error: unknown): void {
    const fields = fieldErrors(error, USER_ERROR);
    if (fields.length > 0) {
      for (const f of fields) {
        if (["email", "name", "role", "password"].includes(f.field)) {
          setError(f.field as keyof Values, { message: f.message }, { shouldFocus: true });
        }
      }
      toast.error("Ada isian yang belum benar.");
      return;
    }
    if (error instanceof ApiError && error.code === "CONFLICT") {
      setError("email", { message: USER_CODES.CONFLICT! }, { shouldFocus: true });
    }
    toast.error(errorSentence(error, "Akun belum tersimpan. Coba lagi.", USER_CODES));
  }

  const submit = handleSubmit((values) => {
    const done = () => {
      toast.success(user ? `Akun ${values.name.trim()} diperbarui.` : `Akun ${values.name.trim()} dibuat.`);
      onClose();
    };
    if (user) {
      update.mutate(
        {
          id: user.id,
          payload: {
            name: values.name.trim(),
            ...(actions?.changeRole.allowed ? { role: values.role } : {}),
            ...(actions?.deactivate.allowed ? { isActive: values.isActive } : {}),
            ...(values.password.trim() ? { password: values.password } : {}),
          },
        },
        { onSuccess: done, onError },
      );
      return;
    }
    create.mutate(
      { email: values.email.trim(), name: values.name.trim(), role: values.role, password: values.password },
      { onSuccess: done, onError },
    );
  });

  return (
    <>
      <FormDialog
        open={open}
        title={user ? `Ubah ${user.name}` : "Tambah akun"}
        description={
          user
            ? "Surel tidak bisa diubah. Kosongkan kata sandi bila tidak ingin menyetel ulang."
            : "Akun langsung aktif dengan kata sandi awal dari Anda."
        }
        onClose={close}
        footer={
          <>
            {user && onDelete ? (
              <button
                type="button"
                className="adm-btn adm-foot-start"
                data-variant="ghost"
                data-tone="danger"
                disabled={pending || !actions?.delete.allowed}
                title={actions?.delete.reason ?? undefined}
                onClick={() => onDelete(user)}
              >
                Hapus akun
              </button>
            ) : null}
            <button type="button" className="adm-btn" onClick={close} disabled={pending}>
              Batal
            </button>
            <button type="button" className="adm-btn" data-variant="primary" onClick={submit} disabled={pending}>
              {pending ? "Menyimpan..." : "Simpan"}
            </button>
          </>
        }
      >
        <form onSubmit={submit} noValidate>
          <TextField
            id="u-name"
            label="Nama"
            data-autofocus
            error={errors.name?.message}
            {...register("name", { required: "Nama wajib diisi." })}
          />
          {user ? (
            <TextField id="u-email" label="Surel" value={user.email} readOnly disabled hint="Tidak bisa diubah." />
          ) : (
            <TextField
              id="u-email"
              label="Surel"
              type="email"
              autoComplete="off"
              hint="Dipakai untuk masuk ke panel."
              error={errors.email?.message}
              {...register("email", { required: "Surel wajib diisi." })}
            />
          )}
          <div className="adm-field">
            <label htmlFor="u-role">Peran</label>
            <select
              id="u-role"
              className="adm-select"
              disabled={Boolean(actions && !actions.changeRole.allowed)}
              {...register("role")}
            >
              <option value="staff">Staff</option>
              <option value="owner">Owner</option>
            </select>
            <p className="adm-hint">
              {actions && !actions.changeRole.allowed
                ? `Peran tidak bisa diubah. ${actions.changeRole.reason}.`
                : "Staff hanya boleh menandai habis, menyusun menu keliling, dan membaca pesan."}
            </p>
          </div>

          {actions && !actions.resetPassword.allowed ? (
            <p className="adm-hint">{actions.resetPassword.reason}</p>
          ) : (
            <PasswordField
              id="u-password"
              label={user ? "Setel ulang kata sandi" : "Kata sandi awal"}
              autoComplete="new-password"
              hint={
                user
                  ? "Kosongkan bila tidak ingin menggantinya. Minimal 12 karakter."
                  : "Minimal 12 karakter. Sampaikan lewat jalur yang aman dan minta pemiliknya menggantinya di Profil."
              }
              error={errors.password?.message}
              {...register("password", {
                ...(user ? {} : { required: "Kata sandi awal wajib diisi." }),
                minLength: { value: 12, message: "Kata sandi minimal 12 karakter." },
              })}
            />
          )}

          {user ? (
            <div className="adm-field">
              <label className="adm-check" htmlFor="u-active">
                <input
                  id="u-active"
                  type="checkbox"
                  disabled={Boolean(actions && !actions.deactivate.allowed)}
                  {...register("isActive")}
                />
                <span>Akun aktif dan boleh masuk</span>
              </label>
              {actions && !actions.deactivate.allowed ? (
                <p className="adm-hint">Tidak bisa dinonaktifkan. {actions.deactivate.reason}.</p>
              ) : null}
            </div>
          ) : null}
        </form>
      </FormDialog>
      {discard.dialog}
    </>
  );
}
