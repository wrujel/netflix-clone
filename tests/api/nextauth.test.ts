// @vitest-environment node
import type { AuthOptions } from "next-auth";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  NextAuth,
  PrismaAdapter,
  compare,
  findUnique,
  accountFindUnique,
  githubEmail,
} = vi.hoisted(() => ({
  NextAuth: vi.fn(() => "next-auth-handler"),
  PrismaAdapter: vi.fn(() => ({ name: "prisma-adapter" })),
  compare: vi.fn(),
  findUnique: vi.fn(),
  accountFindUnique: vi.fn(),
  githubEmail: vi.fn(),
}));

vi.mock("next-auth/next", () => ({ default: NextAuth }));
vi.mock("@next-auth/prisma-adapter", () => ({ PrismaAdapter }));
vi.mock("bcrypt", () => ({ compare }));
vi.mock("../../libs/githubEmail", () => ({ default: githubEmail }));
vi.mock("../../libs/prismadb", () => ({
  default: {
    user: { findUnique },
    account: { findUnique: accountFindUnique },
  },
}));

const OAUTH_ENV = [
  "GITHUB_CLIENT_ID",
  "GITHUB_CLIENT_SECRET",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
] as const;

const loadAuthOptions = async (): Promise<AuthOptions> => {
  vi.resetModules();
  const mod = await import("../../pages/api/auth/[...nextauth]");
  return mod.authOptions;
};

type Authorize = (
  credentials: Record<string, string> | undefined,
  req: unknown,
) => Promise<unknown>;

/**
 * next-auth v4 does not spread the user config onto the provider object - it
 * hangs it off `.options` and leaves a `() => null` stub at `.authorize`. The
 * real callback therefore lives one level down.
 */
const authorizeOf = async (): Promise<Authorize> => {
  const options = await loadAuthOptions();
  const credentials = options.providers.find(
    (provider) => provider.id === "credentials",
  ) as unknown as { options: { authorize: Authorize } };
  return credentials.options.authorize;
};

describe("NextAuth configuration", () => {
  beforeEach(() => {
    NextAuth.mockClear();
    PrismaAdapter.mockClear();
    compare.mockReset();
    findUnique.mockReset();
    accountFindUnique.mockReset();
    for (const key of OAUTH_ENV) vi.stubEnv(key, undefined);
  });

  it("wires up the three providers, the Prisma adapter and JWT sessions", async () => {
    const options = await loadAuthOptions();

    expect(options.providers.map((p) => p.id)).toEqual([
      "github",
      "google",
      "credentials",
    ]);
    expect(PrismaAdapter).toHaveBeenCalledWith({
      user: { findUnique },
      account: { findUnique: accountFindUnique },
    });
    expect(options.adapter).toEqual({ name: "prisma-adapter" });
    expect(options.session).toEqual({ strategy: "jwt" });
    expect(options.pages).toEqual({ signIn: "/auth" });
  });

  it("mounts the NextAuth handler as the route's default export", async () => {
    vi.resetModules();
    const mod = await import("../../pages/api/auth/[...nextauth]");

    expect(NextAuth).toHaveBeenCalledWith(mod.authOptions);
    expect(mod.default).toBe("next-auth-handler");
  });

  it("passes the OAuth credentials through when they are configured", async () => {
    vi.stubEnv("GITHUB_CLIENT_ID", "gh-id");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "gh-secret");
    vi.stubEnv("GOOGLE_CLIENT_ID", "goog-id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "goog-secret");

    const options = await loadAuthOptions();
    const [github, google] = options.providers;

    expect(github.options).toMatchObject({
      clientId: "gh-id",
      clientSecret: "gh-secret",
      allowDangerousEmailAccountLinking: true,
    });
    expect(google.options).toMatchObject({
      clientId: "goog-id",
      clientSecret: "goog-secret",
      allowDangerousEmailAccountLinking: true,
    });
  });

  it("falls back to empty OAuth credentials when the env vars are absent", async () => {
    const options = await loadAuthOptions();
    const [github, google] = options.providers;

    expect(github.options).toMatchObject({ clientId: "", clientSecret: "" });
    expect(google.options).toMatchObject({ clientId: "", clientSecret: "" });
  });

  it("reads the GitHub profile with its confirmed email, not the public one", async () => {
    githubEmail.mockResolvedValueOnce("main@example.com");
    const userinfo = vi.fn().mockResolvedValue({
      id: 7,
      login: "ada",
      email: "public@example.com",
    });

    const { providers } = await loadAuthOptions();
    const { request } = (providers[0].options as any).userinfo;
    const profile = await request({
      client: { userinfo },
      tokens: { access_token: "gh-token" },
    });

    expect(userinfo).toHaveBeenCalledWith("gh-token");
    expect(githubEmail).toHaveBeenCalledWith("gh-token");
    expect(profile).toEqual({ id: 7, login: "ada", email: "main@example.com" });
  });

  describe("signIn callback", () => {
    const gateOf = async () =>
      (await loadAuthOptions()).callbacks!.signIn! as (
        params: any,
      ) => Promise<boolean | string>;

    const oauth = (provider: string, over: Record<string, unknown> = {}) => ({
      user: { email: "person@example.com" },
      account: { type: "oauth", provider, providerAccountId: "acc-1" },
      profile: { email_verified: true },
      ...over,
    });

    it("lets a non-OAuth sign-in straight through", async () => {
      const gate = await gateOf();

      await expect(gate({ user: {}, account: null })).resolves.toBe(true);
      await expect(
        gate({
          user: {},
          account: { type: "credentials", provider: "credentials" },
        }),
      ).resolves.toBe(true);
      expect(accountFindUnique).not.toHaveBeenCalled();
    });

    it("blocks Google when the email is not verified", async () => {
      const gate = await gateOf();

      await expect(
        gate({
          user: { email: "p@example.com" },
          account: {
            type: "oauth",
            provider: "google",
            providerAccountId: "g1",
          },
          profile: undefined,
        }),
      ).resolves.toBe("/auth?error=AccessDenied");
      expect(accountFindUnique).not.toHaveBeenCalled();
    });

    it("admits a verified Google user who has no account yet", async () => {
      accountFindUnique.mockResolvedValueOnce(null);
      findUnique.mockResolvedValueOnce(null);
      const gate = await gateOf();

      await expect(gate(oauth("google"))).resolves.toBe(true);
    });

    it("admits a visitor whose provider identity is already linked", async () => {
      accountFindUnique.mockResolvedValueOnce({ userId: "u1" });
      const gate = await gateOf();

      await expect(gate(oauth("github"))).resolves.toBe(true);
      expect(findUnique).not.toHaveBeenCalled();
    });

    it("admits an OAuth profile that carries no email", async () => {
      accountFindUnique.mockResolvedValueOnce(null);
      const gate = await gateOf();

      await expect(gate(oauth("github", { user: {} }))).resolves.toBe(true);
      expect(findUnique).not.toHaveBeenCalled();
    });

    it("blocks linking into an existing password account", async () => {
      accountFindUnique.mockResolvedValueOnce(null);
      findUnique.mockResolvedValueOnce({ hashedPassword: "hashed" });
      const gate = await gateOf();

      await expect(gate(oauth("github"))).resolves.toBe(
        "/auth?error=OAuthAccountNotLinked",
      );
    });

    it("links into an existing OAuth-only account", async () => {
      accountFindUnique.mockResolvedValueOnce(null);
      findUnique.mockResolvedValueOnce({ hashedPassword: null });
      const gate = await gateOf();

      await expect(gate(oauth("github"))).resolves.toBe(true);
    });
  });

  describe("credentials authorize()", () => {
    const valid = { email: "viewer@example.com", password: "secret" };

    it("returns the user when the password matches", async () => {
      const user = { id: "u1", email: valid.email, hashedPassword: "hashed" };
      findUnique.mockResolvedValueOnce(user);
      compare.mockResolvedValueOnce(true);

      const authorize = await authorizeOf();

      await expect(authorize(valid, {})).resolves.toEqual(user);
      expect(findUnique).toHaveBeenCalledWith({
        where: { email: valid.email },
      });
      expect(compare).toHaveBeenCalledWith("secret", "hashed");
    });

    it.each<[string, Record<string, string> | undefined]>([
      ["no credentials at all", undefined],
      ["a missing email", { password: "secret" }],
      ["a missing password", { email: "viewer@example.com" }],
    ])("rejects %s", async (_label, credentials) => {
      const authorize = await authorizeOf();

      await expect(authorize(credentials, {})).rejects.toThrow(
        "Email and password are required",
      );
      expect(findUnique).not.toHaveBeenCalled();
    });

    it("rejects an email that matches no user", async () => {
      findUnique.mockResolvedValueOnce(null);

      const authorize = await authorizeOf();

      await expect(authorize(valid, {})).rejects.toThrow(
        "Email or password is incorrect",
      );
      expect(compare).not.toHaveBeenCalled();
    });

    it("rejects an OAuth-only user that has no password set", async () => {
      findUnique.mockResolvedValueOnce({ id: "u1", hashedPassword: null });

      const authorize = await authorizeOf();

      await expect(authorize(valid, {})).rejects.toThrow(
        "Email or password is incorrect",
      );
      expect(compare).not.toHaveBeenCalled();
    });

    it("rejects a wrong password", async () => {
      findUnique.mockResolvedValueOnce({ id: "u1", hashedPassword: "hashed" });
      compare.mockResolvedValueOnce(false);

      const authorize = await authorizeOf();

      await expect(authorize(valid, {})).rejects.toThrow(
        "Email or password is incorrect",
      );
    });
  });
});
