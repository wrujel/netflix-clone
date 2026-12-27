import { describe, expect, it, vi } from "vitest";

import { isYouTube, startAt } from "../../libs/media";
import { prefersReducedMotion } from "../../libs/motion";
import publicUser from "../../libs/publicUser";
import rowId from "../../libs/rowId";
import seatFor from "../../libs/seat";

describe("isYouTube", () => {
  it.each([
    ["https://www.youtube.com/watch?v=abc", true],
    ["https://youtu.be/abc", true],
    ["https://video.blender.org/youtube.com/film.mp4", false],
    ["https://example.test/film.mp4", false],
  ])("%s -> %s", (url, expected) => {
    expect(isYouTube(url)).toBe(expected);
  });
});

describe("startAt", () => {
  it("adds a media fragment only when there is something to skip", () => {
    expect(startAt("/film.mp4", 36)).toBe("/film.mp4#t=36");
    expect(startAt("/film.mp4", null)).toBe("/film.mp4");
  });
});

describe("prefersReducedMotion", () => {
  it.each([true, false])("reports the system setting (%s)", (matches) => {
    const matchMedia = vi.fn().mockReturnValue({ matches });
    vi.stubGlobal("matchMedia", matchMedia);

    expect(prefersReducedMotion()).toBe(matches);
    expect(matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });
});

describe("publicUser", () => {
  it("drops the password hash and keeps the rest", () => {
    const user = { id: "u1", name: "Ada", hashedPassword: "$2b$12$secret" };

    expect(publicUser(user as never)).toEqual({ id: "u1", name: "Ada" });
  });
});

describe("rowId", () => {
  it.each([
    ["Sci-Fi", "sci-fi"],
    ["Blockbuster Worlds", "blockbuster-worlds"],
    ["(New!) Drama?", "new-drama"],
  ])("%s -> %s", (title, id) => {
    expect(rowId(title)).toBe(id);
  });
});

describe("seatFor", () => {
  it("has no seat until there is a holder", () => {
    expect(seatFor("  ")).toBe("--");
  });

  it("gives one holder the same seat every time", () => {
    const seat = seatFor("Ada@example.com");

    expect(seat).toMatch(/^[A-M]([1-9]|1\d|2[0-4])$/);
    expect(seatFor(" ada@EXAMPLE.com ")).toBe(seat);
    expect(seatFor("grace@example.com")).not.toBe(seat);
  });
});
