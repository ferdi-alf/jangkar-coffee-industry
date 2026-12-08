"use client";

import { useEffect } from "react";
import {
  useForm,
  useFormState,
  useWatch,
  type Control,
  type UseFormSetValue,
} from "react-hook-form";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/shared/components/Field";
import { LocaleTabs } from "@/shared/components/LocaleTabs";
import {
  useMediaCleanup,
  type MediaCleanup,
} from "@/modules/media/hooks/useMediaCleanup";
import { MediaUploadField } from "@/shared/components/MediaUploadField";
import { SaveBar, useUnsavedGuard } from "@/shared/components/SaveBar";
import { ErrorState } from "@/shared/components/States";
import {
  countByLocale,
  errorSentence,
  fieldErrors,
} from "@/shared/lib/form-errors";

import { SETTINGS_ERROR, type SeoSettings } from "../contracts/settings";
import { useSaveSeo, useSeoSettings } from "../hooks/useSettings";

/**
 * SEO: bagaimana situs memperkenalkan dirinya ke mesin telusur dan ke aplikasi
 * chat yang menempelkan pratinjau tautan.
 *
 * Sebelum halaman ini ada, judul dan deskripsi hidup di `dict.meta`, dan gambar
 * berbagi hanya berupa satu berkas statis `app/opengraph-image.jpg` yang sama
 * untuk kedua bahasa. Artinya menyunting judul halaman berarti deploy ulang.
 *
 * TIGA MEDAN GAMBAR, dan ketiganya berbeda peran:
 *   og image  gambar besar saat tautan dibagikan di WhatsApp atau X
 *   logo      dipakai data terstruktur organisasi
 *   favicon   ikon tab peramban
 *
 * `robotsIndex` PUNYA PERINGATAN DI LAYAR, bukan sekadar sakelar. Mematikannya
 * memerintahkan mesin telusur melupakan seluruh situs, dan akibatnya baru
 * terasa berminggu-minggu kemudian saat trafik pencarian sudah hilang.
 */
type Values = {
  siteUrl: string;
  organizationName: string;
  twitterHandle: string;
  themeColor: string;
  robotsIndex: boolean;
  /* Ketiga URL gambar sebagai MEDAN FORM, bukan tiga useState terpisah.
     Menyimpannya di luar form berarti menyinkronkannya lewat effect, dan
     setState di dalam effect memicu render bertingkat yang ditolak lint proyek
     ini. Sebagai medan form, satu `reset()` mengisi semuanya sekaligus. String
     kosong berarti belum ada gambar. */
  ogImageUrl: string;
  logoUrl: string;
  faviconUrl: string;
  titleId: string;
  titleEn: string;
  descId: string;
  descEn: string;
  keywordsId: string;
  keywordsEn: string;
  ogTitleId: string;
  ogTitleEn: string;
  ogDescId: string;
  ogDescEn: string;
};

function toValues(seo: SeoSettings): Values {
  return {
    siteUrl: seo.siteUrl ?? "",
    organizationName: seo.organizationName ?? "",
    twitterHandle: seo.twitterHandle ?? "",
    themeColor: seo.themeColor,
    robotsIndex: seo.robotsIndex,
    ogImageUrl: seo.ogImageUrl ?? "",
    logoUrl: seo.logoUrl ?? "",
    faviconUrl: seo.faviconUrl ?? "",
    titleId: seo.translations.id.title,
    titleEn: seo.translations.en.title,
    descId: seo.translations.id.description,
    descEn: seo.translations.en.description,
    keywordsId: seo.translations.id.keywords,
    keywordsEn: seo.translations.en.keywords,
    ogTitleId: seo.translations.id.ogTitle ?? "",
    ogTitleEn: seo.translations.en.ogTitle ?? "",
    ogDescId: seo.translations.id.ogDescription ?? "",
    ogDescEn: seo.translations.en.ogDescription ?? "",
  };
}

const FIELD_MAP: Record<string, keyof Values> = {
  siteUrl: "siteUrl",
  organizationName: "organizationName",
  twitterHandle: "twitterHandle",
  themeColor: "themeColor",
  "translations.id.title": "titleId",
  "translations.en.title": "titleEn",
  "translations.id.description": "descId",
  "translations.en.description": "descEn",
  "translations.id.keywords": "keywordsId",
  "translations.en.keywords": "keywordsEn",
  "translations.id.ogTitle": "ogTitleId",
  "translations.en.ogTitle": "ogTitleEn",
  "translations.id.ogDescription": "ogDescId",
  "translations.en.ogDescription": "ogDescEn",
  ogImageUrl: "ogImageUrl",
  logoUrl: "logoUrl",
  faviconUrl: "faviconUrl",
};

type ImageName = "ogImageUrl" | "logoUrl" | "faviconUrl";

/** Satu medan gambar dengan langganan `useWatch` sendiri, supaya form besar tidak render ulang per ketikan. */
function SeoImageField({
  control,
  setValue,
  name,
  label,
  hint,
  defaultAlt,
  cleanup,
}: {
  control: Control<Values>;
  setValue: UseFormSetValue<Values>;
  name: ImageName;
  label: string;
  hint: string;
  defaultAlt: string;
  cleanup: MediaCleanup;
}) {
  const url = useWatch({ control, name });
  return (
    <MediaUploadField
      label={label}
      hint={hint}
      value={url || null}
      onChange={(next) => {
        cleanup.track(url, next);
        setValue(name, next ?? "", { shouldDirty: true });
      }}
      defaultAlt={defaultAlt}
    />
  );
}

/** Peringatan izin indeks di samping sakelarnya (teks, bukan warna saja). */
function RobotsWarning({ control }: { control: Control<Values> }) {
  const indexing = useWatch({ control, name: "robotsIndex" });
  if (indexing !== false) return null;
  return (
    <p className="adm-error" role="status">
      Situs akan diminta HILANG dari hasil pencarian. Nyalakan lagi kecuali Anda
      memang sedang menyembunyikannya dengan sengaja.
    </p>
  );
}

/** Bilah simpan dengan langganan keadaan form sendiri; peringatan indeks diulang tepat di atas tombol (U22). */
function SeoSaveBar({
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
  const indexing = useWatch({ control, name: "robotsIndex" });
  useUnsavedGuard(isDirty);
  return (
    <SaveBar
      dirty={isDirty}
      saving={saving}
      onSave={onSave}
      onReset={onReset}
      label="Simpan setelan SEO"
      notice={
        indexing === false
          ? "Pengindeksan mati: menyimpan sekarang meminta mesin telusur menghapus situs dari hasil pencarian."
          : undefined
      }
    />
  );
}

/**
 * Setelan SEO (U22): tiga kartu (judul dan deskripsi dua bahasa, gambar, identitas dan pengindeksan) dan satu
 * bilah simpan lengket. Galat 422 ditaruh di medannya; tab bahasa yang memuat galat dibuka dan diberi jumlah.
 */
export function SeoForm() {
  const query = useSeoSettings();
  const save = useSaveSeo();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    setValue,
    formState: { errors },
  } = useForm<Values>({ mode: "onBlur" });

  const cleanup = useMediaCleanup();
  const errorCounts = countByLocale(
    Object.keys(errors).map((field) => ({ field })),
  );

  /* Dipasang sekali saat data tiba. `query.data` sebagai dependensi, bukan
     `query.isSuccess`, supaya refetch yang membawa nilai baru ikut menyegarkan
     form alih-alih menampilkan angka lama tanpa alasan yang terlihat. */
  useEffect(() => {
    if (!query.data) return;
    reset(toValues(query.data));
  }, [query.data, reset]);

  const submit = handleSubmit((values) => {
    save.mutate(
      {
        siteUrl: values.siteUrl.trim() || null,
        organizationName: values.organizationName.trim() || null,
        twitterHandle: values.twitterHandle.trim() || null,
        themeColor: values.themeColor,
        robotsIndex: values.robotsIndex,
        ogImageUrl: values.ogImageUrl.trim() || null,
        logoUrl: values.logoUrl.trim() || null,
        faviconUrl: values.faviconUrl.trim() || null,
        translations: {
          id: {
            title: values.titleId.trim(),
            description: values.descId.trim(),
            keywords: values.keywordsId.trim(),
            ogTitle: values.ogTitleId.trim() || null,
            ogDescription: values.ogDescId.trim() || null,
          },
          en: {
            title: values.titleEn.trim(),
            description: values.descEn.trim(),
            keywords: values.keywordsEn.trim(),
            ogTitle: values.ogTitleEn.trim() || null,
            ogDescription: values.ogDescEn.trim() || null,
          },
        },
      },
      {
        onSuccess: (saved) => {
          void cleanup.commit([
            saved.ogImageUrl,
            saved.logoUrl,
            saved.faviconUrl,
          ]);
          reset(toValues(saved));
          toast.success("Setelan SEO disimpan.");
        },
        onError: (error) => {
          const found = fieldErrors(error, SETTINGS_ERROR);
          if (found.length > 0) {
            for (const f of found) {
              const field = FIELD_MAP[f.field];
              if (field) setError(field, { message: f.message });
            }
            toast.error(
              "Ada isian yang belum benar. Periksa medan yang ditandai.",
            );
            return;
          }
          toast.error(
            errorSentence(error, "Setelan SEO belum tersimpan. Coba lagi."),
          );
        },
      },
    );
  });

  if (query.error) {
    return (
      <ErrorState
        body="Setelan SEO belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        onRetry={() => void query.refetch()}
      />
    );
  }
  if (query.isLoading) {
    return (
      <div className="adm-page-form" aria-busy="true">
        <div className="adm-skel" style={{ height: 320 }} />
      </div>
    );
  }

  return (
    <form className="adm-page-form" onSubmit={submit} noValidate>
      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Judul dan deskripsi</h2>
            <p>Tampil di hasil pencarian dan di pratinjau tautan.</p>
          </div>
        </div>
        <div className="adm-card-body">
          <LocaleTabs
            errorCounts={errorCounts}
            id={
              <>
                <TextField
                  id="s-title-id"
                  label="Judul halaman (Indonesia)"
                  hint="Sekitar 60 karakter agar tidak terpotong di Google."
                  error={errors.titleId?.message}
                  {...register("titleId", { required: "Judul wajib diisi." })}
                />
                <TextAreaField
                  id="s-desc-id"
                  label="Deskripsi (Indonesia)"
                  rows={3}
                  hint="Sekitar 155 karakter."
                  error={errors.descId?.message}
                  {...register("descId", {
                    required: "Deskripsi wajib diisi.",
                  })}
                />
                <TextField
                  id="s-kw-id"
                  label="Kata kunci (Indonesia)"
                  hint="Dipisah koma."
                  {...register("keywordsId")}
                />
                <TextField
                  id="s-ogtitle-id"
                  label="Judul berbagi (Indonesia)"
                  hint="Opsional. Kosong berarti memakai judul halaman."
                  {...register("ogTitleId")}
                />
                <TextAreaField
                  id="s-ogdesc-id"
                  label="Deskripsi berbagi (Indonesia)"
                  rows={2}
                  hint="Opsional."
                  {...register("ogDescId")}
                />
              </>
            }
            en={
              <>
                <TextField
                  id="s-title-en"
                  label="Judul halaman (English)"
                  error={errors.titleEn?.message}
                  {...register("titleEn", {
                    required: "Judul bahasa Inggris wajib diisi.",
                  })}
                />
                <TextAreaField
                  id="s-desc-en"
                  label="Deskripsi (English)"
                  rows={3}
                  error={errors.descEn?.message}
                  {...register("descEn", {
                    required: "Deskripsi bahasa Inggris wajib diisi.",
                  })}
                />
                <TextField
                  id="s-kw-en"
                  label="Kata kunci (English)"
                  hint="Dipisah koma."
                  {...register("keywordsEn")}
                />
                <TextField
                  id="s-ogtitle-en"
                  label="Judul berbagi (English)"
                  {...register("ogTitleEn")}
                />
                <TextAreaField
                  id="s-ogdesc-en"
                  label="Deskripsi berbagi (English)"
                  rows={2}
                  {...register("ogDescEn")}
                />
              </>
            }
          />
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Gambar</h2>
            <p>Berlaku untuk kedua bahasa.</p>
          </div>
        </div>
        <div className="adm-card-body">
          <SeoImageField
            control={control}
            cleanup={cleanup}
            setValue={setValue}
            name="ogImageUrl"
            label="Gambar berbagi (og:image)"
            hint="Tampil saat tautan dibagikan. Ukuran ideal 1200 x 630 piksel."
            defaultAlt="Jangkar Coffee Industry"
          />
          <SeoImageField
            control={control}
            cleanup={cleanup}
            setValue={setValue}
            name="logoUrl"
            label="Logo"
            hint="Dipakai data terstruktur organisasi."
            defaultAlt="Logo Jangkar Coffee Industry"
          />
          <SeoImageField
            control={control}
            cleanup={cleanup}
            setValue={setValue}
            name="faviconUrl"
            label="Favicon"
            hint="Ikon tab peramban. Persegi, minimal 180 x 180 piksel."
            defaultAlt="Ikon Jangkar Coffee Industry"
          />
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Identitas dan pengindeksan</h2>
            <p>Tidak bergantung bahasa.</p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-row-2">
            <TextField
              id="s-site-url"
              label="Alamat situs"
              type="url"
              placeholder="https://www.kopijangkar.com"
              hint="Dipakai sebagai canonical dan dasar seluruh tautan absolut."
              error={errors.siteUrl?.message}
              {...register("siteUrl")}
            />
            <TextField
              id="s-org"
              label="Nama organisasi"
              placeholder="Jangkar Coffee Industry"
              error={errors.organizationName?.message}
              {...register("organizationName")}
            />
          </div>
          <div className="adm-row-2">
            <TextField
              id="s-twitter"
              label="Handle X"
              placeholder="jangkarcoffee"
              hint="Tanpa tanda @."
              error={errors.twitterHandle?.message}
              {...register("twitterHandle")}
            />
            <TextField
              id="s-theme"
              label="Warna tema"
              placeholder="#FBFAF8"
              hint="Warna bilah peramban di ponsel. Bentuk #RRGGBB."
              error={errors.themeColor?.message}
              {...register("themeColor")}
            />
          </div>

          <label
            htmlFor="s-robots"
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              minHeight: 44,
            }}
          >
            <input id="s-robots" type="checkbox" {...register("robotsIndex")} />
            <span style={{ fontSize: "0.86rem" }}>
              Izinkan mesin telusur mengindeks situs
            </span>
          </label>
          <RobotsWarning control={control} />
        </div>
      </div>

      <SeoSaveBar
        control={control}
        saving={save.isPending}
        onSave={() => void submit()}
        onReset={() => {
          void cleanup.discard();
          if (query.data) reset(toValues(query.data));
        }}
      />
    </form>
  );
}
