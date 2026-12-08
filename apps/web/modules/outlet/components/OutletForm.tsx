"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useFormState, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";

import { useSession } from "@/modules/admin/hooks/useSession";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { TextAreaField, TextField } from "@/shared/components/Field";
import {
  AddButton,
  ListBoard,
  RowAction,
  RowActions,
  RowTitle,
  type ListColumn,
} from "@/shared/components/ListBoard";
import { LocaleTabs } from "@/shared/components/LocaleTabs";
import {
  SaveBar,
  useDiscardConfirm,
  useUnsavedGuard,
} from "@/shared/components/SaveBar";
import { EmptyState, ErrorState } from "@/shared/components/States";
import {
  countByLocale,
  errorSentence,
  fieldErrors,
} from "@/shared/lib/form-errors";

import {
  useDeleteOutlet,
  useOutletDetail,
  useOutletList,
  useSaveOutlet,
  type OutletItem,
  type OutletPayload,
} from "../hooks/useOutlets";

import { OutletMapPreview } from "./OutletMapPreview";

import "./outlet-form.css";

export type OutletValues = {
  slug: string;
  name: string;
  address: string;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  mapsQuery: string;
  lat: string;
  lng: string;
  coordsApproximate: boolean;
  isHeadquarters: boolean;
  sortOrder: string;
  status: "draft" | "published" | "archived";
  labelId: string;
  labelEn: string;
  hoursId: string;
  hoursEn: string;
  summaryId: string;
  summaryEn: string;
};

const EMPTY: OutletValues = {
  slug: "",
  name: "",
  address: "",
  phone: "",
  phoneHref: "",
  whatsapp: "",
  mapsQuery: "",
  lat: "",
  lng: "",
  coordsApproximate: true,
  isHeadquarters: false,
  sortOrder: "0",
  status: "published",
  labelId: "",
  labelEn: "",
  hoursId: "",
  hoursEn: "",
  summaryId: "",
  summaryEn: "",
};

const OUTLET_ERROR: Record<string, string> = {
  "address.required": "Alamat wajib diisi.",
  "address.tooLong": "Alamat terlalu panjang.",
  "hours.tooLong": "Jam buka terlalu panjang.",
  "label.required": "Label wajib diisi.",
  "label.tooLong": "Label terlalu panjang.",
  "lat.range": "Lintang harus di antara -90 dan 90.",
  "lng.range": "Bujur harus di antara -180 dan 180.",
  "mapsQuery.required": "Kata kunci peta wajib diisi.",
  "name.required": "Nama wajib diisi.",
  "name.tooLong": "Nama terlalu panjang.",
  "slug.invalid": "Slug hanya huruf kecil, angka, dan tanda hubung.",
  "slug.tooLong": "Slug terlalu panjang.",
  "summary.tooLong": "Ringkasan terlalu panjang.",
};

const OUTLET_CODES = { CONFLICT: "Slug ini sudah dipakai outlet lain." };

const FIELD: Record<string, keyof OutletValues> = {
  "translations.id.label": "labelId",
  "translations.en.label": "labelEn",
  "translations.id.hours": "hoursId",
  "translations.en.hours": "hoursEn",
  "translations.id.summary": "summaryId",
  "translations.en.summary": "summaryEn",
};
for (const key of Object.keys(EMPTY) as (keyof OutletValues)[])
  FIELD[key] = key;

function toValues(item: OutletItem): OutletValues {
  return {
    slug: item.slug,
    name: item.name,
    address: item.address,
    phone: item.phone ?? "",
    phoneHref: item.phoneHref ?? "",
    whatsapp: item.whatsapp ?? "",
    mapsQuery: item.mapsQuery,
    lat: item.lat === null ? "" : String(item.lat),
    lng: item.lng === null ? "" : String(item.lng),
    coordsApproximate: item.coordsApproximate,
    isHeadquarters: item.isHeadquarters,
    sortOrder: String(item.sortOrder),
    status: item.status,
    labelId: item.translations?.id.label ?? item.label,
    labelEn: item.translations?.en.label ?? "",
    hoursId: item.translations?.id.hours ?? "",
    hoursEn: item.translations?.en.hours ?? "",
    summaryId: item.translations?.id.summary ?? "",
    summaryEn: item.translations?.en.summary ?? "",
  };
}

function toPayload(values: OutletValues): OutletPayload {
  const t = (s: string) => s.trim() || null;
  return {
    slug: values.slug.trim(),
    name: values.name.trim(),
    address: values.address.trim(),
    phone: t(values.phone),
    phoneHref: t(values.phoneHref),
    whatsapp: t(values.whatsapp),
    mapsQuery: values.mapsQuery.trim(),
    lat: values.lat.trim() === "" ? null : Number(values.lat),
    lng: values.lng.trim() === "" ? null : Number(values.lng),
    coordsApproximate: values.coordsApproximate,
    isHeadquarters: values.isHeadquarters,
    sortOrder: Number(values.sortOrder) || 0,
    status: values.status,
    translations: {
      id: {
        label: values.labelId.trim(),
        hours: t(values.hoursId),
        summary: t(values.summaryId),
      },
      en: {
        label: values.labelEn.trim(),
        hours: t(values.hoursEn),
        summary: t(values.summaryEn),
      },
    },
  };
}

/** Catatan R-083: selama koordinat perkiraan, tombol arah di situs memakai alamat teks. */
function ApproximateNote({ control }: { control: Control<OutletValues> }) {
  const approximate = useWatch({ control, name: "coordsApproximate" });
  if (!approximate) return null;
  return (
    <p className="adm-note" role="status">
      Koordinat masih perkiraan, jadi tombol arah di situs memakai alamat teks,
      bukan titik ini. Matikan tanda perkiraan hanya sesudah titiknya diperiksa
      di peta.
    </p>
  );
}

function OutletSaveBar({
  control,
  saving,
  onSave,
  onReset,
  onDirtyChange,
  creating,
}: {
  control: Control<OutletValues>;
  saving: boolean;
  onSave: () => void;
  onReset: () => void;
  onDirtyChange: (dirty: boolean) => void;
  creating: boolean;
}) {
  const { isDirty } = useFormState({ control });
  useUnsavedGuard(isDirty);
  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);
  return (
    <SaveBar
      dirty={isDirty || creating}
      saving={saving}
      onSave={onSave}
      onReset={creating ? undefined : onReset}
      label={creating ? "Tambah outlet" : "Simpan outlet"}
    />
  );
}

/** Form satu outlet, di-`key` per outlet oleh pemanggil. Staff: `fieldset disabled`, tanpa bilah simpan. */
function OutletEditor({
  item,
  readOnly,
  onDirtyChange,
  onCreated,
}: {
  item: OutletItem | null;
  readOnly: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onCreated: (id: string) => void;
}) {
  const save = useSaveOutlet();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors },
  } = useForm<OutletValues>({
    mode: "onBlur",
    defaultValues: item ? toValues(item) : EMPTY,
  });
  const errorCounts = countByLocale(
    Object.keys(errors).map((field) => ({ field })),
  );

  const submit = handleSubmit((values) => {
    save.mutate(
      { id: item?.id ?? null, payload: toPayload(values) },
      {
        onSuccess: (saved) => {
          reset(values);
          toast.success(
            item ? `${values.name} disimpan.` : `${values.name} ditambahkan.`,
          );
          if (!item) onCreated(saved.id);
        },
        onError: (error) => {
          const found = fieldErrors(error, OUTLET_ERROR);
          for (const f of found) {
            const name = FIELD[f.field];
            if (name) setError(name, { message: f.message });
          }
          toast.error(
            found.length > 0
              ? "Ada isian yang belum benar. Periksa medan yang ditandai."
              : errorSentence(
                  error,
                  "Outlet belum tersimpan. Coba lagi.",
                  OUTLET_CODES,
                ),
          );
        },
      },
    );
  });

  return (
    <form className="adm-page-form" onSubmit={submit} noValidate>
      <fieldset className="adm-fieldset" disabled={readOnly}>
        {readOnly ? (
          <p className="adm-note">
            Hanya owner yang bisa mengubah outlet. Anda melihat isinya saja.
          </p>
        ) : null}
        <div className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>{item ? item.name : "Outlet baru"}</h2>
              <p>Label dan jam buka tampil di situs dalam dua bahasa.</p>
            </div>
            {item?.isHeadquarters ? (
              <span className="adm-badge" data-tone="accent">
                Kantor pusat
              </span>
            ) : null}
          </div>
          <div className="adm-card-body">
            <LocaleTabs
              errorCounts={errorCounts}
              id={
                <>
                  <TextField
                    id="o-label-id"
                    label="Label (Indonesia)"
                    error={errors.labelId?.message}
                    {...register("labelId", { required: "Label wajib diisi." })}
                  />
                  <TextField
                    id="o-hours-id"
                    label="Jam buka (Indonesia)"
                    placeholder="08.00 sampai 23.00, setiap hari"
                    error={errors.hoursId?.message}
                    {...register("hoursId")}
                  />
                  <TextAreaField
                    id="o-sum-id"
                    label="Ringkasan (Indonesia)"
                    error={errors.summaryId?.message}
                    {...register("summaryId")}
                  />
                </>
              }
              en={
                <>
                  <TextField
                    id="o-label-en"
                    label="Label (English)"
                    error={errors.labelEn?.message}
                    {...register("labelEn", {
                      required: "Label bahasa Inggris wajib diisi.",
                    })}
                  />
                  <TextField
                    id="o-hours-en"
                    label="Jam buka (English)"
                    placeholder="08.00 to 23.00, every day"
                    error={errors.hoursEn?.message}
                    {...register("hoursEn")}
                  />
                  <TextAreaField
                    id="o-sum-en"
                    label="Ringkasan (English)"
                    error={errors.summaryEn?.message}
                    {...register("summaryEn")}
                  />
                </>
              }
              shared={
                <>
                  <div className="adm-row-2">
                    <TextField
                      id="o-name"
                      label="Nama"
                      error={errors.name?.message}
                      {...register("name", { required: "Nama wajib diisi." })}
                    />
                    <TextField
                      id="o-slug"
                      label="Slug"
                      hint="Huruf kecil dan tanda hubung, mis. hq-sako."
                      error={errors.slug?.message}
                      {...register("slug", { required: "Slug wajib diisi." })}
                    />
                  </div>
                  <TextAreaField
                    id="o-address"
                    label="Alamat"
                    rows={2}
                    error={errors.address?.message}
                    {...register("address", {
                      required: "Alamat wajib diisi.",
                    })}
                  />
                  <div className="adm-row-2">
                    <TextField
                      id="o-phone"
                      label="Telepon"
                      error={errors.phone?.message}
                      {...register("phone")}
                    />
                    <TextField
                      id="o-phone-href"
                      label="Tautan telepon"
                      placeholder="tel:+62..."
                      error={errors.phoneHref?.message}
                      {...register("phoneHref")}
                    />
                  </div>
                  <TextField
                    id="o-wa"
                    label="Tautan WhatsApp"
                    placeholder="https://wa.me/62..."
                    error={errors.whatsapp?.message}
                    {...register("whatsapp")}
                  />
                </>
              }
            />
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Lokasi di peta</h2>
              <p>Titik di peta Kontak dan tujuan tombol arah.</p>
            </div>
          </div>
          <div className="adm-card-body">
            <TextField
              id="o-maps"
              label="Kata kunci Google Maps"
              hint="Dipakai tombol arah selama koordinat masih perkiraan."
              error={errors.mapsQuery?.message}
              {...register("mapsQuery", {
                required: "Kata kunci peta wajib diisi.",
              })}
            />
            <div className="adm-row-2">
              <TextField
                id="o-lat"
                label="Lintang"
                inputMode="decimal"
                placeholder="-2.9283"
                error={errors.lat?.message}
                {...register("lat")}
              />
              <TextField
                id="o-lng"
                label="Bujur"
                inputMode="decimal"
                placeholder="104.7920"
                error={errors.lng?.message}
                {...register("lng")}
              />
            </div>
            <label htmlFor="o-approx" className="adm-check">
              <input
                id="o-approx"
                type="checkbox"
                {...register("coordsApproximate")}
              />
              <span>Koordinat masih perkiraan</span>
            </label>
            <ApproximateNote control={control} />
            <OutletMapPreview control={control} name={item?.name ?? ""} />
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Tampil di situs</h2>
            </div>
          </div>
          <div className="adm-card-body">
            <div className="adm-row-2">
              <TextField
                id="o-sort"
                label="Urutan"
                type="number"
                inputMode="numeric"
                {...register("sortOrder")}
              />
              <div className="adm-field">
                <label htmlFor="o-status">Status</label>
                <select
                  id="o-status"
                  className="adm-select"
                  {...register("status")}
                >
                  <option value="published">Tayang</option>
                  <option value="draft">Draf</option>
                  <option value="archived">Arsip</option>
                </select>
              </div>
            </div>
            <label htmlFor="o-hq" className="adm-check">
              <input
                id="o-hq"
                type="checkbox"
                {...register("isHeadquarters")}
              />
              <span>Ini kantor pusat (dibaca beranda, Kontak, dan footer)</span>
            </label>
          </div>
        </div>
      </fieldset>

      {readOnly ? null : (
        <OutletSaveBar
          control={control}
          saving={save.isPending}
          creating={!item}
          onSave={() => void submit()}
          onReset={() => item && reset(toValues(item))}
          onDirtyChange={onDirtyChange}
        />
      )}
    </form>
  );
}

/**
 * Outlet (U25): form HQ langsung, bukan daftar (K19). Outlet lain tampil sebagai daftar di bawahnya; memilih satu
 * membuka formnya di tempat yang sama, dengan pertanyaan "Buang perubahan?" bila form sekarang belum disimpan.
 */
export function OutletForm() {
  const { can } = useSession();
  const readOnly = !can("outlets.manage");
  const list = useOutletList({ page: 1, perPage: 50 });
  const remove = useDeleteOutlet();
  const [selected, setSelected] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [removing, setRemoving] = useState<OutletItem | null>(null);
  const { guard, dialog } = useDiscardConfirm(dirty);
  const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);

  const outlets = useMemo(
    () =>
      [...(list.data?.data ?? [])].sort(
        (a, b) =>
          Number(b.isHeadquarters) - Number(a.isHeadquarters) ||
          a.sortOrder - b.sortOrder,
      ),
    [list.data],
  );
  const current = selected ?? outlets[0]?.id ?? null;
  const detail = useOutletDetail(current && current !== "new" ? current : null);
  const others = outlets.filter((o) => o.id !== current);

  function pick(id: string): void {
    if (id === current) return;
    guard(() => {
      setDirty(false);
      setSelected(id);
      window.scrollTo({ top: 0 });
    });
  }

  if (list.error || detail.error) {
    return (
      <ErrorState
        body="Outlet belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        onRetry={() => void (list.error ? list.refetch() : detail.refetch())}
      />
    );
  }
  if (list.isLoading || (current && current !== "new" && detail.isLoading)) {
    return (
      <div className="adm-page-form" aria-busy="true">
        <div className="adm-skel" style={{ height: 280 }} />
        <div className="adm-skel" style={{ height: 200 }} />
      </div>
    );
  }
  if (!current) {
    return (
      <EmptyState
        title="Belum ada outlet"
        body="Outlet pertama menjadi alamat HQ di beranda, Kontak, dan footer."
        action={
          readOnly ? undefined : (
            <button
              type="button"
              className="adm-btn"
              onClick={() => setSelected("new")}
            >
              Tambah outlet
            </button>
          )
        }
      />
    );
  }

  const columns: ListColumn<OutletItem>[] = [
    {
      key: "name",
      header: "Outlet",
      mobile: "main",
      cell: (o) => (
        <RowTitle
          title={o.name}
          meta={
            <span className="adm-ellipsis">
              <span>{o.address}</span>
            </span>
          }
        />
      ),
    },
    {
      key: "coords",
      header: "Koordinat",
      width: "130px",
      mobile: "side",
      cell: (o) =>
        o.lat === null || o.lng === null ? (
          <span className="adm-badge" data-tone="muted">
            Belum ada
          </span>
        ) : (
          <span
            className="adm-badge"
            data-tone={o.coordsApproximate ? "warn" : "ok"}
          >
            {o.coordsApproximate ? "Perkiraan" : "Diperiksa"}
          </span>
        ),
    },
  ];
  if (!readOnly) {
    columns.push({
      key: "actions",
      header: <span className="adm-sr">Aksi</span>,
      width: "100px",
      mobile: "control",
      cell: (o) => (
        <RowActions>
          <RowAction
            kind="edit"
            label={`Ubah ${o.name}`}
            onClick={() => pick(o.id)}
          />
          <RowAction
            kind="delete"
            label={`Hapus ${o.name}`}
            onClick={() => setRemoving(o)}
          />
        </RowActions>
      ),
    });
  }

  return (
    <div className="adm-page-form">
      <OutletEditor
        key={current}
        item={current === "new" ? null : (detail.data ?? null)}
        readOnly={readOnly}
        onDirtyChange={onDirtyChange}
        onCreated={(id) => {
          setDirty(false);
          setSelected(id);
        }}
      />

      {others.length > 0 || !readOnly ? (
        <section className="adm-subsection" aria-labelledby="outlet-others">
          <div className="adm-subsection-head">
            <div>
              <h2 id="outlet-others">Outlet lain</h2>
              <p>Pilih outlet untuk membuka formnya di atas.</p>
            </div>
            {readOnly ? null : (
              <AddButton label="Tambah outlet" onClick={() => pick("new")} />
            )}
          </div>
          <ListBoard<OutletItem, never>
            caption="Outlet lain"
            columns={columns}
            groups={[{ id: "others", name: "Outlet lain", items: others }]}
            grouped={false}
            rowKey={(o) => o.id}
            onRowClick={(o) => pick(o.id)}
            loading={false}
            error={false}
            onRetry={() => undefined}
            empty={{
              title: "Belum ada outlet lain",
              body: "Hanya HQ yang tercatat hari ini.",
            }}
          />
        </section>
      ) : null}

      {dialog}

      <ConfirmDialog
        open={Boolean(removing)}
        title="Hapus outlet ini?"
        description={
          removing ? `${removing.name}, ${removing.address}` : undefined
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
                    toast.success(`${removing.name} dihapus.`);
                    setRemoving(null);
                  },
                  onError: (error) =>
                    toast.error(
                      errorSentence(error, "Outlet belum terhapus. Coba lagi."),
                    ),
                })
              }
            >
              {remove.isPending ? "Menghapus..." : "Hapus outlet"}
            </button>
          </>
        }
      >
        <p className="adm-dialog-text">
          Outlet ini berhenti tampil di situs. Tindakan ini tidak bisa
          dibatalkan.
        </p>
      </ConfirmDialog>
    </div>
  );
}
