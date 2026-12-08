"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { SocialIcon } from "@/components/ui/social-icons";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { TextField } from "@/shared/components/Field";
import { FormDialog } from "@/shared/components/FormDialog";
import {
  AddButton,
  ListBoard,
  RowAction,
  RowActions,
  RowTitle,
  type ListColumn,
} from "@/shared/components/ListBoard";
import { errorSentence, fieldErrors } from "@/shared/lib/form-errors";

import {
  SETTINGS_ERROR,
  SOCIAL_LABEL,
  SOCIAL_PLATFORMS,
  type SocialLink,
  type SocialPlatform,
} from "../contracts/settings";
import {
  useDeleteSocial,
  useSaveSocial,
  useSocialLinks,
} from "../hooks/useSettings";

const STORES: SocialPlatform[] = ["shopee", "tokopedia"];
const isStore = (platform: SocialPlatform) => STORES.includes(platform);

type SocialValues = {
  platform: SocialPlatform;
  url: string;
  label: string;
  sortOrder: string;
  isActive: boolean;
};

const SOCIAL_CODES = {
  CONFLICT: "Platform ini sudah punya tautan. Ubah tautan yang ada.",
};

/**
 * Sosial media dan toko daring (U24). Satu tabel di basis data (`site_social_link`), dua kelompok di layar: situs
 * memisahkan Shopee dan Tokopedia ke tombol toko (F-02 K16), jadi panel menamainya sama, "Toko daring".
 *
 * Satu platform satu tautan (UNIQUE di basis data): pemilih platform hanya menawarkan yang belum terpakai.
 */
export function SocialLinks() {
  const query = useSocialLinks();
  const remove = useDeleteSocial();
  const [dialog, setDialog] = useState<{ entry: SocialLink | null } | null>(
    null,
  );
  const [removing, setRemoving] = useState<SocialLink | null>(null);

  const links = [...(query.data ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  const used = new Set(links.map((l) => l.platform));
  const free = SOCIAL_PLATFORMS.filter((p) => !used.has(p));

  const columns: ListColumn<SocialLink>[] = [
    {
      key: "platform",
      header: "Platform",
      mobile: "main",
      cell: (link) => (
        <span className="adm-social">
          <SocialIcon platform={link.platform} size={18} />
          <span className="adm-social-text">
            <RowTitle
              title={SOCIAL_LABEL[link.platform]}
              badges={
                /* Ponsel: status di samping nama, jadi ikon aksi berdiri sendiri di kanan atas (polish P3). */
                <span className="adm-list-inline">
                  <span className="adm-badge" data-tone={link.isActive ? "ok" : "muted"}>
                    {link.isActive ? "Tampil" : "Disembunyikan"}
                  </span>
                </span>
              }
              meta={
                <span className="adm-ellipsis">
                  <span>{link.url}</span>
                </span>
              }
            />
          </span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "120px",
      mobile: "hidden",
      cell: (link) => (
        <span className="adm-badge" data-tone={link.isActive ? "ok" : "muted"}>
          {link.isActive ? "Tampil" : "Disembunyikan"}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="adm-sr">Aksi</span>,
      width: "100px",
      mobile: "side",
      cell: (link) => (
        <RowActions>
          <RowAction
            kind="edit"
            label={`Ubah ${SOCIAL_LABEL[link.platform]}`}
            onClick={() => setDialog({ entry: link })}
          />
          <RowAction
            kind="delete"
            label={`Hapus ${SOCIAL_LABEL[link.platform]}`}
            onClick={() => setRemoving(link)}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <section className="adm-subsection" aria-labelledby="social-title">
      <div className="adm-subsection-head">
        <div>
          <h2 id="social-title">Sosial media dan toko daring</h2>
          <p>
            Sosial media tampil sebagai ikon di footer dan Kontak; toko daring
            menjadi tombol di halaman Produk.
          </p>
        </div>
        {free.length > 0 ? (
          <AddButton
            label="Tambah tautan"
            onClick={() => setDialog({ entry: null })}
          />
        ) : null}
      </div>

      <ListBoard<SocialLink, never>
        caption="Tautan sosial media dan toko daring"
        columns={columns}
        groups={[
          {
            id: "social",
            name: "Sosial media",
            items: links.filter((l) => !isStore(l.platform)),
          },
          {
            id: "stores",
            name: "Toko daring",
            items: links.filter((l) => isStore(l.platform)),
            note: "Tombol toko di situs hanya menyala untuk tautan https://.",
          },
        ].filter((g) => g.items.length > 0)}
        rowKey={(link) => link.id}
        onRowClick={(link) => setDialog({ entry: link })}
        loading={query.isLoading}
        error={Boolean(query.error)}
        onRetry={() => void query.refetch()}
        errorBody="Tautan sosial belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        empty={{
          title: "Belum ada tautan sosial",
          body: "Tambahkan Instagram, TikTok, atau toko Shopee dan Tokopedia.",
          action: (
            <button
              type="button"
              className="adm-btn"
              onClick={() => setDialog({ entry: null })}
            >
              Tambah tautan
            </button>
          ),
        }}
        footer={`${links.filter((l) => l.isActive).length} dari ${links.length} tautan tampil di situs.`}
      />

      {dialog ? (
        <SocialFormDialog
          key={dialog.entry?.id ?? "new"}
          entry={dialog.entry}
          free={free}
          nextSort={links.length}
          onClose={() => setDialog(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(removing)}
        title="Hapus tautan ini?"
        description={removing ? SOCIAL_LABEL[removing.platform] : undefined}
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
                    toast.success(
                      `Tautan ${SOCIAL_LABEL[removing.platform]} dihapus.`,
                    );
                    setRemoving(null);
                  },
                  onError: (error) =>
                    toast.error(
                      errorSentence(error, "Tautan belum terhapus. Coba lagi."),
                    ),
                })
              }
            >
              {remove.isPending ? "Menghapus..." : "Hapus tautan"}
            </button>
          </>
        }
      >
        <p className="adm-dialog-text">
          Ikon atau tombolnya langsung hilang dari situs. Untuk menyembunyikan
          sementara, matikan Tampilkan di situs alih-alih menghapus.
        </p>
      </ConfirmDialog>
    </section>
  );
}

function SocialFormDialog({
  entry,
  free,
  nextSort,
  onClose,
}: {
  entry: SocialLink | null;
  free: SocialPlatform[];
  nextSort: number;
  onClose: () => void;
}) {
  const save = useSaveSocial();
  const form = useForm<SocialValues>({
    mode: "onBlur",
    defaultValues: entry
      ? {
          platform: entry.platform,
          url: entry.url,
          label: entry.label ?? "",
          sortOrder: String(entry.sortOrder),
          isActive: entry.isActive,
        }
      : {
          platform: free[0] ?? "instagram",
          url: "",
          label: "",
          sortOrder: String(nextSort),
          isActive: true,
        },
  });
  const options = entry ? [entry.platform, ...free] : free;
  const errors = form.formState.errors;

  const submit = form.handleSubmit((values) => {
    save.mutate(
      {
        id: entry?.id ?? null,
        payload: {
          platform: values.platform,
          url: values.url.trim(),
          label: values.label.trim() || null,
          sortOrder: Number(values.sortOrder) || 0,
          isActive: values.isActive,
        },
      },
      {
        onSuccess: () => {
          toast.success(entry ? "Tautan diperbarui." : "Tautan ditambahkan.");
          onClose();
        },
        onError: (error) => {
          const found = fieldErrors(error, SETTINGS_ERROR);
          for (const f of found) {
            if (
              f.field === "url" ||
              f.field === "label" ||
              f.field === "platform"
            ) {
              form.setError(f.field, { message: f.message });
            }
          }
          toast.error(
            found.length > 0
              ? "Ada isian yang belum benar. Periksa medan yang ditandai."
              : errorSentence(
                  error,
                  "Tautan belum tersimpan. Coba lagi.",
                  SOCIAL_CODES,
                ),
          );
        },
      },
    );
  });

  return (
    <FormDialog
      open
      title={
        entry ? `Ubah tautan ${SOCIAL_LABEL[entry.platform]}` : "Tambah tautan"
      }
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="adm-btn"
            onClick={onClose}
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
            {save.isPending ? "Menyimpan..." : "Simpan tautan"}
          </button>
        </>
      }
    >
      <form onSubmit={submit} noValidate>
        <div className="adm-field">
          <label htmlFor="so-platform">Platform</label>
          <select
            id="so-platform"
            className="adm-select"
            data-autofocus
            {...form.register("platform")}
          >
            {options.map((platform) => (
              <option key={platform} value={platform}>
                {SOCIAL_LABEL[platform]}
              </option>
            ))}
          </select>
          <p className="adm-hint">
            Satu platform hanya punya satu tautan, jadi yang sudah terpakai
            tidak ditawarkan.
          </p>
        </div>
        <TextField
          id="so-url"
          label="Tautan"
          type="url"
          placeholder="https://instagram.com/jangkarkeliling.id"
          hint="Harus diawali https://"
          error={errors.url?.message}
          {...form.register("url", {
            required: "Tautan wajib diisi.",
            pattern: {
              value: /^https:\/\/\S+$/i,
              message: "Tautan harus diawali https://",
            },
          })}
        />
        <TextField
          id="so-label"
          label="Label"
          placeholder="@jangkarkeliling.id"
          hint="Opsional. Teks pendamping ikon."
          error={errors.label?.message}
          {...form.register("label")}
        />
        <div className="adm-row-2">
          <TextField
            id="so-sort"
            label="Urutan"
            type="number"
            inputMode="numeric"
            {...form.register("sortOrder")}
          />
          <label htmlFor="so-active" className="adm-check">
            <input
              id="so-active"
              type="checkbox"
              {...form.register("isActive")}
            />
            <span>Tampilkan di situs</span>
          </label>
        </div>
      </form>
    </FormDialog>
  );
}
