// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import githubEmail from "../../libs/githubEmail";

const answer = (body: unknown, status = 200) => {
  const fetch = vi.fn().mockResolvedValue(Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

const address = (email: string, primary: boolean, verified: boolean) => ({
  email,
  primary,
  verified,
});

describe("githubEmail", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("picks the main address out of the list", async () => {
    const fetch = answer([
      address("old@example.com", false, true),
      address("main@example.com", true, true),
    ]);

    await expect(githubEmail("gh-token")).resolves.toBe("main@example.com");
    expect(fetch).toHaveBeenCalledWith("https://api.github.com/user/emails", {
      headers: { Authorization: "Bearer gh-token" },
    });
  });

  it("refuses a main address that GitHub hasn't confirmed", async () => {
    answer([
      address("victim@example.com", true, false),
      address("mine@example.com", false, true),
    ]);

    await expect(githubEmail("gh-token")).rejects.toThrow("no confirmed");
  });

  it("reports GitHub refusing to share the list", async () => {
    answer({ message: "Not Found" }, 404);

    await expect(githubEmail("gh-token")).rejects.toThrow("404");
  });
});
