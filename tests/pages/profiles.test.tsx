import type { NextPageContext } from "next";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Profiles, { getServerSideProps } from "../../pages/profiles";
import { viewer } from "../helpers/viewer";

const { getSession, useCurrentUser, push } = vi.hoisted(() => ({
  getSession: vi.fn(),
  useCurrentUser: vi.fn(),
  push: vi.fn(),
}));

vi.mock("next-auth/react", () => ({ getSession }));
vi.mock("next/head", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("../../hooks/useCurrentUser", () => ({ default: useCurrentUser }));

const context = { query: {} } as NextPageContext;

describe("getServerSideProps", () => {
  beforeEach(() => getSession.mockReset());

  it.each([
    [false, {}],
    [true, { manage: "1" }],
  ])("starts managing: %s", async (startManaging, query) => {
    getSession.mockResolvedValueOnce({ user: { email: "v@example.com" } });

    await expect(
      getServerSideProps({ query } as NextPageContext),
    ).resolves.toEqual({ props: { startManaging } });
  });

  it("redirects an anonymous visitor to the sign-in page", async () => {
    getSession.mockResolvedValueOnce(null);

    await expect(getServerSideProps(context)).resolves.toEqual({
      redirect: { destination: "/auth", permanent: false },
    });
  });
});

describe("Profiles", () => {
  beforeEach(() => {
    push.mockReset();
    useCurrentUser.mockReturnValue({ data: viewer(), mutate: vi.fn() });
  });

  it("enters the app when a profile is picked", async () => {
    render(<Profiles startManaging={false} />);
    expect(
      screen.getByRole("heading", { name: "Who's watching?" }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Ada/ }));

    expect(push).toHaveBeenCalledExactlyOnceWith("/");
  });

  it("opens ready to edit from the account menu", () => {
    render(<Profiles startManaging />);

    expect(
      screen.getByRole("heading", { name: "Manage profiles" }),
    ).toBeInTheDocument();
  });
});
