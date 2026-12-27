import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// findBy*/waitFor default to 1s, which a loaded CI runner can exceed.
configure({ asyncUtilTimeout: 10_000 });

// jsdom has no layout, media playback or modal dialogs. These stand-ins keep the
// state the components read back (`open`, the close event); API tests run in the
// node environment and have no DOM at all.
if (typeof window !== "undefined") {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    // Browsers report it later, never during the call.
    setTimeout(() => this.dispatchEvent(new Event("close")));
  };
  HTMLMediaElement.prototype.play = async function () {
    this.dispatchEvent(new Event("play"));
  };
  HTMLMediaElement.prototype.pause = function () {
    this.dispatchEvent(new Event("pause"));
  };
  Element.prototype.scrollBy = vi.fn();
}

afterEach(() => {
  cleanup();
});
