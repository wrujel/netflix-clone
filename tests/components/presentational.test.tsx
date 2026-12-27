import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import Avatar from "../../components/Avatar";
import Input from "../../components/Input";
import Loading from "../../components/Loading";
import Logo from "../../components/Logo";
import BrowseMenu from "../../components/BrowseMenu";
import NavbarItem from "../../components/NavbarItem";
import PlayButton from "../../components/PlayButton";
import { AVATARS } from "../../libs/profiles";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("Avatar", () => {
  const picture = () => screen.getByRole("img", { name: "Avatar" });

  it("draws a different face for every name", () => {
    const faces = Object.keys(AVATARS).map((name) => {
      const { unmount } = render(<Avatar name={name} />);
      const face = picture().innerHTML;
      unmount();
      return face;
    });

    expect(new Set(faces).size).toBe(8);
  });

  it("is the blue one without a name, or with one it doesn't know", () => {
    const { unmount } = render(<Avatar name="blue" />);
    const blue = picture().outerHTML;
    unmount();

    for (const name of [undefined, "toString"]) {
      const { unmount } = render(<Avatar name={name} />);
      expect(picture().outerHTML).toBe(blue);
      unmount();
    }
  });

  it("forwards a className", () => {
    render(<Avatar className="w-8 rounded-md" />);

    expect(picture()).toHaveClass("w-8", "rounded-md");
  });
});

describe("Logo", () => {
  it("renders the wordmark", () => {
    render(<Logo className="h-4" />);

    const image = screen.getByAltText("Logo");
    expect(image).toBeInTheDocument();
    expect(image).toHaveClass("h-4");
  });
});

describe("Input", () => {
  it("renders a labelled, controlled field", () => {
    render(
      <Input
        id="email"
        label="Email"
        type="text"
        value="viewer@example.com"
        onChange={() => {}}
      />
    );

    const field = screen.getByLabelText("Email");
    expect(field).toHaveValue("viewer@example.com");
    expect(field).toHaveAttribute("type", "text");
    expect(field).toBeRequired();
  });

  it("reports every keystroke to onChange", async () => {
    const onChange = vi.fn();
    render(<Input id="name" label="Username" value="" onChange={onChange} />);

    await userEvent.type(screen.getByLabelText("Username"), "Ada");

    expect(onChange).toHaveBeenCalledTimes(3);
  });
});

describe("NavbarItem", () => {
  it("links to its section and reports the click", async () => {
    const onSelect = vi.fn();
    render(<NavbarItem label="My List" href="#my-list" onSelect={onSelect} />);

    const link = screen.getByRole("link", { name: "My List" });
    expect(link).toHaveAttribute("href", "#my-list");
    await userEvent.click(link);

    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe("BrowseMenu", () => {
  const links = [
    { label: "Home", href: "#top" },
    { label: "Drama", href: "#drama" },
  ];

  it("renders nothing while hidden", () => {
    const { container } = render(
      <BrowseMenu visible={false} links={links} onSelect={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("lists every destination when visible", () => {
    render(<BrowseMenu visible links={links} onSelect={vi.fn()} />);

    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(["#top", "#drama"]);
  });
});

describe("Loading", () => {
  it("announces a default message", () => {
    render(<Loading />);

    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText("Please wait")).toBeInTheDocument();
    expect(screen.getByText("Please wait…")).toBeInTheDocument();
  });

  it("announces a caller-supplied message", () => {
    render(<Loading message="Signing in" />);

    expect(screen.getByText("Signing in")).toBeInTheDocument();
    expect(screen.getByText("Signing in…")).toBeInTheDocument();
  });
});

describe("PlayButton", () => {
  it("navigates to the watch page for its movie", async () => {
    render(<PlayButton movieId="m1" />);

    await userEvent.click(screen.getByRole("button", { name: /play/i }));

    expect(push).toHaveBeenCalledWith("/watch/m1");
  });

  it("names the title when there is only room for the icon", async () => {
    push.mockReset();
    render(<PlayButton movieId="m2" title="Spring" compact />);

    await userEvent.click(screen.getByRole("button", { name: "Play Spring" }));

    expect(push).toHaveBeenCalledWith("/watch/m2");
  });
});
