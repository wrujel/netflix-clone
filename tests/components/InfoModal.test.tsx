import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import InfoModal from "../../components/InfoModal";
import { makeMovie, makeTrailer } from "../helpers/movie";

const { useMovies, useInfoModal, openModal } = vi.hoisted(() => ({
  useMovies: vi.fn(),
  useInfoModal: vi.fn(),
  openModal: vi.fn(),
}));

vi.mock("../../hooks/useMovies", () => ({ default: useMovies }));
vi.mock("../../hooks/useInfoModal", () => ({ default: useInfoModal }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("../../components/FavoriteButton", () => ({
  default: ({ movieId }: { movieId: string }) => (
    <button type="button">favorite:{movieId}</button>
  ),
}));

const show = (movies: unknown[] | undefined, movieId = "m1") => {
  useMovies.mockReturnValue({ movies });
  useInfoModal.mockReturnValue({ movieId, openModal });
  const onClose = vi.fn();
  return { onClose, ...render(<InfoModal visible onClose={onClose} />) };
};

const video = () => document.querySelector("dialog video") as HTMLVideoElement;

describe("InfoModal", () => {
  beforeEach(() => openModal.mockReset());

  it("renders nothing while hidden", () => {
    useMovies.mockReturnValue({ movies: [] });
    useInfoModal.mockReturnValue({ openModal });

    const { container } = render(<InfoModal onClose={vi.fn()} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows a free film with its details, license and source", () => {
    show([makeMovie({ previewStart: 36 })]);

    const dialog = screen.getByRole("dialog", { name: "Sintel" });
    expect(dialog).toHaveAttribute("open");
    expect(within(dialog).getByText("2010")).toBeInTheDocument();
    expect(within(dialog).getByText("15 min")).toBeInTheDocument();
    expect(within(dialog).getByText("Fantasy")).toBeInTheDocument();
    expect(within(dialog).getByText(/searches for her/)).toBeInTheDocument();
    expect(screen.getByText("Directed by Colin Levy")).toBeInTheDocument();
    expect(screen.getByText(/under CC BY 3.0/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Visit the film's page" }),
    ).toHaveAttribute("href", "https://example.test/sintel");
    expect(video()).toHaveAttribute("autoplay");
    expect(video()).toHaveAttribute(
      "src",
      "https://example.test/sintel-720.mp4#t=36",
    );
  });

  it("previews the lighter file when there is one", () => {
    show([makeMovie({ previewUrl: "https://example.test/sintel-480.mp4" })]);

    expect(video()).toHaveAttribute("src", "https://example.test/sintel-480.mp4");
  });

  it("starts muted and lets the sound be switched", async () => {
    show([makeMovie()]);
    expect(video().muted).toBe(true);

    await userEvent.click(screen.getByRole("button", { name: "Turn sound on" }));
    expect(video().muted).toBe(false);

    await userEvent.click(
      screen.getByRole("button", { name: "Turn sound off" }),
    );
    expect(video().muted).toBe(true);
  });

  it("hands trailers to the YouTube player, with nothing on top of it", () => {
    show([makeTrailer()], "t1");

    const player = screen.getByTestId("react-player");
    expect(player).toHaveAttribute("src", "https://www.youtube.com/watch?v=abc");
    expect(player).toHaveAttribute("controls");
    expect(player).toHaveAttribute("data-playing", "true");
    expect((player as HTMLVideoElement).muted).toBe(true);
    expect(screen.queryByRole("button", { name: /sound/ })).toBeNull();
    expect(screen.getByText("Trailer")).toBeInTheDocument();
    expect(screen.queryByText(/Free to share/)).toBeNull();
    expect(
      screen.getByRole("link", { name: "Open on YouTube" }),
    ).toBeInTheDocument();
  });

  it("starts nothing by itself for visitors who prefer less motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));

    const { unmount } = show([makeTrailer()], "t1");
    expect(screen.getByTestId("react-player")).toHaveAttribute(
      "data-playing",
      "false",
    );
    unmount();

    show([makeMovie()]);
    expect(video()).not.toHaveAttribute("autoplay");
  });

  it("leaves out whatever an older row doesn't have", () => {
    show([
      makeMovie({ row: null, year: null, director: null, sourceUrl: null }),
    ]);

    expect(screen.getByRole("dialog", { name: "Sintel" })).toBeInTheDocument();
    expect(screen.queryByText(/Directed by/)).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("More like this")).toBeNull();
  });

  it("suggests what follows in the same row, wrapping at the end", async () => {
    const fantasy = ["a", "b", "c", "d", "e", "f", "g", "h"].map((id) =>
      makeMovie({ id, title: `Film ${id}` }),
    );
    show(
      [...fantasy, makeMovie({ id: "x", title: "Other", row: "Drama" })],
      "f",
    );

    const related = screen.getByRole("region", { name: "More like this" });
    expect(
      within(related)
        .getAllByText(/^Film/)
        .map((node) => node.textContent),
    ).toEqual(["Film g", "Film h", "Film a", "Film b", "Film c", "Film d"]);

    await userEvent.click(within(related).getByText("Film g"));
    expect(openModal).toHaveBeenCalledWith("g");
  });

  it("waits for the catalogue when it has not loaded yet", () => {
    show(undefined);

    const dialog = screen.getByRole("dialog", { name: "Loading title" });
    expect(dialog.querySelector('[aria-busy="true"]')).toBeInTheDocument();
  });

  it("closes from its button", async () => {
    const { onClose } = show([makeMovie()]);

    await userEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalled();
    expect(document.querySelector("dialog")).not.toHaveAttribute("open");
  });

  it("closes on the backdrop but not on its content", async () => {
    const { onClose } = show([makeMovie()]);

    await userEvent.click(screen.getByText(/searches for her/));
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalled();
  });

  it("closes when the browser closes the dialog, as Esc does", () => {
    const { onClose } = show([makeMovie()]);

    fireEvent(screen.getByRole("dialog"), new Event("close"));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("opens only once under Strict Mode", () => {
    useMovies.mockReturnValue({ movies: [makeMovie()] });
    useInfoModal.mockReturnValue({ movieId: "m1", openModal });
    const showModal = vi.spyOn(HTMLDialogElement.prototype, "showModal");

    render(
      <StrictMode>
        <InfoModal visible onClose={vi.fn()} />
      </StrictMode>,
    );

    expect(showModal).toHaveBeenCalledOnce();
  });
});
