import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

import Document from "../../pages/_document";

// The real parts need the context Next gives them while it renders a page, and
// an <html> can't be mounted inside the test's own document.
vi.mock("next/document", () => ({
  Html: ({ children, ...props }: { children: ReactNode }) => (
    <div data-testid="html" {...props}>
      {children}
    </div>
  ),
  Head: () => null,
  Main: () => <main />,
  NextScript: () => null,
}));

it("declares the page language", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});

  const { getByTestId } = render(<Document />);

  expect(getByTestId("html")).toHaveAttribute("lang", "en");
  expect(getByTestId("html")).toHaveAttribute("data-scroll-behavior", "smooth");
});
