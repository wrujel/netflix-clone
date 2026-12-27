import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import MovieCard from "../../components/MovieCard";
import { makeMovie, makeTrailer } from "../helpers/movie";

const { push, openModal } = vi.hoisted(() => ({
  push: vi.fn(),
  openModal: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("../../hooks/useInfoModal", () => ({
  default: () => ({ openModal }),
}));
vi.mock("../../components/FavoriteButton", () => ({
  default: ({ movieId }: { movieId: string }) => (
    <button type="button">favorite:{movieId}</button>
  ),
}));

const card = () => screen.getByRole("button", { name: /^Sintel/ });

describe("MovieCard", () => {
  beforeEach(() => {
    push.mockReset();
    openModal.mockReset();
  });

  it("shows the artwork, title, year and length", () => {
    const { container } = render(<MovieCard data={makeMovie()} />);

    const image = container.querySelector("img");
    expect(image).toHaveAttribute("src", "/images/films/sintel.webp");
    // Lazy: with a full catalogue, eager images would all load at once.
    expect(image).not.toHaveAttribute("data-priority");
    expect(screen.getByText("Sintel")).toBeInTheDocument();
    expect(screen.getByText("2010")).toBeInTheDocument();
    expect(screen.getByText("15 min")).toBeInTheDocument();
    expect(screen.queryByText("Trailer")).not.toBeInTheDocument();
  });

  it("labels trailers, and copes with a missing year", () => {
    render(<MovieCard data={makeTrailer({ year: null })} />);

    expect(screen.getByText("Trailer")).toBeInTheDocument();
    expect(screen.queryByText("2010")).not.toBeInTheDocument();
  });

  it("opens the dialog when clicked", async () => {
    render(<MovieCard data={makeMovie()} />);

    await userEvent.click(card());

    expect(openModal).toHaveBeenCalledExactlyOnceWith("m1");
    expect(push).not.toHaveBeenCalled();
  });

  it("opens the dialog from the keyboard", async () => {
    render(<MovieCard data={makeMovie()} />);

    await userEvent.tab();
    expect(card()).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    expect(openModal).toHaveBeenCalledExactlyOnceWith("m1");
  });

  it("plays and saves without opening the dialog", async () => {
    render(<MovieCard data={makeMovie()} />);

    await userEvent.click(screen.getByRole("button", { name: "Play Sintel" }));
    await userEvent.click(screen.getByText("favorite:m1"));

    expect(push).toHaveBeenCalledWith("/watch/m1");
    expect(openModal).not.toHaveBeenCalled();
  });
});
