import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import WhosWatching from "../../components/WhosWatching";
import type { Viewer } from "../../libs/profiles";
import { ada, kid, viewer } from "../helpers/viewer";

const { useProfiles, choose, save, remove } = vi.hoisted(() => ({
  useProfiles: vi.fn(),
  choose: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("../../hooks/useProfiles", () => ({ default: useProfiles }));

const watching = (current?: Viewer) =>
  useProfiles.mockReturnValue({ viewer: current, choose, save, remove });

const button = (name: string | RegExp) => screen.getByRole("button", { name });
// A profile is found by the end of its button's name; its picture comes first.
const press = (name: string | RegExp) => userEvent.click(button(name));
const heading = (name: string) => screen.getByRole("heading", { name });
const nameField = () => screen.getByLabelText<HTMLInputElement>("Name");

describe("WhosWatching", () => {
  beforeEach(() => {
    for (const mock of [choose, save, remove]) {
      mock.mockReset();
      mock.mockResolvedValue(undefined);
    }
    watching(viewer());
  });

  it("lets a profile in", async () => {
    const onChoose = vi.fn();
    render(<WhosWatching onChoose={onChoose} />);
    expect(heading("Who's watching?")).toBeInTheDocument();

    await press(/Kid$/);

    expect(choose).toHaveBeenCalledExactlyOnceWith(viewer(), kid);
    expect(onChoose).toHaveBeenCalledOnce();
  });

  it("has nothing to press while the profiles are loading", () => {
    watching(undefined);

    render(<WhosWatching />);

    expect(screen.getByLabelText("Loading the profiles")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  describe("adding a profile", () => {
    it("saves the name and picture, then goes back", async () => {
      render(<WhosWatching />);

      await press("Add profile");
      expect(heading("Add profile")).toBeInTheDocument();
      // Blue and gold are taken, so red is the first one free.
      expect(
        screen.getByRole("radio", { name: "Red, in 3D glasses" }),
      ).toBeChecked();
      expect(
        screen.queryByRole("button", { name: "Delete" }),
      ).not.toBeInTheDocument();

      await userEvent.type(nameField(), " Grace ");
      await userEvent.click(screen.getByRole("radio", { name: /Teal/ }));
      await press("Save");

      expect(save).toHaveBeenCalledExactlyOnceWith(
        { name: "Grace", avatar: "teal" },
        undefined,
      );
      expect(heading("Who's watching?")).toBeInTheDocument();
    });

    it("can be cancelled", async () => {
      render(<WhosWatching />);

      await press("Add profile");
      await press("Cancel");

      expect(save).not.toHaveBeenCalled();
      expect(heading("Who's watching?")).toBeInTheDocument();
    });

    it("isn't offered once there are five", () => {
      const more = ["p3", "p4", "p5"].map((id) => ({ ...kid, id }));
      watching(viewer({ profiles: [ada, kid, ...more] }));

      render(<WhosWatching />);

      expect(screen.queryByText("Add profile")).not.toBeInTheDocument();
      expect(button("Manage profiles")).toBeInTheDocument();
    });

    it.each([
      ["the server refused", { response: { status: 409 } }, "Refresh the page"],
      ["there is no connection", new Error("offline"), "Check your connection"],
    ])("explains that %s and keeps what was typed", async (_, cause, text) => {
      save.mockRejectedValueOnce(cause);
      render(<WhosWatching />);
      await press("Add profile");
      await userEvent.type(nameField(), "Grace");

      await press("Save");

      expect(screen.getByRole("alert")).toHaveTextContent(text);
      expect(nameField()).toHaveValue("Grace");
      expect(button("Save")).toBeEnabled();
    });

    it("can't be sent twice", async () => {
      let answer = () => {};
      save.mockReturnValueOnce(
        new Promise<void>((resolve) => (answer = resolve)),
      );
      render(<WhosWatching />);
      await press("Add profile");
      await userEvent.type(nameField(), "Grace");

      await press("Save");

      expect(button("Save")).toBeDisabled();
      await act(async () => answer());
    });
  });

  describe("managing the profiles", () => {
    it("opens a profile to edit instead of letting it in", async () => {
      render(<WhosWatching />);

      await press("Manage profiles");
      expect(heading("Manage profiles")).toBeInTheDocument();
      await press(/Edit Kid$/);

      expect(choose).not.toHaveBeenCalled();
      expect(heading("Edit profile")).toBeInTheDocument();
      expect(nameField()).toHaveValue("Kid");
      expect(screen.getByRole("radio", { name: /Gold/ })).toBeChecked();

      await userEvent.type(nameField(), "do");
      await press("Save");

      expect(save).toHaveBeenCalledExactlyOnceWith(
        { name: "Kiddo", avatar: "gold" },
        "p2",
      );
      expect(heading("Manage profiles")).toBeInTheDocument();
      await press("Done");
      expect(heading("Who's watching?")).toBeInTheDocument();
    });

    it("can start there", () => {
      render(<WhosWatching startManaging />);

      expect(heading("Manage profiles")).toBeInTheDocument();
    });

    it("asks before it deletes", async () => {
      render(<WhosWatching startManaging />);
      await press(/Edit Kid$/);

      await press("Delete");
      expect(screen.getByText(/Delete Kid\?/)).toBeInTheDocument();
      await press("Keep it");
      expect(remove).not.toHaveBeenCalled();

      await press("Delete");
      await press("Delete profile");

      expect(remove).toHaveBeenCalledExactlyOnceWith("p2");
      expect(heading("Manage profiles")).toBeInTheDocument();
    });

    it("can't delete the account's own profile", async () => {
      render(<WhosWatching startManaging />);

      await press(/Edit Ada$/);

      expect(
        screen.queryByRole("button", { name: "Delete" }),
      ).not.toBeInTheDocument();
    });
  });

  it("only lets guests in, and says why", async () => {
    watching(viewer({ profiles: [ada], canEditProfiles: false }));

    render(<WhosWatching startManaging />);

    expect(heading("Who's watching?")).toBeInTheDocument();
    expect(screen.getByText(/shares this profile/)).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await press(/Ada$/);
    expect(choose).toHaveBeenCalledOnce();
  });
});
