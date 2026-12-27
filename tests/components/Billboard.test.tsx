import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Billboard from "../../components/Billboard";
import { makeMovie } from "../helpers/movie";

const { useBillboard, useInfoModal, openModal, push } = vi.hoisted(() => ({
  useBillboard: vi.fn(),
  useInfoModal: vi.fn(),
  openModal: vi.fn(),
  push: vi.fn(),
}));

vi.mock("../../hooks/useBillboard", () => ({ default: useBillboard }));
vi.mock("../../hooks/useInfoModal", () => ({ default: useInfoModal }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const pauseButton = { name: "Pause background video" };
const playButton = { name: "Play background video" };

describe("Billboard", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    useBillboard.mockReturnValue({ data: makeMovie({ previewStart: 36 }) });
    useInfoModal.mockReturnValue({ isOpen: false, openModal });
  });

  it("plays the featured film behind its title, past the opening titles", () => {
    const { container } = render(<Billboard />);

    expect(
      screen.getByRole("heading", { name: "Sintel" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/searches for her dragon/)).toBeInTheDocument();
    const video = container.querySelector("video");
    expect(video).toHaveAttribute(
      "src",
      "https://example.test/sintel-720.mp4#t=36",
    );
    expect(video).toHaveAttribute("poster", "/images/films/sintel.webp");
    expect(screen.getByRole("button", pauseButton)).toBeInTheDocument();
  });

  it("can be paused and started again", async () => {
    render(<Billboard />);

    await userEvent.click(screen.getByRole("button", pauseButton));
    await userEvent.click(screen.getByRole("button", playButton));

    expect(screen.getByRole("button", pauseButton)).toBeInTheDocument();
  });

  it("stays still for visitors who prefer less motion, until they ask", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<Billboard />);

    await userEvent.click(screen.getByRole("button", playButton));

    expect(screen.getByRole("button", pauseButton)).toBeInTheDocument();
  });

  it("pauses behind an open dialog", () => {
    const { rerender } = render(<Billboard />);

    useInfoModal.mockReturnValue({ isOpen: true, openModal });
    rerender(<Billboard />);

    expect(screen.getByRole("button", playButton)).toBeInTheDocument();
  });

  it("keeps the poster when the browser refuses to autoplay", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(
      new DOMException("blocked", "NotAllowedError"),
    );

    render(<Billboard />);

    expect(
      await screen.findByRole("button", playButton),
    ).toBeInTheDocument();
  });

  it("opens the dialog and the player for the featured film", async () => {
    render(<Billboard />);

    await userEvent.click(screen.getByRole("button", { name: "More info" }));
    expect(openModal).toHaveBeenCalledWith("m1");

    await userEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(push).toHaveBeenCalledWith("/watch/m1");
  });

  it("holds its space while loading", () => {
    useBillboard.mockReturnValue({ data: undefined });

    const { container } = render(<Billboard />);

    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("steps aside when there is nothing to feature", () => {
    useBillboard.mockReturnValue({ data: undefined, error: new Error("404") });

    const { container } = render(<Billboard />);

    expect(container.querySelector("[aria-busy]")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});
