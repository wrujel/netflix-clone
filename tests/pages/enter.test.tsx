import type { NextPageContext } from "next";
import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ENTRANCE_MS } from "../../libs/entrance";
import Enter, { getServerSideProps } from "../../pages/enter";
import { viewer } from "../helpers/viewer";

const { getSession, router } = vi.hoisted(() => ({
  getSession: vi.fn(),
  // One object for every render, like Next's own.
  router: { replace: vi.fn() },
}));

vi.mock("next-auth/react", () => ({ getSession }));
vi.mock("next/router", () => ({ useRouter: () => router }));
vi.mock("next/head", () => ({ default: () => null }));
vi.mock("../../hooks/useCurrentUser", () => ({
  default: () => ({ data: viewer() }),
}));

const context = {} as NextPageContext;

const isTorn = (container: HTMLElement) =>
  container.querySelector("[data-torn]")?.getAttribute("data-torn");

describe("getServerSideProps", () => {
  beforeEach(() => getSession.mockReset());

  it.each([
    ["the name", { name: "Ada", email: "ada@example.com" }, "Ada"],
    ["the email without one", { email: "ada@example.com" }, "ada@example.com"],
    ["nothing without either", undefined, ""],
  ])("prints %s on the ticket", async (_, user, holder) => {
    getSession.mockResolvedValueOnce({ user });

    await expect(getServerSideProps(context)).resolves.toEqual({
      props: { holder },
    });
  });

  it("sends anyone who isn't signed in to the sign-in page", async () => {
    getSession.mockResolvedValueOnce(null);

    await expect(getServerSideProps(context)).resolves.toEqual({
      redirect: { destination: "/auth", permanent: false },
    });
  });
});

describe("Enter page", () => {
  beforeEach(() => {
    router.replace.mockReset();
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    return () => vi.useRealTimers();
  });

  it("shows whose ticket it is, tears it, then moves on", () => {
    const { container } = render(<Enter holder="Ada" />);
    expect(
      screen.getByRole("heading", { name: "Enjoy the show" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(isTorn(container)).toBe("false");

    act(() => vi.advanceTimersByTime(900));
    expect(isTorn(container)).toBe("true");

    act(() => vi.advanceTimersByTime(ENTRANCE_MS - 1));
    expect(router.replace).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(router.replace).toHaveBeenCalledExactlyOnceWith("/profiles");
  });

  it("goes straight there when the visitor asked for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));

    const { container } = render(<Enter holder="Ada" />);

    expect(router.replace).toHaveBeenCalledExactlyOnceWith("/profiles");
    expect(isTorn(container)).toBe("false");
  });

  it("doesn't navigate after the visitor has left", () => {
    const { unmount } = render(<Enter holder="Ada" />);

    unmount();
    vi.advanceTimersByTime(10_000);

    expect(router.replace).not.toHaveBeenCalled();
  });
});
