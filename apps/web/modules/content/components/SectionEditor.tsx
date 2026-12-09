"use client";

import { ExternalLink } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { useMediaCleanup } from "@/modules/media/hooks/useMediaCleanup";
import { LocaleTabs } from "@/shared/components/LocaleTabs";
import { MediaUploadField } from "@/shared/components/MediaUploadField";
import { SaveBar, useUnsavedGuard } from "@/shared/components/SaveBar";
import { EmptyState } from "@/shared/components/States";
import { errorSentence, fieldErrors } from "@/shared/lib/form-errors";

import { useSaveContent, type ContentSection } from "../hooks/useContent";
import {
  changedFields,
  fieldLabel,
  pageOf,
  siteHref,
  type Draft,
} from "../lib/content-groups";

type Locale = "id" | "en";

const CONTENT_ERROR: Record<string, string> = {
  "value.tooLong": "Teks terlalu panjang, maksimum 5.000 karakter.",
  "field.invalid": "Medan ini tidak dikenal. Muat ulang halaman.",
};

function seed(section: ContentSection): Draft {
  const draft: Draft = {};
  for (const field of section.fields) draft[field.id] = { ...field.values };
  return draft;
}

/**
 * Editor satu seksi (U21). Di-`key` per seksi oleh pemanggil, jadi draft lahir dari seksi yang benar tanpa efek.
 *
 * Yang dikirim hanya medan yang BERUBAH (K16): A11 menerima sebagian medan, dan menyimpan 59 medan untuk satu
 * huruf hanya memperbesar peluang menimpa suntingan orang lain di medan lain.
 *
 * Galat 422 datang sebagai `fields.N.values.en`, N adalah indeks di badan yang DIKIRIM, bukan di seksi; karena
 * itu badan terakhir disimpan untuk menerjemahkan indeksnya kembali ke medan.
 */
export function SectionEditor({
  section,
  onDirtyChange,
}: {
  section: ContentSection;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const save = useSaveContent();
  const [saved, setSaved] = useState<Draft>(() => seed(section));
  const [draft, setDraft] = useState<Draft>(() => seed(section));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const cleanup = useMediaCleanup();

  const baseline = useMemo(
    () => ({
      fields: Object.entries(saved).map(([id, values]) => ({ id, values })),
    }),
    [saved],
  );
  const changes = useMemo(
    () => changedFields(baseline, draft),
    [baseline, draft],
  );
  const dirty = changes.length > 0;

  useUnsavedGuard(dirty);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  const textFields = section.fields.filter((field) => field.kind !== "image");
  const imageFields = section.fields.filter((field) => field.kind === "image");
  const errorCounts = useMemo(() => {
    const count = { id: 0, en: 0 };
    for (const key of Object.keys(errors)) {
      const locale = key.split(":")[1];
      if (locale === "id" || locale === "en") count[locale] += 1;
    }
    return count;
  }, [errors]);

  function setValue(fieldId: string, locale: Locale, value: string): void {
    setDraft((previous) => ({
      ...previous,
      [fieldId]: { ...previous[fieldId], [locale]: value },
    }));
    setErrors((previous) => {
      const key = `${fieldId}:${locale}`;
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function setImage(fieldId: string, url: string): void {
    cleanup.track(draft[fieldId]?.id, url);
    setDraft((previous) => ({ ...previous, [fieldId]: { id: url, en: url } }));
  }

  async function submit(): Promise<void> {
    const sent = changes;
    if (sent.length === 0) return;
    setErrors({});
    try {
      await save.mutateAsync({ key: section.key, fields: sent });
      void cleanup.commit(imageFields.map((field) => draft[field.id]?.id));
      setSaved((previous) => {
        const next = { ...previous };
        for (const field of sent) next[field.id] = field.values;
        return next;
      });
      toast.success(`${section.label} disimpan, ${sent.length} medan berubah.`);
    } catch (error) {
      const found = fieldErrors(error, CONTENT_ERROR);
      if (found.length > 0) {
        const next: Record<string, string> = {};
        for (const f of found) {
          const match = /^fields\.(\d+)\.values\.(id|en)$/.exec(f.field);
          const target = match ? sent[Number(match[1])] : undefined;
          if (target && match) next[`${target.id}:${match[2]}`] = f.message;
        }
        setErrors(next);
        toast.error("Ada isian yang belum benar. Periksa medan yang ditandai.");
        return;
      }
      toast.error(
        errorSentence(error, "Isi situs belum tersimpan. Coba lagi."),
      );
    }
  }

  function renderFields(locale: Locale) {
    return textFields.map((field) => {
      const id = `content-${field.id}-${locale}`;
      const value = draft[field.id]?.[locale] ?? "";
      const error = errors[`${field.id}:${locale}`];
      const hintId = `${id}-hint`;
      const errorId = `${id}-error`;
      const described = [hintId, error ? errorId : null]
        .filter(Boolean)
        .join(" ");
      const common = {
        id,
        value,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": described,
        onChange: (event: { target: { value: string } }) =>
          setValue(field.id, locale, event.target.value),
      };

      return (
        <div className="adm-field adm-content-field" key={id}>
          <label htmlFor={id}>{fieldLabel(field.key)}</label>
          {field.kind === "text" ? (
            <input className="adm-input" {...common} />
          ) : (
            <textarea
              className="adm-textarea"
              rows={field.kind === "list" ? 5 : 4}
              {...common}
            />
          )}
          <p className="adm-hint" id={hintId}>
            <code>{field.key}</code>
            {field.kind === "list" ? " · Satu butir per baris." : null}
          </p>
          {error ? (
            <p className="adm-error" id={errorId}>
              {error}
            </p>
          ) : null}
        </div>
      );
    });
  }

  const href = siteHref(section.key);
  const archived = pageOf(section.key) === "archive";

  return (
    <section
      className="adm-card adm-content-editor"
      aria-labelledby="content-editor-title"
    >
      <div className="adm-card-head">
        <div>
          <h2 id="content-editor-title">
            {section.label}
            {archived ? (
              <span className="adm-badge" data-tone="muted">
                Tidak tampil
              </span>
            ) : null}
          </h2>
          <p>
            {archived
              ? "Seksi ini belum dipetakan ke halaman situs mana pun, jadi isinya tidak tampil."
              : `${section.fields.length} medan, dua bahasa.`}
          </p>
        </div>
        {href ? (
          <div className="adm-card-actions">
            <a
              className="adm-btn"
              data-variant="ghost"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={15} aria-hidden="true" />
              Lihat di situs
              <span className="adm-sr"> (tab baru)</span>
            </a>
          </div>
        ) : null}
      </div>

      <div className="adm-card-body">
        {section.fields.length === 0 ? (
          <EmptyState compact illustration="clipboard" title="Seksi ini belum punya medan" />
        ) : (
          <LocaleTabs
            id={<>{renderFields("id")}</>}
            en={<>{renderFields("en")}</>}
            errorCounts={errorCounts}
            shared={
              imageFields.length > 0 ? (
                <>
                  {imageFields.map((field) => (
                    <MediaUploadField
                      key={field.id}
                      label={fieldLabel(field.key)}
                      hint="Berlaku untuk kedua bahasa."
                      value={draft[field.id]?.id || null}
                      onChange={(url) => setImage(field.id, url ?? "")}
                    />
                  ))}
                </>
              ) : undefined
            }
            sharedLabel="Gambar, berlaku untuk dua bahasa"
          />
        )}
      </div>

      <SaveBar
        dirty={dirty}
        saving={save.isPending}
        onSave={() => void submit()}
        onReset={() => {
          void cleanup.discard();
          setDraft(saved);
          setErrors({});
        }}
        label="Simpan seksi"
        status={
          dirty
            ? `${changes.length} medan berubah, belum disimpan.`
            : "Semua perubahan di seksi ini tersimpan."
        }
      />
    </section>
  );
}
