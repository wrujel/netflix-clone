// @vitest-environment node
import type { NextApiRequest, NextApiResponse } from "next";
import { createMocks, type RequestMethod } from "node-mocks-http";
import { beforeEach, describe, expect, it, vi } from "vitest";

import handler from "../../pages/api/random";

const { serverAuth, findMany } = vi.hoisted(() => ({
  serverAuth: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock("../../libs/serverAuth", () => ({ default: serverAuth }));
vi.mock("../../libs/prismadb", () => ({ default: { movie: { findMany } } }));

const mocks = (method: RequestMethod) =>
  createMocks<NextApiRequest, NextApiResponse>({ method });

describe("GET /api/random", () => {
  beforeEach(() => {
    serverAuth.mockReset();
    findMany.mockReset();
  });

  it("returns one of the featured titles at random", async () => {
    const featured = [{ id: "m1" }, { id: "m2" }, { id: "m3" }, { id: "m4" }];
    serverAuth.mockResolvedValueOnce({ user: { id: "u1" } });
    findMany.mockResolvedValueOnce(featured);
    vi.spyOn(Math, "random").mockReturnValue(0.75);
    const { req, res } = mocks("GET");

    await handler(req, res);

    expect(findMany).toHaveBeenCalledExactlyOnceWith({
      where: { featured: true },
    });
    expect(res._getStatusCode()).toBe(200);
    expect(res._getJSONData()).toEqual({ id: "m4" });
  });

  it("falls back to any title it can play itself", async () => {
    const film = { id: "m2", videoUrl: "https://example.test/film.mp4" };
    serverAuth.mockResolvedValueOnce({ user: { id: "u1" } });
    findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: "m1", videoUrl: "https://youtu.be/abc" },
        film,
      ]);
    const { req, res } = mocks("GET");

    await handler(req, res);

    expect(res._getJSONData()).toEqual(film);
  });

  it("answers 404 when nothing can go on the billboard", async () => {
    serverAuth.mockResolvedValueOnce({ user: { id: "u1" } });
    findMany.mockResolvedValue([]);
    const { req, res } = mocks("GET");

    await handler(req, res);

    expect(res._getStatusCode()).toBe(404);
  });

  it("rejects anything other than GET", async () => {
    const { req, res } = mocks("PUT");

    await handler(req, res);

    expect(res._getStatusCode()).toBe(405);
    expect(serverAuth).not.toHaveBeenCalled();
  });

  it("answers 400 when the caller is not authenticated", async () => {
    serverAuth.mockRejectedValueOnce(new Error("Not authenticated"));
    const { req, res } = mocks("GET");

    await handler(req, res);

    expect(res._getStatusCode()).toBe(400);
  });
});
