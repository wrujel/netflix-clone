import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Navbar from "../../components/Navbar";
import useSearch from "../../hooks/useSearch";
import { viewer } from "../helpers/viewer";

vi.mock("../../hooks/useCurrentUser", () => ({
  default: () => ({ data: viewer(), mutate: vi.fn() }),
}));
vi.mock("../../hooks/useMovies", () => ({
  default: () => ({
    rows: [
      { title: "Sci-Fi", movies: [] },
      { title: "Blockbuster Worlds", movies: [] },
    ],
  }),
}));
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));

const scrollTo = (y: number) =>
  act(() => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      writable: true,
      value: y,
    });
    window.dispatchEvent(new Event("scroll"));
  });

const browse = () => screen.getByRole("button", { name: "Browse" });
const account = () => screen.getByRole("button", { name: "Account" });
const openSearch = () =>
  userEvent.click(screen.getByRole("button", { name: "Search titles" }));

describe("Navbar", () => {
  beforeEach(() => {
    scrollTo(0);
    useSearch.setState({ query: "" });
  });

  it("links to every row on the page", async () => {
    render(<Navbar />);
    for (const name of ["Home", "My List"])
      expect(screen.getByRole("link", { name })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sci-Fi" })).toBeNull();

    await userEvent.click(browse());
    const menu = within(screen.getByRole("list"));

    expect(screen.getByAltText("Logo")).toBeInTheDocument();
    for (const [name, href] of [
      ["Home", "#top"],
      ["My List", "#my-list"],
      ["Sci-Fi", "#sci-fi"],
      ["Blockbuster Worlds", "#blockbuster-worlds"],
    ])
      expect(menu.getByRole("link", { name })).toHaveAttribute("href", href);

    // The bar shows these two itself once it is wide enough.
    for (const item of menu.getAllByRole("listitem"))
      expect(item.classList.contains("lg:hidden")).toBe(
        ["Home", "My List"].includes(item.textContent!),
      );
  });

  it("closes an open menu when something else on the page is pressed", async () => {
    render(
      <>
        <Navbar />
        <p>Elsewhere</p>
      </>,
    );

    await userEvent.click(browse());
    await userEvent.click(screen.getByAltText("Logo").closest("nav")!);
    expect(screen.getByRole("list")).toBeInTheDocument();

    await userEvent.click(screen.getByText("Elsewhere"));
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("gains a background once scrolled, or while searching", () => {
    render(<Navbar />);
    const bar = screen.getByRole("banner");
    expect(bar).not.toHaveClass("bg-screen");

    scrollTo(100);
    expect(bar).toHaveClass("bg-screen");

    scrollTo(0);
    expect(bar).not.toHaveClass("bg-screen");

    act(() => useSearch.setState({ query: "dune" }));
    expect(bar).toHaveClass("bg-screen");
  });

  it("toggles the browse menu and closes it once a row is picked", async () => {
    render(<Navbar />);

    await userEvent.click(browse());
    expect(browse()).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(browse());
    expect(browse()).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(browse());
    const menu = screen.getByRole("list");
    await userEvent.click(within(menu).getByRole("link", { name: "Sci-Fi" }));

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("toggles the account menu, and Esc closes it", async () => {
    render(<Navbar />);

    await userEvent.click(account());
    expect(screen.getByText("Sign out of Netflix")).toBeInTheDocument();

    await userEvent.keyboard("a");
    expect(screen.getByText("Sign out of Netflix")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("Sign out of Netflix")).not.toBeInTheDocument();
  });

  it("searches as you type, and clears the search when it closes", async () => {
    render(<Navbar />);

    await openSearch();
    const field = screen.getByRole("searchbox", { name: "Search titles" });
    expect(field).toHaveFocus();
    await userEvent.type(field, "dune");
    expect(useSearch.getState().query).toBe("dune");

    await userEvent.click(screen.getByRole("button", { name: "Close search" }));
    expect(useSearch.getState().query).toBe("");
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("closes the search with Esc or by following a link", async () => {
    render(<Navbar />);

    await openSearch();
    await userEvent.keyboard("dune{Escape}");
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();

    await openSearch();
    await userEvent.keyboard("dune");
    await userEvent.click(screen.getByRole("link", { name: "My List" }));
    expect(useSearch.getState().query).toBe("");
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("stops listening for scroll once unmounted", () => {
    const removeEventListener = vi.spyOn(window, "removeEventListener");

    render(<Navbar />).unmount();

    expect(removeEventListener).toHaveBeenCalledWith(
      "scroll",
      expect.any(Function),
    );
  });

  it("closes the account menu once somebody else is watching", async () => {
    render(<Navbar />);
    await userEvent.click(account());

    await userEvent.click(screen.getByRole("button", { name: /Kid$/ }));

    expect(account()).toHaveAttribute("aria-expanded", "false");
    expect(document.cookie).toContain("profile=p2");
  });
});
