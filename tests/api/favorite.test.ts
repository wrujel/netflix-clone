// @vitest-environment node
import type { NextApiRequest, NextApiResponse } from "next";
import { createMocks, type RequestMethod } from "node-mocks-http";
import { beforeEach, describe, expect, it, vi } from "vitest";

import handler from "../../pages/api/favorite";
import { account, ada, kid, viewer } from "../helpers/viewer";

const { serverAuth, findUnique, update } = vi.hoisted(() => ({
  serverAuth: vi.fn(),
  findUnique: vi.fn(),
  update: vi.fn(),
}));

vi.mock("../../libs/serverAuth", () => ({ default: serverAuth }));
vi.mock("../../libs/prismadb", () => ({
  default: { movie: { findUnique }, user: { update } },
}));

const mocks = (method: RequestMethod, body?: Record<string, unknown>) =>
  createMocks<NextApiRequest, NextApiResponse>({ method, body });

describe("/api/favorite", () => {
  beforeEach(() => {
    serverAuth.mockReset();
    findUnique.mockReset();
    update.mockReset();
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  it("adds the movie to the list of the account's own profile", async () => {
    serverAuth.mockResolvedValueOnce({ user: account(), profile: ada });
    findUnique.mockResolvedValueOnce({ id: "m9" });
    update.mockResolvedValueOnce(account({ favoriteIds: ["m1", "m9"] }));
    const { req, res } = mocks("POST", { movieId: "m9" });

    await handler(req, res);

    expect(findUnique).toHaveBeenCalledWith({ where: { id: "m9" } });
    expect(update).toHaveBeenCalledExactlyOnceWith({
      where: { id: "u1" },
      data: { favoriteIds: { push: "m9" } },
    });
    expect(res._getStatusCode()).toBe(200);
    const now = { ...ada, favoriteIds: ["m1", "m9"] };
    expect(res._getJSONData()).toEqual(
      viewer({ profile: now, profiles: [now, kid] }),
    );
  });

  it("adds it to nobody else's list when another profile is watching", async () => {
    serverAuth.mockResolvedValueOnce({ user: account(), profile: kid });
    findUnique.mockResolvedValueOnce({ id: "m9" });
    update.mockResolvedValueOnce(account());
    const { req, res } = mocks("POST", { movieId: "m9" });

    await handler(req, res);

    expect(update).toHaveBeenCalledExactlyOnceWith({
      where: { id: "u1" },
      data: {
        profiles: {
          updateMany: {
            where: { id: "p2" },
            data: { favoriteIds: { push: "m9" } },
          },
        },
      },
    });
    expect(res._getJSONData()).toMatchObject({ profile: kid });
  });

  it("removes the movie from the list of whoever is watching", async () => {
    serverAuth.mockResolvedValueOnce({ user: account(), profile: kid });
    findUnique.mockResolvedValueOnce({ id: "m2" });
    const now = { ...kid, favoriteIds: ["m3"] };
    update.mockResolvedValueOnce(account({ profiles: [now] }));
    const { req, res } = mocks("PATCH", { movieId: "m2" });

    await handler(req, res);

    expect(update).toHaveBeenCalledExactlyOnceWith({
      where: { id: "u1" },
      data: {
        profiles: {
          updateMany: {
            where: { id: "p2" },
            data: { favoriteIds: { set: ["m3"] } },
          },
        },
      },
    });
    expect(res._getStatusCode()).toBe(200);
    expect(res._getJSONData()).toMatchObject({ profile: now });
  });

  it.each(["POST", "PATCH"] as const)(
    "%s answers 500 for an unknown movie id",
    async (method) => {
      serverAuth.mockResolvedValueOnce({ user: account(), profile: ada });
      findUnique.mockResolvedValueOnce(null);
      const { req, res } = mocks(method, { movieId: "nope" });

      await handler(req, res);

      expect(update).not.toHaveBeenCalled();
      expect(res._getStatusCode()).toBe(500);
    },
  );

  it("rejects any other method", async () => {
    const { req, res } = mocks("GET");

    await handler(req, res);

    expect(res._getStatusCode()).toBe(405);
    expect(serverAuth).not.toHaveBeenCalled();
  });
});
