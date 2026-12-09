import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { requestId } from "../../shared/contracts/envelope.js";

import { healthRouter } from "./health.routes.js";

/* Tidak ada basis data sungguhan: klien dan repository ditiru, jadi uji ini tidak
   pernah memanggil proyek produksi. */
const { state, pingDatabase } = vi.hoisted(() => ({
  state: { client: {} as object | null },
  pingDatabase: vi.fn(async () => undefined),
}));

vi.mock("../../shared/db/supabase.js", () => ({ getSupabase: () => state.client }));
vi.mock("./health.repository.js", () => ({ pingDatabase }));

function app() {
  const a = express();
  a.use(requestId);
  a.use("/health", healthRouter);
  return a;
}

beforeEach(() => {
  state.client = {};
  pingDatabase.mockReset();
  pingDatabase.mockResolvedValue(undefined);
});

describe("GET /health/ready", () => {
  it("200 dengan amplop biasa bila basis data terjangkau", async () => {
    const res = await request(app()).get("/health/ready");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: { database: "ok" } });
    expect(res.body.meta.requestId).toEqual(expect.any(String));
    expect(pingDatabase).toHaveBeenCalledWith(state.client);
  });

  it("503 DB_UNAVAILABLE bila klien belum dikonfigurasi, tanpa mencoba kueri", async () => {
    state.client = null;
    const res = await request(app()).get("/health/ready");
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ success: false, error: { code: "DB_UNAVAILABLE" } });
    expect(pingDatabase).not.toHaveBeenCalled();
  });

  it("503 DB_UNAVAILABLE bila kueri gagal, tanpa membocorkan pesan basis data", async () => {
    pingDatabase.mockRejectedValue(new Error('relation "site_seo" does not exist'));
    const res = await request(app()).get("/health/ready");
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ success: false, error: { code: "DB_UNAVAILABLE" } });
    expect(JSON.stringify(res.body)).not.toContain("site_seo");
  });
});

describe("GET /health", () => {
  it("tetap tanpa basis data", async () => {
    state.client = null;
    const res = await request(app()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: { service: "@jangkar/api" } });
    expect(pingDatabase).not.toHaveBeenCalled();
  });
});

describe("batas laju /health/ready", () => {
  it("permintaan ke-31 dalam satu menit dijawab 429, /health tidak ikut dibatasi", async () => {
    // Modul segar: limiter hidup di memori modul, dan uji di atas sudah memakai kuotanya.
    vi.resetModules();
    const fresh = await import("./health.routes.js");
    const a = express();
    a.use(requestId);
    a.use("/health", fresh.healthRouter);
    for (let i = 0; i < 30; i++) {
      expect((await request(a).get("/health/ready")).status).toBe(200);
    }
    expect((await request(a).get("/health/ready")).status).toBe(429);
    expect((await request(a).get("/health")).status).toBe(200);
  });
});
