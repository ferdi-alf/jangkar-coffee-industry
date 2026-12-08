"use client";

import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/shared/components/Field";
import { FormDialog } from "@/shared/components/FormDialog";
import { LocaleTabs } from "@/shared/components/LocaleTabs";
import { useDiscardConfirm } from "@/shared/components/SaveBar";
import {
  countByLocale,
  errorSentence,
  fieldErrors,
} from "@/shared/lib/form-errors";

import {
  TIMELINE_ERROR,
  type TimelineEntry,
  type TimelinePayload,
} from "../contracts/timeline";
import { useSaveTimeline } from "../hooks/useTimeline";

type Values = {
  year: string;
  yearEnd: string;
  sortOrder: string;
  status: "draft" | "published";
  titleId: string;
  titleEn: string;
  subtitleId: string;
  subtitleEn: string;
  descId: string;
  descEn: string;
};

function toValues(entry: TimelineEntry | null, nextSort: number): Values {
  if (!entry) {
    return {
      year: String(new Date().getFullYear()),
      yearEnd: "",
      sortOrder: String(nextSort),
      status: "published",
      titleId: "",
      titleEn: "",
      subtitleId: "",
      subtitleEn: "",
      descId: "",
      descEn: "",
    };
  }
  return {
    year: String(entry.year),
    yearEnd: entry.yearEnd === null ? "" : String(entry.yearEnd),
    sortOrder: String(entry.sortOrder),
    status: entry.status,
    titleId: entry.translations?.id.title ?? entry.title,
    titleEn: entry.translations?.en.title ?? "",
    subtitleId: entry.translations?.id.subtitle ?? "",
    subtitleEn: entry.translations?.en.subtitle ?? "",
    descId: entry.translations?.id.description ?? "",
    descEn: entry.translations?.en.description ?? "",
  };
}

const FIELD: Record<string, keyof Values> = {
  year: "year",
  yearEnd: "yearEnd",
  sortOrder: "sortOrder",
  "translations.id.title": "titleId",
  "translations.en.title": "titleEn",
  "translations.id.subtitle": "subtitleId",
  "translations.en.subtitle": "subtitleEn",
  "translations.id.description": "descId",
  "translations.en.description": "descEn",
};

/**
 * Form tonggak (U27) di `FormDialog`: judul, subjudul, dan isi per bahasa; tahun, tahun akhir, urutan, dan status di
 * blok bersama di bawah tab (K20). Di-mount per tonggak oleh pemanggil, jadi nilai awal lahir tanpa efek.
 *
 * Tahun akhir kosong berarti tonggak SATU tahun. Situs (F-05) tidak pernah menulisnya "sampai kini".
 */
export function TimelineFormDialog({
  entry,
  nextSort,
  onClose,
}: {
  entry: TimelineEntry | null;
  nextSort: number;
  onClose: () => void;
}) {
  const save = useSaveTimeline();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<Values>({
    mode: "onBlur",
    defaultValues: toValues(entry, nextSort),
  });
  const { guard, dialog } = useDiscardConfirm(isDirty);
  const errorCounts = countByLocale(
    Object.keys(errors).map((field) => ({ field })),
  );
  const close = () => guard(onClose);

  const submit = handleSubmit((values) => {
    const t = (s: string) => s.trim() || null;
    const payload: TimelinePayload = {
      year: Number(values.year),
      yearEnd: values.yearEnd.trim() === "" ? null : Number(values.yearEnd),
      sortOrder: Number(values.sortOrder) || 0,
      status: values.status,
      translations: {
        id: {
          title: values.titleId.trim(),
          subtitle: t(values.subtitleId),
          description: t(values.descId),
        },
        en: {
          title: values.titleEn.trim(),
          subtitle: t(values.subtitleEn),
          description: t(values.descEn),
        },
      },
    };
    save.mutate(
      { id: entry?.id ?? null, payload },
      {
        onSuccess: () => {
          toast.success(entry ? "Tonggak diperbarui." : "Tonggak ditambahkan.");
          onClose();
        },
        onError: (error) => {
          const found = fieldErrors(error, TIMELINE_ERROR);
          for (const f of found) {
            const name = FIELD[f.field];
            if (name) setError(name, { message: f.message });
          }
          toast.error(
            found.length > 0
              ? "Ada isian yang belum benar. Periksa medan yang ditandai."
              : errorSentence(error, "Tonggak belum tersimpan. Coba lagi."),
          );
        },
      },
    );
  });

  return (
    <>
      <FormDialog
        open
        title={entry ? "Ubah tonggak" : "Tambah tonggak"}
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
              disabled={save.isPending}
            >
              {save.isPending ? "Menyimpan..." : "Simpan tonggak"}
            </button>
          </>
        }
      >
        <form onSubmit={submit} noValidate>
          <LocaleTabs
            errorCounts={errorCounts}
            id={
              <>
                <TextField
                  id="t-title-id"
                  label="Judul (Indonesia)"
                  data-autofocus
                  error={errors.titleId?.message}
                  {...register("titleId", { required: "Judul wajib diisi." })}
                />
                <TextField
                  id="t-sub-id"
                  label="Subjudul (Indonesia)"
                  hint="Opsional."
                  error={errors.subtitleId?.message}
                  {...register("subtitleId")}
                />
                <TextAreaField
                  id="t-desc-id"
                  label="Isi (Indonesia)"
                  rows={4}
                  error={errors.descId?.message}
                  {...register("descId")}
                />
              </>
            }
            en={
              <>
                <TextField
                  id="t-title-en"
                  label="Judul (English)"
                  error={errors.titleEn?.message}
                  {...register("titleEn", {
                    required: "Judul bahasa Inggris wajib diisi.",
                  })}
                />
                <TextField
                  id="t-sub-en"
                  label="Subjudul (English)"
                  hint="Opsional."
                  error={errors.subtitleEn?.message}
                  {...register("subtitleEn")}
                />
                <TextAreaField
                  id="t-desc-en"
                  label="Isi (English)"
                  rows={4}
                  error={errors.descEn?.message}
                  {...register("descEn")}
                />
              </>
            }
            shared={
              <>
                <div className="adm-row-2">
                  <TextField
                    id="t-year"
                    label="Tahun"
                    type="number"
                    inputMode="numeric"
                    error={errors.year?.message}
                    {...register("year", { required: "Tahun wajib diisi." })}
                  />
                  <TextField
                    id="t-year-end"
                    label="Tahun akhir"
                    type="number"
                    inputMode="numeric"
                    hint="Kosongkan bila tonggak hanya satu tahun."
                    error={errors.yearEnd?.message}
                    {...register("yearEnd")}
                  />
                </div>
                <div className="adm-row-2">
                  <TextField
                    id="t-sort"
                    label="Urutan"
                    type="number"
                    inputMode="numeric"
                    hint="Hanya untuk tonggak bertahun sama."
                    {...register("sortOrder")}
                  />
                  <div className="adm-field">
                    <label htmlFor="t-status">Status</label>
                    <select
                      id="t-status"
                      className="adm-select"
                      {...register("status")}
                    >
                      <option value="published">Tayang</option>
                      <option value="draft">Draf, tidak tampil</option>
                    </select>
                  </div>
                </div>
              </>
            }
          />
        </form>
      </FormDialog>
      {dialog}
    </>
  );
}
