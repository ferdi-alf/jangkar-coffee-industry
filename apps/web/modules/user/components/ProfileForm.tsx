"use client";

import { useEffect } from "react";
import {
  useForm,
  useFormState,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/shared/components/Field";
import { PasswordField } from "@/shared/components/PasswordField";
import { SaveBar, useUnsavedGuard } from "@/shared/components/SaveBar";
import { ErrorState } from "@/shared/components/States";
import { ApiError } from "@/shared/lib/api-client";
import { errorSentence, fieldErrors } from "@/shared/lib/form-errors";

import { ROLE_LABEL, USER_ERROR } from "../contracts/user";
import { useProfile, useSaveProfile } from "../hooks/useUsers";

/**
 * Profil: akun Anda sendiri.
 *
 * SUREL DAN PERAN SENGAJA HANYA DIBACA, tidak bisa disunting di sini.
 *
 * Surel tidak bisa diubah karena ia hidup di DUA tempat, `auth.users` milik
 * Supabase dan `admin_user` milik kita. Mengubahnya berarti dua penulisan yang
 * bisa gagal di tengah, dan kalau gagal, orangnya tidak bisa masuk lagi memakai
 * alamat mana pun. Untuk kebutuhan yang jarang ini, membuat akun baru lalu
 * menonaktifkan yang lama jauh lebih aman.
 *
 * Peran tidak bisa diubah karena mengizinkannya berarti setiap staff bisa
 * mengangkat dirinya sendiri jadi owner, dan seluruh pagar peran di API jadi
 * tidak berarti. Perannya diubah owner lain di halaman Pengguna.
 *
 * GANTI KATA SANDI WAJIB MENYERTAKAN YANG LAMA. Sesi panel hidup di cookie,
 * jadi layar yang ditinggal terbuka di gerai adalah skenario nyata. Tanpa
 * pemeriksaan itu siapa pun yang lewat bisa mengunci pemiliknya keluar dari
 * akunnya sendiri dalam sepuluh detik. Server yang memverifikasi, dan ia juga
 * dibatasi lajunya.
 */
type Values = {
  name: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

/**
 * Kata sandi saat ini muncul HANYA bila kata sandi baru diisi (K22): langganan `useWatch` dipisah ke komponen kecil
 * ini supaya form tidak render ulang per ketikan.
 */
function PasswordFields({
  control,
  register,
  errors,
}: {
  control: Control<Values>;
  register: UseFormRegister<Values>;
  errors: FieldErrors<Values>;
}) {
  const newPassword = useWatch({ control, name: "newPassword" });
  const wantsPassword = (newPassword ?? "").trim().length > 0;
  return (
    <>
      <PasswordField
        id="pr-new"
        label="Kata sandi baru"
        autoComplete="new-password"
        hint="Minimal 12 karakter. Kosongkan bila tidak ingin menggantinya."
        error={errors.newPassword?.message}
        {...register("newPassword", {
          minLength: { value: 12, message: "Kata sandi minimal 12 karakter." },
        })}
      />
      {wantsPassword ? (
        <>
          <PasswordField
            id="pr-confirm"
            label="Ulangi kata sandi baru"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          <PasswordField
            id="pr-current"
            label="Kata sandi saat ini"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register("currentPassword", {
              required: "Masukkan kata sandi Anda saat ini.",
            })}
          />
        </>
      ) : null}
    </>
  );
}

function ProfileSaveBar({
  control,
  saving,
  onSave,
  onReset,
}: {
  control: Control<Values>;
  saving: boolean;
  onSave: () => void;
  onReset: () => void;
}) {
  const { isDirty } = useFormState({ control });
  useUnsavedGuard(isDirty);
  return (
    <SaveBar
      dirty={isDirty}
      saving={saving}
      onSave={onSave}
      onReset={onReset}
      label="Simpan profil"
    />
  );
}

/** Profil (U28): kartu nama, kartu kata sandi, bilah simpan. */
export function ProfileForm() {
  const query = useProfile();
  const save = useSaveProfile();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: {
      name: "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onBlur",
  });

  useEffect(() => {
    if (query.data) {
      reset({
        name: query.data.name,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
  }, [query.data, reset]);

  const submit = handleSubmit((values) => {
    const wantsPassword = values.newPassword.trim().length > 0;

    /* Konfirmasi diperiksa DI KLIEN saja, dan memang tidak dikirim ke server.
       Ia bukan aturan keamanan melainkan penangkap salah ketik, dan menahannya
       di sini berarti kesalahan yang paling sering terjadi tidak perlu
       menempuh perjalanan bolak-balik ke server. */
    if (wantsPassword && values.newPassword !== values.confirmPassword) {
      setError("confirmPassword", {
        message: "Konfirmasi tidak sama dengan kata sandi baru.",
      });
      return;
    }

    save.mutate(
      {
        name: values.name.trim(),
        ...(wantsPassword
          ? {
              currentPassword: values.currentPassword,
              newPassword: values.newPassword,
            }
          : {}),
      },
      {
        onSuccess: () => {
          toast.success(
            wantsPassword
              ? "Profil dan kata sandi disimpan."
              : "Profil disimpan.",
          );
          reset({
            name: values.name.trim(),
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          });
        },
        onError: (error) => {
          const found = fieldErrors(error, USER_ERROR);
          for (const f of found) {
            if (f.field === "name" || f.field === "newPassword") {
              setError(f.field, { message: f.message });
            }
          }
          if (found.length > 0) {
            toast.error(
              "Ada isian yang belum benar. Periksa medan yang ditandai.",
            );
            return;
          }
          /* Kata sandi lama yang salah datang sebagai 400; kalimatnya dari panel, bukan pesan server. */
          if (error instanceof ApiError && error.status === 400) {
            setError(
              "currentPassword",
              { message: "Kata sandi saat ini salah." },
              { shouldFocus: true },
            );
            return;
          }
          toast.error(
            errorSentence(error, "Profil belum tersimpan. Coba lagi.", {
              RATE_LIMITED: "Terlalu banyak percobaan. Tunggu satu menit.",
            }),
          );
        },
      },
    );
  });

  const blank = (name: string) => ({
    name,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  if (query.error) {
    return (
      <ErrorState
        body="Profil belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        onRetry={() => void query.refetch()}
      />
    );
  }

  return (
    <form className="adm-page-form" onSubmit={submit} noValidate>
      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Akun Anda</h2>
            <p>
              Surel dan peran hanya bisa diubah owner lain di halaman Pengguna.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          {query.isLoading ? (
            <div className="adm-skel" style={{ height: 160 }} />
          ) : (
            <>
              <div className="adm-row-2">
                <TextField
                  id="pr-email"
                  label="Surel"
                  value={query.data?.email ?? ""}
                  readOnly
                  disabled
                  hint="Tidak bisa diubah dari sini."
                />
                <TextField
                  id="pr-role"
                  label="Peran"
                  value={query.data ? ROLE_LABEL[query.data.role] : ""}
                  readOnly
                  disabled
                  hint="Diatur owner lain."
                />
              </div>
              <TextField
                id="pr-name"
                label="Nama"
                hint="Tampil di kaki sidebar dan di catatan audit."
                error={errors.name?.message}
                {...register("name", { required: "Nama wajib diisi." })}
              />
            </>
          )}
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Ganti kata sandi</h2>
            <p>Kosongkan bila tidak ingin menggantinya.</p>
          </div>
        </div>
        <div className="adm-card-body">
          <PasswordFields
            control={control}
            register={register}
            errors={errors}
          />
        </div>
      </div>

      <ProfileSaveBar
        control={control}
        saving={save.isPending}
        onSave={() => void submit()}
        onReset={() => reset(blank(query.data?.name ?? ""))}
      />
    </form>
  );
}
