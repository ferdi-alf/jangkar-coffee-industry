import request from "supertest";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createApp } from "./app.js";

/**
 * Uji rute yang tidak menyentuh basis data. Rute yang membaca Supabase menunggu basis data uji
 * sendiri (stack profile: Postgres yang dinyalakan oleh uji), yang datang bersama fitur BI pertama;
 * uji ini tidak boleh pernah memanggil proyek produksi.
 */
let app: ReturnType<typeof createApp>;

beforeAll(() => {
  vi.stubEnv("SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
  app = createApp();
});

describe("API", () => {
  it("GET /health menjawab dengan amplop tetap", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: { service: "@jangkar/api" } });
    expect(res.body.meta.requestId).toEqual(expect.any(String));
  });

  it("GET /auth/me tanpa cookie sesi menjawab 401, sebelum memeriksa basis data", async () => {
    const res = await request(app).get("/auth/me");
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ success: false, error: { code: "UNAUTHENTICATED" } });
  });

  it("rute yang tidak ada menjawab 404 dengan amplop galat", async () => {
    const res = await request(app).get("/tidak-ada");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
