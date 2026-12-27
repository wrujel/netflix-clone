import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Auth from "../../pages/auth";
import { viewer } from "../helpers/viewer";

const { post, signIn, push, query } = vi.hoisted(() => ({
  post: vi.fn(),
  signIn: vi.fn(),
  push: vi.fn(),
  query: {} as Record<string, string>,
}));

vi.mock("axios", () => ({ default: { post } }));
vi.mock("next-auth/react", () => ({ signIn }));
vi.mock("next/router", () => ({ useRouter: () => ({ push, query }) }));
vi.mock("next/head", () => ({ default: () => null }));
// The screen behind the curtain shows the signed-in visitor.
vi.mock("../../hooks/useCurrentUser", () => ({
  default: () => ({ data: viewer() }),
}));

const CREDENTIALS = { email: "viewer@example.com", password: "secret" };

const button = (name: string) => screen.getByRole("button", { name });
const press = (name: string) => userEvent.click(button(name));

const fillCredentials = async () => {
  await userEvent.type(screen.getByLabelText("Email"), CREDENTIALS.email);
  await userEvent.type(screen.getByLabelText("Password"), CREDENTIALS.password);
};

const fillRegistration = async () => {
  await press("Create an account");
  await userEvent.type(screen.getByLabelText("Name"), "Ada");
  await fillCredentials();
};

const isTorn = (container: HTMLElement) =>
  container.querySelector("[data-torn]")?.getAttribute("data-torn");

describe("Auth page", () => {
  beforeEach(() => {
    for (const mock of [post, signIn, push]) mock.mockReset();
    signIn.mockResolvedValue({ ok: true });
    delete query.error;
    // Skips the exit animation; the test about it turns motion back on.
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
  });

  describe("the ticket", () => {
    it("switches between signing in and creating an account", async () => {
      render(<Auth />);
      expect(
        screen.getByRole("heading", { name: "Sign in" }),
      ).toBeInTheDocument();
      expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();

      await press("Create an account");
      expect(
        screen.getByRole("heading", { name: "Create account" }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();

      await press("Sign in");
      expect(
        screen.getByRole("heading", { name: "Sign in" }),
      ).toBeInTheDocument();
    });

    it("prints the holder on the stub as they type", async () => {
      render(<Auth />);
      expect(screen.getByText("Your name here")).toBeInTheDocument();

      await fillCredentials();
      expect(screen.getByText(CREDENTIALS.email)).toBeInTheDocument();

      await press("Create an account");
      await userEvent.type(screen.getByLabelText("Name"), "Ada");
      expect(screen.getByText("Ada")).toBeInTheDocument();
    });
  });

  describe("signing in", () => {
    it("checks the credentials, tears the ticket and moves on", async () => {
      const { container } = render(<Auth />);
      await fillCredentials();
      expect(isTorn(container)).toBe("false");

      await press("Sign in");

      expect(signIn).toHaveBeenCalledExactlyOnceWith("credentials", {
        ...CREDENTIALS,
        redirect: false,
      });
      expect(isTorn(container)).toBe("true");
      expect(push).toHaveBeenCalledExactlyOnceWith("/profiles");
    });

    it("waits for the curtain before it navigates", async () => {
      vi.stubGlobal("matchMedia", () => ({ matches: false }));
      const { container } = render(<Auth />);
      await fillCredentials();

      await press("Sign in");
      expect(isTorn(container)).toBe("true");
      expect(push).not.toHaveBeenCalled();

      await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/profiles"), {
        timeout: 5000,
      });
    });

    it("locks the ticket while it is being checked", async () => {
      let answer = (_: unknown) => {};
      signIn.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
      render(<Auth />);
      await fillCredentials();

      await press("Sign in");

      expect(button("Checking your ticket…")).toBeDisabled();
      expect(button("Use a guest pass")).toBeDisabled();
      expect(button("Continue with Google")).toBeDisabled();
      await act(async () => answer({ ok: true }));
    });

    it("voids the ticket when the credentials are refused", async () => {
      signIn.mockResolvedValueOnce({ error: "CredentialsSignin" });
      const { container } = render(<Auth />);
      await fillCredentials();

      await press("Sign in");

      expect(screen.getByRole("alert")).toHaveTextContent("don't match");
      expect(screen.getByText("Void")).toBeInTheDocument();
      expect(isTorn(container)).toBe("false");
      expect(push).not.toHaveBeenCalled();
      expect(button("Sign in")).toBeEnabled();
    });

    it("tells a lost connection apart from a wrong password", async () => {
      signIn.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      render(<Auth />);
      await fillCredentials();

      await press("Sign in");

      expect(screen.getByRole("alert")).toHaveTextContent("connection");
    });

    it("clears the message on the next try and when switching", async () => {
      signIn.mockResolvedValue({ error: "CredentialsSignin" });
      render(<Auth />);
      await fillCredentials();
      await press("Sign in");
      expect(screen.getByRole("alert")).toBeInTheDocument();

      await press("Create an account");

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText("Void")).not.toBeInTheDocument();
    });
  });

  describe("registering", () => {
    it("creates the account, then signs the new user in", async () => {
      post.mockResolvedValueOnce({ data: {} });
      render(<Auth />);
      await fillRegistration();

      await press("Create account");

      expect(post).toHaveBeenCalledWith("/api/register", {
        ...CREDENTIALS,
        name: "Ada",
      });
      expect(signIn).toHaveBeenCalledWith("credentials", {
        ...CREDENTIALS,
        redirect: false,
      });
      expect(push).toHaveBeenCalledWith("/profiles");
    });

    it("points to signing in when the email is taken", async () => {
      post.mockRejectedValueOnce({ response: { status: 422 } });
      render(<Auth />);
      await fillRegistration();

      await press("Create account");

      expect(screen.getByRole("alert")).toHaveTextContent(
        "already has an account",
      );
      expect(signIn).not.toHaveBeenCalled();
    });
  });

  describe("guest pass", () => {
    it("signs in with the credentials the endpoint hands back", async () => {
      const guest = { email: "guest@example.com", password: "temp-pass" };
      post.mockResolvedValueOnce({ data: guest });
      render(<Auth />);

      await press("Use a guest pass");

      expect(post).toHaveBeenCalledWith("/api/guest");
      expect(signIn).toHaveBeenCalledWith("credentials", {
        ...guest,
        redirect: false,
      });
      expect(push).toHaveBeenCalledWith("/profiles");
    });

    it("says it is working on it", async () => {
      post.mockReturnValueOnce(new Promise(() => {}));
      render(<Auth />);

      await press("Use a guest pass");

      expect(button("Getting your pass…")).toBeDisabled();
    });

    it("recovers when there are no passes", async () => {
      post.mockRejectedValueOnce(new Error("500"));
      render(<Auth />);

      await press("Use a guest pass");

      expect(screen.getByRole("alert")).toHaveTextContent("Guest passes");
      expect(button("Use a guest pass")).toBeEnabled();
    });
  });

  describe("Google and GitHub", () => {
    it.each([
      ["Continue with Google", "google"],
      ["Continue with GitHub", "github"],
    ])("%s comes back to the curtain", async (name, provider) => {
      render(<Auth />);

      await press(name);

      expect(signIn).toHaveBeenCalledWith(provider, {
        callbackUrl: "/enter",
      });
    });

    it.each([
      ["OAuthAccountNotLinked", "the way you did before"],
      ["Callback", "didn't go through"],
    ])("explains coming back with %s", (error, text) => {
      query.error = error;

      render(<Auth />);

      expect(screen.getByRole("alert")).toHaveTextContent(text);
    });
  });
});
