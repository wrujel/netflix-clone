import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import MovieList from "../../components/MovieList";
import { makeMovie, makeTrailer } from "../helpers/movie";

vi.mock("../../components/MovieCard", () => ({
  default: ({ data }: { data: { title: string } }) => (
    <div data-testid="movie-card">{data.title}</div>
  ),
}));

const movies = [makeMovie(), makeTrailer()];

/** jsdom has no layout, so give the shelf a size and a position by hand. */
const layOut = (
  shelf: Element,
  { scrollLeft }: { scrollLeft: number },
  width = 1000,
) => {
  Object.defineProperties(shelf, {
    clientWidth: { configurable: true, value: 400 },
    scrollWidth: { configurable: true, value: width },
    scrollLeft: { configurable: true, writable: true, value: scrollLeft },
  });
  fireEvent.scroll(shelf);
};

const previous = () =>
  screen.getByRole("button", { name: "Previous Sci-Fi titles" });
const more = () => screen.getByRole("button", { name: "More Sci-Fi titles" });

describe("MovieList", () => {
  it("renders a titled row, reachable by its anchor", () => {
    render(<MovieList title="Sci-Fi" data={movies} />);

    const row = screen.getByRole("region", { name: "Sci-Fi" });
    expect(row).toHaveAttribute("id", "sci-fi");
    expect(screen.getAllByTestId("movie-card")).toHaveLength(2);
  });

  it("leaves an empty row out", () => {
    const { container } = render(<MovieList title="Sci-Fi" data={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("explains an empty row when it is given a message", async () => {
    render(<MovieList title="My List" data={[]} emptyMessage="Nothing yet." />);
    // The measuring frame runs without a shelf to measure.
    await act(() => new Promise((resolve) => requestAnimationFrame(resolve)));

    expect(screen.getByText("Nothing yet.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("has no arrows while every card fits", () => {
    const { container } = render(<MovieList title="Sci-Fi" data={movies} />);

    layOut(container.querySelector(".shelf")!, { scrollLeft: 0 }, 400);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("disables the arrow at whichever end it has reached", () => {
    const { container } = render(<MovieList title="Sci-Fi" data={movies} />);
    const shelf = container.querySelector(".shelf")!;

    layOut(shelf, { scrollLeft: 0 });
    expect(previous()).toBeDisabled();
    expect(more()).toBeEnabled();

    layOut(shelf, { scrollLeft: 600 });
    expect(previous()).toBeEnabled();
    expect(more()).toBeDisabled();
  });

  it("slides most of a screen in either direction", async () => {
    const { container } = render(<MovieList title="Sci-Fi" data={movies} />);
    const shelf = container.querySelector(".shelf")!;
    const scrollBy = vi.spyOn(shelf, "scrollBy").mockImplementation(() => {});
    layOut(shelf, { scrollLeft: 300 });

    await userEvent.click(more());
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 340 });

    await userEvent.click(previous());
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -340 });
  });
});
