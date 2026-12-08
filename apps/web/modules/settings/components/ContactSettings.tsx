"use client";

import { useEffect } from "react";
import { useForm, useFormState, type Control } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/shared/components/Field";
import { SaveBar, useUnsavedGuard } from "@/shared/components/SaveBar";
import { ErrorState } from "@/shared/components/States";
import { errorSentence, fieldErrors } from "@/shared/lib/form-errors";

import {
  SETTINGS_ERROR,
  type ContactSettings as Contact,
} from "../contracts/settings";
import { useContactSettings, useSaveContact } from "../hooks/useSettings";

import { SocialLinks } from "./SocialLinks";

/**
 * Kontak dan sosial (U23): kartu kontak dengan bilah simpannya sendiri, lalu daftar sosial media dan toko daring
 * (U24) yang menyimpan per tautan lewat dialog. Dua cara simpan yang berbeda sengaja dipisah secara visual: bilah
 * simpan hanya milik kartu kontak.
 *
 * Nomor telepon, WhatsApp, dan alamat dulu HARDCODE di konstanta `HQ`; konstanta itu kini hanya cadangan situs
 * saat API mati ketika build.
 */
type ContactValues = {
  phone: string;
  phoneHref: string;
  whatsapp: string;
  email: string;
  address: string;
  mapsQuery: string;
  siteLabel: string;
  siteUrl: string;
};

const FIELDS: (keyof ContactValues)[] = [
  "phone",
  "phoneHref",
  "whatsapp",
  "email",
  "address",
  "mapsQuery",
  "siteLabel",
  "siteUrl",
];

function toValues(contact: Contact): ContactValues {
  return {
    phone: contact.phone ?? "",
    phoneHref: contact.phoneHref ?? "",
    whatsapp: contact.whatsapp ?? "",
    email: contact.email ?? "",
    address: contact.address ?? "",
    mapsQuery: contact.mapsQuery ?? "",
    siteLabel: contact.siteLabel ?? "",
    siteUrl: contact.siteUrl ?? "",
  };
}

function ContactSaveBar({
  control,
  saving,
  onSave,
  onReset,
}: {
  control: Control<ContactValues>;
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
      label="Simpan kontak"
    />
  );
}

export function ContactSettings() {
  const query = useContactSettings();
  const save = useSaveContact();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors },
  } = useForm<ContactValues>({ mode: "onBlur" });

  useEffect(() => {
    if (query.data) reset(toValues(query.data));
  }, [query.data, reset]);

  const submit = handleSubmit((values) => {
    const payload = Object.fromEntries(
      FIELDS.map((k) => [k, values[k].trim() || null]),
    ) as Partial<Contact>;
    save.mutate(payload, {
      onSuccess: () => {
        reset(values);
        toast.success("Kontak disimpan.");
      },
      onError: (error) => {
        const found = fieldErrors(error, SETTINGS_ERROR);
        /* Tanpa tab bahasa yang memindah fokus, medan bergalat pertama difokuskan di sini (K5). */
        found
          .filter((f) => (FIELDS as string[]).includes(f.field))
          .forEach((f, i) =>
            setError(
              f.field as keyof ContactValues,
              { message: f.message },
              { shouldFocus: i === 0 },
            ),
          );
        toast.error(
          found.length > 0
            ? "Ada isian yang belum benar. Periksa medan yang ditandai."
            : errorSentence(error, "Kontak belum tersimpan. Coba lagi."),
        );
      },
    });
  });

  return (
    <div className="adm-page-form">
      {query.error ? (
        <ErrorState
          body="Kontak belum bisa dimuat. Periksa koneksi, lalu coba lagi."
          onRetry={() => void query.refetch()}
        />
      ) : (
        <form onSubmit={submit} noValidate className="adm-page-form">
          <div className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2>Kontak</h2>
                <p>
                  Tampil di footer, kepala halaman Kontak, dan tombol WhatsApp
                  grosir.
                </p>
              </div>
            </div>
            <div className="adm-card-body">
              {query.isLoading ? (
                <div className="adm-skel" style={{ height: 180 }} />
              ) : (
                <>
                  <div className="adm-row-2">
                    <TextField
                      id="c-phone"
                      label="Nomor telepon"
                      placeholder="0899 999 3030"
                      hint="Ditulis seperti yang ingin dibaca pengunjung."
                      {...register("phone")}
                    />
                    <TextField
                      id="c-phone-href"
                      label="Tautan telepon"
                      placeholder="tel:+628999993030"
                      hint="Yang ditekan di ponsel. Bentuk tel:+62..."
                      error={errors.phoneHref?.message}
                      {...register("phoneHref")}
                    />
                  </div>
                  <div className="adm-row-2">
                    <TextField
                      id="c-whatsapp"
                      label="Tautan WhatsApp"
                      type="url"
                      placeholder="https://wa.me/628999993030"
                      error={errors.whatsapp?.message}
                      {...register("whatsapp")}
                    />
                    <TextField
                      id="c-email"
                      label="Surel"
                      type="email"
                      placeholder="halo@kopijangkar.com"
                      hint="Kosongkan bila belum ada. Jangan diisi alamat karangan."
                      error={errors.email?.message}
                      {...register("email")}
                    />
                  </div>
                  <TextField
                    id="c-address"
                    label="Alamat"
                    placeholder="Jln Siaran No 745B, Sako, Palembang"
                    {...register("address")}
                  />
                  <TextField
                    id="c-maps"
                    label="Kata kunci peta"
                    hint="Dipakai tombol navigasi selama koordinat masih perkiraan."
                    {...register("mapsQuery")}
                  />
                  <div className="adm-row-2">
                    <TextField
                      id="c-site-label"
                      label="Label situs"
                      placeholder="kopijangkar.com"
                      {...register("siteLabel")}
                    />
                    <TextField
                      id="c-site-url"
                      label="Alamat situs"
                      type="url"
                      placeholder="https://www.kopijangkar.com"
                      error={errors.siteUrl?.message}
                      {...register("siteUrl")}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
          <ContactSaveBar
            control={control}
            saving={save.isPending}
            onSave={() => void submit()}
            onReset={() => query.data && reset(toValues(query.data))}
          />
        </form>
      )}

      <SocialLinks />
    </div>
  );
}
