import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import FullPlayer from "../../components/FullPlayer";

const SRC = "https://www.youtube.com/watch?v=abc";

const visitorHasClicked = (hasBeenActive: boolean | undefined) =>
  Object.defineProperty(navigator, "userActivation", {
    configurable: true,
    value: hasBeenActive === undefined ? undefined : { hasBeenActive },
  });

const player = () => screen.getByTestId("react-player") as HTMLVideoElement;

describe("FullPlayer", () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    vi.useRealTimers();
    visitorHasClicked(undefined);
  });

  it("starts with sound for a visitor who came from a click", () => {
    visitorHasClicked(true);

    render(<FullPlayer src={SRC} />);

    expect(player()).toHaveAttribute("src", SRC);
    expect(player()).toHaveAttribute("data-playing", "true");
    expect(player().muted).toBe(false);
  });

  it.each([
    ["the page was opened directly", false],
    ["the browser can't tell", undefined],
  ])("starts muted when %s", (_label, clicked) => {
    visitorHasClicked(clicked);

    render(<FullPlayer src={SRC} />);

    expect(player().muted).toBe(true);
  });

  it("settles for a muted start when sound is refused", () => {
    visitorHasClicked(true);
    render(<FullPlayer src={SRC} />);

    act(() => void vi.advanceTimersByTime(5000));

    expect(player().muted).toBe(true);
  });

  it("keeps the sound once it has started", () => {
    visitorHasClicked(true);
    render(<FullPlayer src={SRC} />);

    fireEvent.play(player());
    act(() => void vi.advanceTimersByTime(60_000));

    expect(player().muted).toBe(false);
  });

  it("stops waiting when the visitor leaves", () => {
    const clearTimer = vi.spyOn(globalThis, "clearTimeout");
    const setTimer = vi.spyOn(globalThis, "setTimeout");
    const { unmount } = render(<FullPlayer src={SRC} />);
    const wait = setTimer.mock.calls.findIndex(([, ms]) => ms === 5000);

    unmount();

    expect(clearTimer).toHaveBeenCalledWith(setTimer.mock.results[wait].value);
  });
});
