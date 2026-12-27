import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import serverAuth from "../../libs/serverAuth";
import { account, ada, kid } from "../helpers/viewer";

const { getServerSession, findUnique } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  findUnique: vi.fn(),
}));

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("../../libs/prismadb", () => ({
  default: { user: { findUnique } },
}));
vi.mock("../../pages/api/auth/[...nextauth]", () => ({
  authOptions: { providers: [] },
}));

const req = { cookies: {} } as NextApiRequest;
const res = {} as NextApiResponse;

describe("serverAuth", () => {
  beforeEach(() => {
    getServerSession.mockReset();
    findUnique.mockReset();
  });

  it("returns the user behind a valid session", async () => {
    const user = account();
    getServerSession.mockResolvedValueOnce({ user: { email: user.email } });
    findUnique.mockResolvedValueOnce(user);

    await expect(serverAuth(req, res)).resolves.toEqual({
      user,
      profile: ada,
    });
    expect(getServerSession).toHaveBeenCalledWith(req, res, {
      providers: [],
    });
    expect(findUnique).toHaveBeenCalledWith({
      where: { email: user.email },
    });
  });

  it.each([
    ["the remembered profile", "p2", kid],
    ["the first one when the remembered profile isn't theirs", "p9", ada],
  ])("has %s watching", async (_label, cookie, profile) => {
    getServerSession.mockResolvedValueOnce({
      user: { email: "ada@example.com" },
    });
    findUnique.mockResolvedValueOnce(account());

    await expect(
      serverAuth({ cookies: { profile: cookie } } as never, res),
    ).resolves.toMatchObject({ profile });
  });

  it.each([
    ["no session at all", null],
    ["a session without a user", {}],
    ["a user without an email", { user: {} }],
  ])("rejects when there is %s", async (_label, session) => {
    getServerSession.mockResolvedValueOnce(session);

    await expect(serverAuth(req, res)).rejects.toThrow("Not authenticated");
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("rejects when the session's email matches no stored user", async () => {
    getServerSession.mockResolvedValueOnce({
      user: { email: "ghost@example.com" },
    });
    findUnique.mockResolvedValueOnce(null);

    await expect(serverAuth(req, res)).rejects.toThrow("Not authenticated");
  });
});
