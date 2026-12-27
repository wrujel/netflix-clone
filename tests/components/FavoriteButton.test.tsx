import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import FavoriteButton from "../../components/FavoriteButton";
import type { Viewer } from "../../libs/profiles";
import { kid, viewer } from "../helpers/viewer";

const { post, patch, useCurrentUser, mutate, mutateFavorites } = vi.hoisted(
  () => ({
    post: vi.fn(),
    patch: vi.fn(),
    useCurrentUser: vi.fn(),
    mutate: vi.fn(),
    mutateFavorites: vi.fn(),
  }),
);

vi.mock("axios", () => ({ default: { post, patch } }));
vi.mock("../../hooks/useCurrentUser", () => ({ default: useCurrentUser }));
vi.mock("../../hooks/useFavorites", () => ({
  default: () => ({ mutate: mutateFavorites }),
}));

const press = async (current: Viewer | undefined, name: string) => {
  useCurrentUser.mockReturnValue({ data: current, mutate });
  render(<FavoriteButton movieId="m1" />);
  await userEvent.click(screen.getByRole("button", { name }));
};

describe("FavoriteButton", () => {
  beforeEach(() => {
    for (const mock of [post, patch, mutate, mutateFavorites]) mock.mockReset();
  });

  it("adds a title that isn't on the list of whoever is watching", async () => {
    // Ada, on the same account, does have this one.
    post.mockResolvedValueOnce({ data: "updated" });

    await press(viewer({ profile: kid }), "Add to My List");

    expect(post).toHaveBeenCalledWith("/api/favorite", { movieId: "m1" });
    expect(patch).not.toHaveBeenCalled();
    expect(mutate).toHaveBeenCalledWith("updated");
    expect(mutateFavorites).toHaveBeenCalledOnce();
  });

  it("removes a title that is on it", async () => {
    patch.mockResolvedValueOnce({ data: "updated" });

    await press(viewer(), "Remove from My List");

    expect(patch).toHaveBeenCalledWith("/api/favorite", { movieId: "m1" });
    expect(post).not.toHaveBeenCalled();
    expect(mutate).toHaveBeenCalledWith("updated");
  });

  it("offers to add before the user has loaded", async () => {
    post.mockResolvedValueOnce({ data: "updated" });

    await press(undefined, "Add to My List");

    expect(post).toHaveBeenCalledOnce();
  });
});
