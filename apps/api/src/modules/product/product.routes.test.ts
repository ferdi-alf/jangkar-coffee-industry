import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* Tidak ada basis data sungguhan di berkas ini. Klien Supabase ditiru penuh:
   auth.getUser dan tabel admin_user menjawab dari variabel `session`, dan
   service produk ditiru supaya tidak ada tulis yang lolos ke Supabase mana pun. */
let session: { id: string; role: "owner" | "staff" } = { id: "u-staff", role: "staff" };

vi.mock("../../shared/db/supabase.js", () => ({
  getSupabase: () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: session.id } }, error: null }),
    },
    from: (table: string) => {
      if (table !== "admin_user") throw new Error(`tabel tak terduga dalam uji: ${table}`);
      const chain = {
        select: () => chain,
        eq: () => chain,
        maybeSingle: async () => ({
          data: {
            user_id: session.id,
            email: `${session.role}@contoh.com`,
            name: session.role,
            role: session.role,
            is_active: true,
          },
          error: null,
        }),
      };
      return chain;
    },
  }),
}));

const { createProduct, updateProduct, deleteProduct, setSoldOut, setChannels } = vi.hoisted(() => ({
  createProduct: vi.fn(async () => ({ id: "p-baru" })),
  updateProduct: vi.fn(async () => undefined),
  deleteProduct: vi.fn(async () => undefined),
  setSoldOut: vi.fn(async () => undefined),
  setChannels: vi.fn(async () => undefined),
}));

vi.mock("./product.service.js", () => {
  class NotFound extends Error {}
  return {
    NotFound,
    createProduct,
    updateProduct,
    deleteProduct,
    setSoldOut,
    setChannels,
    listProducts: vi.fn(),
    getProduct: vi.fn(),
  };
});

/* Jaring kedua: bila service ikut tertiru tetapi repository terimpor, tulisnya tetap tidak sampai. */
vi.mock("./product.repository.js", () => ({}));

const TOKEN = "token-uji-csrf";
const ID = "11111111-1111-4111-8111-111111111111";
const validProduct = {
  sku: "SKU-UJI-1",
  translations: {
    id: { title: "Kopi Uji" },
    en: { title: "Test Coffee" },
  },
};

let productRouter: express.Router;

function app() {
  const server = express();
  server.use(express.json());
  server.use(cookieParser());
  server.use("/products", productRouter);
  return server;
}

function as(method: "post" | "patch" | "delete", path: string) {
  const agent = request(app());
  return agent[method](path)
    .set("Cookie", [`jangkar_at=sesi-uji`, `jangkar_csrf=${TOKEN}`])
    .set("X-CSRF-Token", TOKEN);
}

describe("peran pada rute tulis produk (F-10 K26)", () => {
  beforeEach(async () => {
    createProduct.mockClear();
    updateProduct.mockClear();
    deleteProduct.mockClear();
    setSoldOut.mockClear();
    setChannels.mockClear();
    vi.resetModules();
    ({ productRouter } = await import("./product.routes.js"));
  });

  describe("sesi staff", () => {
    beforeEach(() => {
      session = { id: "u-staff", role: "staff" };
    });

    it("POST /products: 403 FORBIDDEN, repository tulis tidak dipanggil", async () => {
      const res = await as("post", "/products").send(validProduct);
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("FORBIDDEN");
      expect(createProduct).not.toHaveBeenCalled();
    });

    it("PATCH /products/:id: 403 FORBIDDEN, repository tulis tidak dipanggil", async () => {
      const res = await as("patch", `/products/${ID}`).send({ sku: "SKU-BARU" });
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("FORBIDDEN");
      expect(updateProduct).not.toHaveBeenCalled();
    });

    it("DELETE /products/:id: 403 FORBIDDEN, repository tulis tidak dipanggil", async () => {
      const res = await as("delete", `/products/${ID}`);
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("FORBIDDEN");
      expect(deleteProduct).not.toHaveBeenCalled();
    });

    it("PATCH /products/:id/sold-out: lolos pagar peran, 200", async () => {
      const res = await as("patch", `/products/${ID}/sold-out`).send({ isSoldOut: true });
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual({ id: ID, isSoldOut: true });
      expect(setSoldOut).toHaveBeenCalledTimes(1);
    });

    it("PATCH /products/:id/channels: lolos pagar peran, 200", async () => {
      const channels = [{ channel: "keliling", available: true }];
      const res = await as("patch", `/products/${ID}/channels`).send({ channels });
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual({ id: ID, channels });
      expect(setChannels).toHaveBeenCalledTimes(1);
    });
  });

  describe("sesi owner (pembanding)", () => {
    beforeEach(() => {
      session = { id: "u-owner", role: "owner" };
    });

    it("POST /products: lolos pagar peran, 201", async () => {
      const res = await as("post", "/products").send(validProduct);
      expect(res.status).toBe(201);
      expect(createProduct).toHaveBeenCalledTimes(1);
    });
  });
});
