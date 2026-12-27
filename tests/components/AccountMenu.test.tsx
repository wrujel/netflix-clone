import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AccountMenu from "../../components/AccountMenu";
import { ada, kid, viewer } from "../helpers/viewer";

const { signOut, useProfiles, choose } = vi.hoisted(() => ({
  signOut: vi.fn(),
  useProfiles: vi.fn(),
  choose: vi.fn(),
}));

vi.mock("next-auth/react", () => ({ signOut }));
vi.mock("../../hooks/useProfiles", () => ({ default: useProfiles }));

describe("AccountMenu", () => {
  beforeEach(() => {
    choose.mockReset();
    choose.mockResolvedValue(undefined);
    useProfiles.mockReturnValue({ viewer: viewer(), choose });
  });

  it("renders nothing while hidden", () => {
    const { container } = render(<AccountMenu />);

    expect(container).toBeEmptyDOMElement();
  });

  it("switches to somebody else on the account", async () => {
    const onSwitch = vi.fn();
    render(<AccountMenu visible onSwitch={onSwitch} />);
    // Whoever is watching is there too, but not as something to press.
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ada/ })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: /Kid/ }));

    expect(choose).toHaveBeenCalledExactlyOnceWith(viewer(), kid);
    expect(onSwitch).toHaveBeenCalledOnce();
  });

  it("leads to the profiles, except for guests", () => {
    const { unmount } = render(<AccountMenu visible />);
    expect(
      screen.getByRole("link", { name: "Manage profiles" }),
    ).toHaveAttribute("href", "/profiles?manage=1");
    unmount();

    useProfiles.mockReturnValue({
      viewer: viewer({ profiles: [ada], canEditProfiles: false }),
      choose,
    });
    render(<AccountMenu visible />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("signs the user out, even before the profiles have loaded", async () => {
    useProfiles.mockReturnValue({ viewer: undefined, choose });
    render(<AccountMenu visible />);

    await userEvent.click(screen.getByText("Sign out of Netflix"));

    expect(signOut).toHaveBeenCalledOnce();
  });
});
