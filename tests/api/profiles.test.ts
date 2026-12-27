// @vitest-environment node
import type { NextApiRequest, NextApiResponse } from "next";
import { createMocks, type RequestMethod } from "node-mocks-http";
import { beforeEach, describe, expect, it, vi } from "vitest";

import oneProfile from "../../pages/api/profiles/[profileId]";
import profiles from "../../pages/api/profiles/index";
import { account, ada, kid, viewer } from "../helpers/viewer";

const { serverAuth, update } = vi.hoisted(() => ({
  serverAuth: vi.fn(),
  update: vi.fn(),
}));

vi.mock("../../libs/serverAuth", () => ({ default: serverAuth }));
vi.mock("../../libs/prismadb", () => ({ default: { user: { update } } }));

const call = async (
  method: RequestMethod,
  body?: Record<string, unknown>,
  profileId?: string,
) => {
  const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
    method,
    body,
    query: profileId ? { profileId } : {},
  });
  await (profileId ? oneProfile : profiles)(req, res);
  return res;
};

const signedIn = (user = account(), profile = ada) =>
  serverAuth.mockResolvedValueOnce({ user, profile });

const INPUT = { name: "Grace", avatar: "red" };

describe("/api/profiles", () => {
  beforeEach(() => {
    serverAuth.mockReset();
    update.mockReset();
    update.mockResolvedValue(account());
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  describe("adding one", () => {
    it("stores it in the account with an empty list", async () => {
      signedIn();

      const res = await call("POST", { ...INPUT, name: "  Grace ", id: "u1" });

      expect(update).toHaveBeenCalledExactlyOnceWith({
        where: { id: "u1" },
        data: {
          profiles: {
            push: {
              id: expect.stringMatching(/^[\da-f-]{36}$/),
              name: "Grace",
              avatar: "red",
              favoriteIds: [],
            },
          },
        },
      });
      expect(res._getStatusCode()).toBe(200);
      expect(res._getJSONData()).toEqual(viewer());
    });

    it("stops at five", async () => {
      signedIn(
        account({
          profiles: ["p2", "p3", "p4", "p5"].map((id) => ({ ...kid, id })),
        }),
      );

      expect((await call("POST", INPUT))._getStatusCode()).toBe(409);
      expect(update).not.toHaveBeenCalled();
    });

    it.each([
      ["no name", { avatar: "red" }],
      ["a blank name", { name: "  ", avatar: "red" }],
      ["a very long name", { name: "x".repeat(41), avatar: "red" }],
      ["an unknown picture", { name: "Grace", avatar: "toString" }],
      ["no picture", { name: "Grace" }],
      ["nothing", undefined],
    ])("refuses %s", async (_, body) => {
      signedIn();

      expect((await call("POST", body))._getStatusCode()).toBe(422);
      expect(update).not.toHaveBeenCalled();
    });
  });

  describe("changing one", () => {
    it("renames another profile and nothing else", async () => {
      signedIn();

      const res = await call("PATCH", INPUT, "p2");

      expect(update).toHaveBeenCalledExactlyOnceWith({
        where: { id: "u1" },
        data: {
          profiles: { updateMany: { where: { id: "p2" }, data: INPUT } },
        },
      });
      expect(res._getJSONData()).toEqual(viewer());
    });

    it("renames the account's own profile", async () => {
      signedIn();

      await call("PATCH", INPUT, "u1");

      expect(update).toHaveBeenCalledExactlyOnceWith({
        where: { id: "u1" },
        data: INPUT,
      });
    });

    it("refuses a name that can't be saved", async () => {
      signedIn();

      const res = await call("PATCH", { ...INPUT, name: "" }, "p2");

      expect(res._getStatusCode()).toBe(422);
      expect(update).not.toHaveBeenCalled();
    });
  });

  describe("deleting one", () => {
    it("removes it, and the first profile takes over if it was watching", async () => {
      signedIn(account(), kid);
      update.mockResolvedValueOnce(account({ profiles: [] }));

      const res = await call("DELETE", undefined, "p2");

      expect(update).toHaveBeenCalledExactlyOnceWith({
        where: { id: "u1" },
        data: { profiles: { deleteMany: { where: { id: "p2" } } } },
      });
      expect(res._getJSONData()).toEqual(viewer({ profiles: [ada] }));
    });

    it("never removes the account's own profile", async () => {
      signedIn();

      const res = await call("DELETE", undefined, "u1");

      expect(res._getStatusCode()).toBe(403);
      expect(update).not.toHaveBeenCalled();
    });
  });

  it.each(["PATCH", "DELETE"] as const)(
    "%s can't reach a profile of another account",
    async (method) => {
      signedIn();

      const res = await call(method, INPUT, "someone-elses");

      expect(res._getStatusCode()).toBe(404);
      expect(update).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["POST", undefined],
    ["PATCH", "p2"],
    ["DELETE", "p2"],
  ] as const)("%s leaves the shared guest account alone", async (method, id) => {
    signedIn(account({ email: "guest@example.com" }));

    expect((await call(method, INPUT, id))._getStatusCode()).toBe(403);
    expect(update).not.toHaveBeenCalled();
  });

  it.each([
    ["POST", undefined],
    ["PATCH", "p2"],
  ] as const)("%s answers 500 to an unknown visitor", async (method, id) => {
    serverAuth.mockRejectedValueOnce(new Error("Not authenticated"));

    expect((await call(method, INPUT, id))._getStatusCode()).toBe(500);
    expect(update).not.toHaveBeenCalled();
  });

  it("rejects any other method", async () => {
    expect((await call("GET"))._getStatusCode()).toBe(405);
    expect((await call("GET", undefined, "p2"))._getStatusCode()).toBe(405);
    expect(serverAuth).not.toHaveBeenCalled();
  });
});
