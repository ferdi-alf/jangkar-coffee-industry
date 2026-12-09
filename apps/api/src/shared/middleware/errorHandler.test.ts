import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";

import { requestId } from "../contracts/envelope.js";

import { errorHandler } from "./errorHandler.js";

function appThatThrows(err: unknown) {
  const app = express();
  app.use(express.json());
  app.use(requestId);
  app.post("/products/:id", () => {
    throw err;
  });
  app.use(errorHandler);
  return app;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("errorHandler", () => {
  it("di produksi mencatat satu baris JSON tanpa badan, cookie, header, query, atau IP", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const res = await request(appThatThrows(new TypeError("kolom x tidak ada")))
      .post("/products/abc?token=rahasia-query")
      .set("Cookie", "jangkar_session=rahasia-cookie")
      .set("X-Forwarded-For", "203.0.113.9")
      .send({ password: "rahasia-badan" });

    expect(log).toHaveBeenCalledTimes(1);
    const line = String(log.mock.calls[0]?.[0]);
    expect(line).not.toContain("\n");
    expect(JSON.parse(line)).toEqual({
      level: "error",
      requestId: res.body.meta.requestId,
      method: "POST",
      path: "/products/abc",
      name: "TypeError",
      message: "kolom x tidak ada",
    });
    for (const secret of ["rahasia-query", "rahasia-cookie", "rahasia-badan", "203.0.113.9"]) {
      expect(line).not.toContain(secret);
    }
  });

  it("respons ke klien tidak berubah: pesan asli disembunyikan di produksi", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const res = await request(appThatThrows(new Error("detail internal"))).post("/products/abc");

    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Terjadi galat di server." },
    });
    expect(JSON.stringify(res.body)).not.toContain("detail internal");
  });

  it("nilai bukan Error tidak ikut dicetak ke log", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await request(appThatThrows({ password: "rahasia-objek" })).post("/products/abc");

    const line = String(log.mock.calls[0]?.[0]);
    expect(JSON.parse(line)).toMatchObject({ name: "object", message: "Nilai bukan Error dilempar." });
    expect(line).not.toContain("rahasia-objek");
  });
});
