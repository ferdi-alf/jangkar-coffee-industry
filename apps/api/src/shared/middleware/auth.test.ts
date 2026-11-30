import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";

import { requirePermission, type AuthUser } from "./auth.js";

function fakeRes() {
  const res = {
    locals: { requestId: "uji" } as Record<string, unknown>,
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      res.body = payload;
      return res;
    },
    setHeader() {
      return res;
    },
  };
  return res;
}

function run(user: AuthUser | undefined, key: Parameters<typeof requirePermission>[0]) {
  const req = { user, headers: {} } as unknown as Request;
  const res = fakeRes();
  const next = vi.fn() as unknown as NextFunction;
  requirePermission(key)(req, res as unknown as Response, next);
  return { res, next: next as unknown as ReturnType<typeof vi.fn> };
}

const staff: AuthUser = { id: "u1", email: "staff@contoh.com", name: "Staff", role: "staff" };
const owner: AuthUser = { id: "u2", email: "owner@contoh.com", name: "Owner", role: "owner" };

describe("requirePermission", () => {
  it("tanpa sesi menjawab 401, bukan 403", () => {
    const { res, next } = run(undefined, "site-dashboard.view");
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("staff tanpa permission ditolak 403", () => {
    const { res, next } = run(staff, "users.manage");
    expect(res.statusCode).toBe(403);
    expect(res.body).toMatchObject({ success: false, error: { code: "FORBIDDEN" } });
    expect(next).not.toHaveBeenCalled();
  });

  it("staff dengan permission diteruskan", () => {
    const { next } = run(staff, "menu-products.toggle-sold-out");
    expect(next).toHaveBeenCalledOnce();
  });

  it("owner diteruskan untuk permission BI", () => {
    const { next } = run(owner, "bi-summary.view");
    expect(next).toHaveBeenCalledOnce();
  });
});
