"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/shared/components/Field";
import { FormDrawer } from "@/shared/components/FormDrawer";
import { LocaleTabs } from "@/shared/components/LocaleTabs";
import { useDiscardConfirm } from "@/shared/components/SaveBar";
import {
  countByLocale,
  errorSentence,
  fieldErrors,
} from "@/shared/lib/form-errors";

import { useCategoryDetail, useSaveCategory } from "../hooks/useCategories";

/** Kode zod `category.schema.ts`, dalam kalimat. */
export const CATEGORY_ERROR: Record<string, string> = {
  "name.required": "Nama wajib diisi.",
  "name.tooLong": "Nama terlalu panjang, maksimum 120 karakter.",
  "description.tooLong": "Deskripsi terlalu panjang.",
};

type Values = {
  sortOrder: string;
  status: "draft" | "published" | "archived";
  nameId: string;
  nameEn: string;
  descId: string;
  descEn: string;
};

const EMPTY: Values = {
  sortOrder: "0",
  status: "published",
  nameId: "",
  nameEn: "",
  descId: "",
  descEn: "",
};

/** Jalur galat server ke medan form. */
const FIELD: Record<string, keyof Values> = {
  "translations.id.name": "nameId",
  "translations.en.name": "nameEn",
  "translations.id.description": "descId",
  "translations.en.description": "descEn",
  sortOrder: "sortOrder",
  status: "status",
};

/**
 * Form kategori (U14) di `FormDrawer` kanan, dua bahasa, TANPA medan slug (R-081, K12).
 *
 * Server membuat slug dari nama Indonesia saat kategori dibuat, lalu menguncinya. Slug `non-coffee` adalah aturan
 * kelompok menu keliling; slug yang ikut berubah saat nama disunting akan memindah item ke kelompok yang salah
 * tanpa satu pesan galat pun.
 */
export function CategoryFormDrawer({
  open,
  categoryId,
  nextSortOrder,
  onClose,
}: {
  open: boolean;
  /** null: kategori baru. */
  categoryId: string | null;
  nextSortOrder: number;
  onClose: () => void;
}) {
  const detail = useCategoryDetail(open ? categoryId : null);
  const save = useSaveCategory();
  const [counts, setCounts] = useState({ id: 0, en: 0 });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<Values>({ defaultValues: EMPTY });

  /* Diisi SEKALI per pembukaan dan target, bukan setiap data dimuat ulang: refetch daftar atau detail di latar
     dulu menimpa isian yang sedang diketik (terlihat sesudah simpan 503, T21). */
  const seeded = useRef<string | null>(null);
  useEffect(() => {
    if (!open) {
      seeded.current = null;
      return;
    }
    const item = categoryId ? detail.data : null;
    if (categoryId && !item) return;
    const key = categoryId ?? "new";
    if (seeded.current === key) return;
    seeded.current = key;
    reset(
      item
        ? {
            sortOrder: String(item.sortOrder),
            status: item.status,
            nameId: item.translations?.id.name ?? item.name,
            nameEn: item.translations?.en.name ?? "",
            descId: item.translations?.id.description ?? "",
            descEn: item.translations?.en.description ?? "",
          }
        : { ...EMPTY, sortOrder: String(nextSortOrder) },
    );
  }, [open, categoryId, detail.data, reset, nextSortOrder]);

  const discard = useDiscardConfirm(isDirty);
  const close = () =>
    discard.guard(() => {
      setCounts({ id: 0, en: 0 });
      onClose();
    });

  const submit = handleSubmit(
    (values) => {
      setCounts({ id: 0, en: 0 });
      save.mutate(
        {
          id: categoryId,
          payload: {
            sortOrder: Number(values.sortOrder) || 0,
            status: values.status,
            translations: {
              id: {
                name: values.nameId.trim(),
                description: values.descId.trim() || null,
              },
              en: {
                name: values.nameEn.trim(),
                description: values.descEn.trim() || null,
              },
            },
          },
        },
        {
          onSuccess: () => {
            toast.success(
              categoryId
                ? `Kategori ${values.nameId.trim()} diperbarui.`
                : `Kategori ${values.nameId.trim()} ditambahkan.`,
            );
            onClose();
          },
          onError: (error) => {
            const fields = fieldErrors(error, CATEGORY_ERROR);
            for (const f of fields) {
              const name = FIELD[f.field];
              if (name) setError(name, { message: f.message });
            }
            setCounts(countByLocale(fields));
            toast.error(
              errorSentence(error, "Kategori belum tersimpan. Coba lagi."),
            );
          },
        },
      );
    },
    (invalid) => {
      setCounts({
        id: Number(Boolean(invalid.nameId)) + Number(Boolean(invalid.descId)),
        en: Number(Boolean(invalid.nameEn)) + Number(Boolean(invalid.descEn)),
      });
    },
  );

  return (
    <>
      <FormDrawer
        open={open}
        title={categoryId ? "Ubah kategori" : "Tambah kategori"}
        description="Isi kedua bahasa. Alamat kategori dibuat otomatis dari nama Indonesia dan tidak berubah sesudahnya."
        onClose={close}
        footer={
          <>
            <button
              type="button"
              className="adm-btn"
              onClick={close}
              disabled={save.isPending}
            >
              Batal
            </button>
            <button
              type="button"
              className="adm-btn"
              data-variant="primary"
              onClick={submit}
              disabled={
                save.isPending || (Boolean(categoryId) && detail.isLoading)
              }
            >
              {save.isPending ? "Menyimpan..." : "Simpan"}
            </button>
          </>
        }
      >
        <form onSubmit={submit} noValidate>
          <LocaleTabs
            errorCounts={counts}
            id={
              <>
                <TextField
                  id="c-name-id"
                  label="Nama (Indonesia)"
                  data-autofocus
                  error={errors.nameId?.message}
                  {...register("nameId", { required: "Nama wajib diisi." })}
                />
                <TextAreaField
                  id="c-desc-id"
                  label="Deskripsi (Indonesia)"
                  error={errors.descId?.message}
                  {...register("descId")}
                />
              </>
            }
            en={
              <>
                <TextField
                  id="c-name-en"
                  label="Nama (English)"
                  error={errors.nameEn?.message}
                  {...register("nameEn", {
                    required: "Nama bahasa Inggris wajib diisi.",
                  })}
                />
                <TextAreaField
                  id="c-desc-en"
                  label="Deskripsi (English)"
                  error={errors.descEn?.message}
                  {...register("descEn")}
                />
              </>
            }
            shared={
              <div className="adm-row-2">
                <TextField
                  id="c-sort"
                  label="Urutan"
                  type="number"
                  inputMode="numeric"
                  hint="Kecil tampil lebih dulu di menu situs."
                  error={errors.sortOrder?.message}
                  {...register("sortOrder")}
                />
                <div className="adm-field">
                  <label htmlFor="c-status">Status</label>
                  <select
                    id="c-status"
                    className="adm-select"
                    {...register("status")}
                  >
                    <option value="published">Tayang</option>
                    <option value="draft">Draf</option>
                    <option value="archived">Arsip</option>
                  </select>
                </div>
              </div>
            }
          />
        </form>
      </FormDrawer>
      {discard.dialog}
    </>
  );
}
