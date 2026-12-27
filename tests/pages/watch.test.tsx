import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Watch from "../../pages/watch/[movieId]";
import { makeMovie } from "../helpers/movie";

const { useRouter, useMovie, push } = vi.hoisted(() => ({
  useRouter: vi.fn(),
  useMovie: vi.fn(),
  push: vi.fn(),
}));

vi.mock("next/router", () => ({ useRouter }));
vi.mock("next/head", () => ({ default: () => null }));
vi.mock("../../hooks/useMovie", () => ({ default: useMovie }));

describe("Watch", () => {
  beforeEach(() => {
    push.mockReset();
    useRouter.mockReturnValue({ query: { movieId: "m1" }, push });
    useMovie.mockReturnValue({ data: makeMovie() });
  });

  it("plays the title named in the route", () => {
    render(<Watch />);

    expect(useMovie).toHaveBeenCalledWith("m1");
    expect(screen.getByRole("heading", { name: "Sintel" })).toBeInTheDocument();
    const player = screen.getByTestId("react-player");
    expect(player).toHaveAttribute("src", makeMovie().videoUrl);
    expect(player).toHaveAttribute("data-playing", "true");
    expect(player).toHaveAttribute("data-volume", "0.5");
  });

  it("says it is loading before the title arrives", () => {
    useMovie.mockReturnValue({ data: undefined });

    render(<Watch />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading title");
    expect(screen.queryByTestId("react-player")).not.toBeInTheDocument();
  });

  it("says what to do when the title doesn't load", () => {
    useMovie.mockReturnValue({ data: undefined, error: new Error("400") });

    render(<Watch />);

    expect(screen.getByRole("alert")).toHaveTextContent("Go back and pick");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("goes back to the browse page", async () => {
    render(<Watch />);

    await userEvent.click(
      screen.getByRole("button", { name: "Back to browse" }),
    );

    expect(push).toHaveBeenCalledWith("/");
  });
});
