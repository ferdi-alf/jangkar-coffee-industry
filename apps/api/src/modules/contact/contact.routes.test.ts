import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* Basis data palsu: yang diuji adalah apakah handler MENYIMPAN atau tidak, bukan Supabase. */
const insert = vi.fn(async () => ({ error: null }));
vi.mock("../../shared/db/supabase.js", () => ({
  getSupabase: () => ({ from: () => ({ insert }) }),
}));

/* Batas laju memakai memori modul, jadi setiap uji memuat router baru supaya hitungannya mulai dari nol. */
let contactRouter: express.Router;

function app() {
  const server = express();
  server.use(express.json());
  server.use(cookieParser());
  server.use("/contact", contactRouter);
  return server;
}

const TOKEN = "token-uji-csrf";
const valid = { name: "Rina", email: "rina@contoh.com", message: "Saya ingin memesan biji robusta." };

function send(server: express.Express, body: Record<string, unknown>) {
  return request(server)
    .post("/contact")
    .set("Cookie", `jangkar_csrf=${TOKEN}`)
    .set("X-CSRF-Token", TOKEN)
    .send(body);
}

describe("POST /contact, honeypot (F-06 K20)", () => {
  beforeEach(async () => {
    insert.mockClear();
    vi.resetModules();
    ({ contactRouter } = await import("./contact.routes.js"));
  });

  it("honeypot kosong: pesan disimpan dan dijawab 201", async () => {
    const res = await send(app(), { ...valid, website: "" });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ received: true });
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it("tanpa medan honeypot: pesan tetap disimpan", async () => {
    const res = await send(app(), valid);
    expect(res.status).toBe(201);
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it("honeypot terisi: dijawab 201 yang sama tanpa menyimpan", async () => {
    const res = await send(app(), { ...valid, website: "https://spam.example" });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ received: true });
    expect(insert).not.toHaveBeenCalled();
  });

  it("honeypot terisi dengan isian lain salah: tetap 201, bot tidak belajar apa pun", async () => {
    const res = await send(app(), { name: "", email: "x", message: "", website: "spam" });
    expect(res.status).toBe(201);
    expect(insert).not.toHaveBeenCalled();
  });

  it("honeypot berisi spasi atau bukan string: tetap 201 tanpa menyimpan", async () => {
    for (const website of ["   ", 1]) {
      const res = await send(app(), { ...valid, website });
      expect(res.status).toBe(201);
    }
    expect(insert).not.toHaveBeenCalled();
  });

  it("isian salah tanpa honeypot: 422 dengan kode medan", async () => {
    const res = await send(app(), { ...valid, message: "pendek" });
    expect(res.status).toBe(422);
    expect(res.body.error.details).toContainEqual({ field: "message", message: "message.tooShort" });
    expect(insert).not.toHaveBeenCalled();
  });

  it("tanpa token CSRF: 403, honeypot tidak diperiksa lebih dulu", async () => {
    const res = await request(app()).post("/contact").send({ ...valid, website: "spam" });
    expect(res.status).toBe(403);
  });

  it("kiriman keenam dalam 10 menit dari satu IP: 429 RATE_LIMITED (K11)", async () => {
    const server = app();
    for (let i = 0; i < 5; i += 1) {
      expect((await send(server, valid)).status).toBe(201);
    }
    const res = await send(server, valid);
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe("RATE_LIMITED");
  });
});
