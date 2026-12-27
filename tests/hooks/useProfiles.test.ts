import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import useProfiles from "../../hooks/useProfiles";
import { kid, viewer } from "../helpers/viewer";

const { post, patch, remove, mutate, mutateViewer } = vi.hoisted(() => ({
  post: vi.fn(),
  patch: vi.fn(),
  remove: vi.fn(),
  mutate: vi.fn(),
  mutateViewer: vi.fn(),
}));

vi.mock("axios", () => ({ default: { post, patch, delete: remove } }));
vi.mock("swr", () => ({ mutate }));
vi.mock("../../hooks/useCurrentUser", () => ({
  default: () => ({ data: viewer(), mutate: mutateViewer }),
}));

const INPUT = { name: "Grace", avatar: "red" };
const NOW = { revalidate: false };

const profiles = () => renderHook(() => useProfiles()).result.current;

describe("useProfiles", () => {
  beforeEach(() => {
    for (const mock of [post, patch, remove, mutate, mutateViewer])
      mock.mockReset();
    document.cookie = "profile=; path=/; max-age=0";
  });

  it("remembers who was picked and drops the last one's list", async () => {
    await profiles().choose(viewer(), kid);

    expect(document.cookie).toBe("profile=p2");
    expect(mutateViewer).toHaveBeenCalledWith(viewer({ profile: kid }), NOW);
    expect(mutate).toHaveBeenCalledWith("/api/favorites", undefined);
  });

  it("adds a profile", async () => {
    post.mockResolvedValueOnce({ data: "with Grace" });

    await profiles().save(INPUT);

    expect(post).toHaveBeenCalledWith("/api/profiles", INPUT);
    expect(mutateViewer).toHaveBeenCalledWith("with Grace", NOW);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("changes a profile", async () => {
    patch.mockResolvedValueOnce({ data: "renamed" });

    await profiles().save(INPUT, "p2");

    expect(patch).toHaveBeenCalledWith("/api/profiles/p2", INPUT);
    expect(mutateViewer).toHaveBeenCalledWith("renamed", NOW);
  });

  it("deletes a profile and its list", async () => {
    remove.mockResolvedValueOnce({ data: "without Kid" });

    await profiles().remove("p2");

    expect(remove).toHaveBeenCalledWith("/api/profiles/p2");
    expect(mutateViewer).toHaveBeenCalledWith("without Kid", NOW);
    expect(mutate).toHaveBeenCalledWith("/api/favorites", undefined);
  });
});
