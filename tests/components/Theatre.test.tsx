import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Theatre from "../../components/auth/Theatre";
import { viewer } from "../helpers/viewer";

const { useCurrentUser } = vi.hoisted(() => ({ useCurrentUser: vi.fn() }));

vi.mock("../../hooks/useCurrentUser", () => ({ default: useCurrentUser }));

describe("Theatre", () => {
  beforeEach(() => {
    useCurrentUser.mockReset();
    useCurrentUser.mockReturnValue({ data: viewer() });
  });

  it("keeps the screen blank, and asks for no user, until it opens", () => {
    render(<Theatre isOpen={false} />);

    expect(screen.queryByText("Ada")).not.toBeInTheDocument();
    expect(useCurrentUser).not.toHaveBeenCalled();
  });

  it("projects the page that opens next, for the eyes only", () => {
    const { container } = render(<Theatre isOpen />);

    expect(screen.getByText("Who's watching?")).toBeInTheDocument();
    expect(screen.getByText("Ada")).toBeInTheDocument();
    // The real page says all of this again a moment later.
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("inert");
  });
});
