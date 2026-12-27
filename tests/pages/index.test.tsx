import type { NextPageContext } from "next";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import useSearch from "../../hooks/useSearch";
import Home, { getServerSideProps } from "../../pages/index";

const { getSession, useMovies, useFavorites, useInfoModal, closeModal } =
  vi.hoisted(() => ({
    getSession: vi.fn(),
    useMovies: vi.fn(),
    useFavorites: vi.fn(),
    useInfoModal: vi.fn(),
    closeModal: vi.fn(),
  }));

vi.mock("next-auth/react", () => ({ getSession }));
vi.mock("next/head", () => ({ default: () => null }));
vi.mock("../../hooks/useMovies", () => ({ default: useMovies }));
vi.mock("../../hooks/useFavorites", () => ({ default: useFavorites }));
vi.mock("../../hooks/useInfoModal", () => ({ default: useInfoModal }));
vi.mock("../../components/Navbar", () => ({
  default: () => <nav>navbar</nav>,
}));
vi.mock("../../components/Billboard", () => ({
  default: () => <div>billboard</div>,
}));
vi.mock("../../components/InfoModal", () => ({
  default: ({ visible }: { visible: boolean }) =>
    visible ? <div>info modal</div> : null,
}));
vi.mock("../../components/MovieList", () => ({
  default: ({
    title,
    data,
    emptyMessage,
  }: {
    title: string;
    data: unknown[];
    emptyMessage?: string;
  }) => (
    <section>
      {title}:{data.length}
      {data.length === 0 && emptyMessage}
    </section>
  ),
}));
vi.mock("../../components/SearchResults", () => ({
  default: ({ query, movies }: { query: string; movies: unknown[] }) => (
    <div>
      results:{query}:{movies.length}
    </div>
  ),
}));

const context = {} as NextPageContext;

describe("getServerSideProps", () => {
  beforeEach(() => getSession.mockReset());

  it("renders the page for a signed-in visitor", async () => {
    getSession.mockResolvedValueOnce({ user: { email: "v@example.com" } });

    await expect(getServerSideProps(context)).resolves.toEqual({ props: {} });
  });

  it("redirects an anonymous visitor to the sign-in page", async () => {
    getSession.mockResolvedValueOnce(null);

    await expect(getServerSideProps(context)).resolves.toEqual({
      redirect: { destination: "/auth", permanent: false },
    });
  });
});

describe("Home", () => {
  beforeEach(() => {
    useSearch.setState({ query: "" });
    useMovies.mockReturnValue({
      movies: [{ id: "a1" }, { id: "s1" }, { id: "s2" }],
      rows: [
        { title: "Comedy", movies: [{ id: "a1" }] },
        { title: "Sci-Fi", movies: [{ id: "s1" }, { id: "s2" }] },
      ],
    });
    useFavorites.mockReturnValue({ data: [{ id: "f1" }] });
    useInfoModal.mockReturnValue({ isOpen: false, closeModal });
  });

  it("lays out the billboard, every row and the visitor's list", () => {
    render(<Home />);

    expect(screen.getByText("navbar")).toBeInTheDocument();
    expect(screen.getByText("billboard")).toBeInTheDocument();
    expect(screen.getByText("Comedy:1")).toBeInTheDocument();
    expect(screen.getByText("Sci-Fi:2")).toBeInTheDocument();
    expect(screen.getByText("My List:1")).toBeInTheDocument();
    expect(screen.queryByText("info modal")).not.toBeInTheDocument();
  });

  it("explains My List while it is empty", () => {
    useFavorites.mockReturnValue({ data: undefined });

    render(<Home />);

    expect(screen.getByText(/My List:0.*press \+/)).toBeInTheDocument();
  });

  it("shows the info modal when the store says it is open", () => {
    useInfoModal.mockReturnValue({ isOpen: true, closeModal });

    render(<Home />);

    expect(screen.getByText("info modal")).toBeInTheDocument();
  });

  it("shows placeholders while the catalogue loads", () => {
    useMovies.mockReturnValue({ rows: [], isLoading: true });

    render(<Home />);

    expect(screen.getByLabelText("Loading titles")).toBeInTheDocument();
  });

  it("says so when the catalogue fails to load", () => {
    useMovies.mockReturnValue({ rows: [], error: new Error("400") });

    render(<Home />);

    expect(screen.getByRole("alert")).toHaveTextContent("Refresh the page");
  });

  it("swaps the page for the results while searching", () => {
    useSearch.setState({ query: "dune" });

    render(<Home />);

    expect(screen.getByText("results:dune:3")).toBeInTheDocument();
    expect(screen.queryByText("billboard")).not.toBeInTheDocument();
  });

  it("can search before the catalogue has loaded", () => {
    useSearch.setState({ query: "dune" });
    useMovies.mockReturnValue({ rows: [], isLoading: true });

    render(<Home />);

    expect(screen.getByText("results:dune:0")).toBeInTheDocument();
  });
});
