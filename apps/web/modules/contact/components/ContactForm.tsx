"use client";

import { useId, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";

import type { Dictionary } from "@/i18n/dictionaries/id";

/**
 * Form pesan halaman Kontak (F-06 U6): nama, email, pesan, dan satu honeypot.
 *
 * Dipindah dari `modules/home/components` (seksi Arus yang sudah dihapus). Memakai `react-hook-form`
 * yang sudah terpasang, tanpa zod di klien: menambah paket ke bundle klien untuk tiga medan tidak
 * sepadan. Batas panjangnya SAMA PERSIS dengan skema zod di apps/api; validasi di sini untuk
 * kenyamanan, yang di server yang mengikat.
 *
 * CSRF: token diambil dari `GET /csrf` SAAT KIRIM, bukan saat halaman dimuat, supaya halaman statis
 * tidak menembak API untuk pengunjung yang tidak pernah mengisi form. Lalu dikirim lewat header
 * `X-CSRF-Token`, double submit dengan cookie httpOnly.
 *
 * Galat:
 *   - klien: teks di bawah medan, `aria-invalid` dan `aria-describedby`, fokus ke medan galat pertama
 *     (`shouldFocusError`), tanpa permintaan jaringan (K9);
 *   - 422: kode medan dari server (`message.tooShort`, ...) dipetakan ke kamus dan ditaruh di medannya;
 *     pesan server tidak pernah ditampilkan mentah;
 *   - 429: `rateLimited`; lainnya (403, 502, 503, jaringan): `failure` dengan tautan WhatsApp (K10, K11).
 *   Isian TIDAK dikosongkan saat gagal; hanya sukses yang mengosongkan form.
 *
 * Honeypot `website` (T11): di luar layar lewat CSS, `aria-hidden`, `tabIndex={-1}`, jadi manusia
 * dengan mouse, papan ketik, atau pembaca layar tidak pernah menjangkaunya. Bot yang mengisinya dijawab
 * 201 oleh server tanpa disimpan.
 */
type Values = { name: string; email: string; message: string; website: string };
type Field = Exclude<keyof Values, "website">;
type Status = "idle" | "sending" | "sent" | "failed" | "limited";
type FormCopy = Dictionary["contacts"]["form"];

/* Same-origin lewat proksi Next, sama seperti panel. Lihat next.config.ts. */
const API = "/api";

/** Kode galat server ke kalimat kamus. Kode yang tidak dikenal jatuh ke galat wajib isi medannya. */
function serverError(copy: FormCopy, code: string): string | null {
  const e = copy.errors;
  const map: Record<string, string> = {
    "name.required": e.nameRequired,
    "name.tooLong": e.nameTooLong,
    "email.required": e.emailRequired,
    "email.invalid": e.emailInvalid,
    "email.tooLong": e.emailInvalid,
    "message.required": e.messageRequired,
    "message.tooShort": e.messageTooShort,
    "message.tooLong": e.messageTooLong,
  };
  return map[code] ?? null;
}

const FIELDS: Field[] = ["name", "email", "message"];

export function ContactForm({ copy, whatsappHref }: { copy: FormCopy; whatsappHref: string | null }) {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<Values>({
    mode: "onBlur",
    shouldFocusError: true,
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  const fieldId = (name: Field) => `${uid}-${name}`;
  const errorId = (name: Field) => `${uid}-${name}-error`;

  /** Menaruh galat 422 di medannya; mengembalikan true bila ada yang ditaruh. */
  const placeServerErrors = (details: unknown): boolean => {
    if (!Array.isArray(details)) return false;
    let first: Field | null = null;
    for (const detail of details as { field?: unknown; message?: unknown }[]) {
      const field = typeof detail.field === "string" ? (detail.field as Field) : null;
      if (!field || !FIELDS.includes(field) || typeof detail.message !== "string") continue;
      const text = serverError(copy, detail.message);
      if (!text) continue;
      setError(field as FieldPath<Values>, { type: "server", message: text });
      first ??= field;
    }
    if (first) setFocus(first);
    return first !== null;
  };

  const onSubmit = async (values: Values) => {
    setStatus("sending");
    try {
      const ticket = await fetch(`${API}/csrf`, { credentials: "include" });
      if (!ticket.ok) throw new Error("csrf");
      const { data } = (await ticket.json()) as { data: { token: string } };

      const res = await fetch(`${API}/contact`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": data.token },
        body: JSON.stringify(values),
      });

      if (res.status === 429) {
        setStatus("limited");
        return;
      }
      if (res.status === 422) {
        const body = (await res.json().catch(() => null)) as { error?: { details?: unknown } } | null;
        if (placeServerErrors(body?.error?.details)) {
          setStatus("idle");
          return;
        }
      }
      if (!res.ok) throw new Error(String(res.status));

      reset();
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  const message =
    status === "sent" ? copy.success : status === "limited" ? copy.rateLimited : status === "failed" ? copy.failure : "";

  return (
    <form className="ct-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="ct-form-row">
        <div className="ct-field">
          <label htmlFor={fieldId("name")}>{copy.name}</label>
          <input
            id={fieldId("name")}
            type="text"
            autoComplete="name"
            placeholder={copy.namePlaceholder}
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? errorId("name") : undefined}
            {...register("name", {
              validate: (v) => v.trim().length > 0 || copy.errors.nameRequired,
              maxLength: { value: 80, message: copy.errors.nameTooLong },
            })}
          />
          {errors.name ? (
            <p className="ct-error" id={errorId("name")}>
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="ct-field">
          <label htmlFor={fieldId("email")}>{copy.email}</label>
          <input
            id={fieldId("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={copy.emailPlaceholder}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? errorId("email") : undefined}
            {...register("email", {
              required: copy.errors.emailRequired,
              maxLength: { value: 160, message: copy.errors.emailInvalid },
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: copy.errors.emailInvalid },
            })}
          />
          {errors.email ? (
            <p className="ct-error" id={errorId("email")}>
              {errors.email.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="ct-field">
        <label htmlFor={fieldId("message")}>{copy.message}</label>
        <textarea
          id={fieldId("message")}
          rows={6}
          placeholder={copy.messagePlaceholder}
          aria-invalid={errors.message ? "true" : undefined}
          aria-describedby={errors.message ? errorId("message") : undefined}
          {...register("message", {
            validate: (v) => {
              const n = v.trim().length;
              if (n === 0) return copy.errors.messageRequired;
              if (n < 10) return copy.errors.messageTooShort;
              if (n > 2000) return copy.errors.messageTooLong;
              return true;
            },
          })}
        />
        {errors.message ? (
          <p className="ct-error" id={errorId("message")}>
            {errors.message.message}
          </p>
        ) : null}
      </div>

      {/* Honeypot: bukan untuk manusia. Di luar layar, tidak terjangkau Tab, tidak ada di pohon aksesibilitas. */}
      <div className="ct-trap" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>{copy.website}</label>
        <input id={`${uid}-website`} type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="ct-form-actions">
        <button className="aa-btn ct-submit" type="submit" disabled={status === "sending"} data-check="primary-action">
          {status === "sending" ? copy.sending : copy.submit}
        </button>
        {/* Selalu ada di DOM, jadi pembaca layar mengumumkan isinya begitu terisi. */}
        <p className="ct-status" data-status={status} role="status" aria-live="polite">
          {message}
          {status === "failed" && whatsappHref ? (
            <>
              {" "}
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </>
          ) : null}
        </p>
      </div>
      <p className="ct-privacy">{copy.privacy}</p>
    </form>
  );
}
