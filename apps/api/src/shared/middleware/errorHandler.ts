import type { NextFunction, Request, Response } from "express";

import { sendError } from "../contracts/envelope.js";

/** 404, memakai amplop yang sama seperti seluruh respons lain. */
export function notFound(_req: Request, res: Response): void {
  sendError(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}

/** Batas panjang pesan di log: pesan Postgres bisa memuat potongan query yang panjang. */
const MAX_LOG_MESSAGE = 500;

/**
 * Satu baris JSON per galat 500, di SEMUA lingkungan termasuk produksi (P4). Sebelumnya produksi
 * tidak mencatat apa pun, jadi galat yang dilaporkan pengguna lewat `requestId` tidak bisa dilacak.
 *
 * Yang dicatat sengaja sempit: id permintaan, metode, jalur TANPA query, nama dan pesan galat. Badan
 * permintaan, cookie, header, dan IP tidak pernah masuk: badan bisa memuat kata sandi dan isi pesan
 * kontak, query bisa memuat token, dan IP adalah data pribadi yang di tempat lain hanya disimpan
 * sebagai hash.
 */
export function errorLogLine(err: unknown, req: Request, res: Response): string {
  const isError = err instanceof Error;
  return JSON.stringify({
    level: "error",
    requestId: typeof res.locals.requestId === "string" ? res.locals.requestId : null,
    method: req.method,
    path: (req.originalUrl ?? req.url ?? "").split("?")[0],
    name: isError ? err.name : typeof err,
    message: isError ? err.message.slice(0, MAX_LOG_MESSAGE) : "Nilai bukan Error dilempar.",
  });
}

/**
 * Penangan galat terakhir. Express 5 meneruskan rejection async ke sini secara
 * otomatis, jadi route tidak perlu membungkus dengan try/catch sendiri.
 *
 * Di produksi pesan aslinya TIDAK diteruskan ke klien. Pesan galat Postgres dan
 * Node rutin memuat jalur berkas, nama kolom, dan potongan query, dan semuanya
 * itu peta gratis bagi penyerang. Pesannya hanya masuk log server.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const message = err instanceof Error ? err.message : "Internal Server Error";
  console.error(errorLogLine(err, req, res));
  // Jejak tumpukan lengkap hanya di luar produksi, untuk pengembang di mesinnya sendiri.
  if (process.env.NODE_ENV !== "production") console.error(err);
  sendError(
    res,
    500,
    "INTERNAL_ERROR",
    process.env.NODE_ENV === "production" ? "Terjadi galat di server." : message,
  );
}
