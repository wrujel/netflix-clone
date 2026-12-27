import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import SearchResults from "../../components/SearchResults";
import { makeMovie } from "../helpers/movie";

vi.mock("../../components/MovieCard", () => ({
  default: ({ data }: { data: { title: string } }) => <div>{data.title}</div>,
}));

const movies = ["Dune: Part Two", "Dune: Part Three", "Amélie"].map(
  (title, index) => makeMovie({ id: String(index), title }),
);

describe("SearchResults", () => {
  it("lists the titles that contain the query", () => {
    render(<SearchResults query=" dune " movies={movies} />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Titles matching “dune”",
    );
    expect(screen.getByText("Dune: Part Two")).toBeInTheDocument();
    expect(screen.getByText("Dune: Part Three")).toBeInTheDocument();
    expect(screen.queryByText("Amélie")).not.toBeInTheDocument();
  });

  it("ignores accents", () => {
    render(<SearchResults query="amelie" movies={movies} />);

    expect(screen.getByText("Amélie")).toBeInTheDocument();
  });

  it("says so when nothing matches, and what to try", () => {
    render(<SearchResults query="zzz" movies={movies} />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "No titles match “zzz”",
    );
    expect(screen.getByText(/Check the spelling/)).toBeInTheDocument();
  });
});
