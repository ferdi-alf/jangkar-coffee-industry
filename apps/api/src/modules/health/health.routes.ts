import { Router } from "express";

import { sendData, sendError } from "../../shared/contracts/envelope.js";
import { getSupabase } from "../../shared/db/supabase.js";
import { readyLimiter } from "../../shared/middleware/rateLimit.js";

import { pingDatabase } from "./health.repository.js";

export const healthRouter: Router = Router();

/* Memakai amplop yang sama seperti seluruh endpoint lain. Sebelumnya ia
   mengembalikan `{ ok: true, ... }`, bentuk sendiri yang tidak ada di contract
   PROJECT-SPEC dan memaksa klien menangani dua bentuk respons.

   `/health` sengaja TIDAK menyentuh basis data: ia menjawab "proses hidup", dan
   harus tetap menjawab di mesin tanpa kredensial. */
healthRouter.get("/", (_req, res) => {
  sendData(res, 200, {
    service: "@jangkar/api",
    env: process.env.NODE_ENV ?? "development",
  });
});

/* `/health/ready` menjawab "bisa melayani data" (P5): satu select ringan ke basis
   data. Klien tanpa kredensial dan kueri yang gagal sama-sama 503
   `DB_UNAVAILABLE`, karena bagi pemeriksa hari rilis keduanya berarti hal yang
   sama: situs akan jatuh ke cadangan. Pesan galat basis data tidak dikirim. */
healthRouter.get("/ready", readyLimiter, async (_req, res) => {
  const supabase = getSupabase();
  if (!supabase) {
    sendError(res, 503, "DB_UNAVAILABLE", "Basis data belum dikonfigurasi.");
    return;
  }
  try {
    await pingDatabase(supabase);
  } catch {
    sendError(res, 503, "DB_UNAVAILABLE", "Basis data tidak dapat dijangkau.");
    return;
  }
  sendData(res, 200, { service: "@jangkar/api", database: "ok" });
});
