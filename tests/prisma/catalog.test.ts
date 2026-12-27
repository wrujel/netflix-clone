// @vitest-environment node
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { isYouTube } from "../../libs/media";
import catalog from "../../prisma/catalog.json";

const films = catalog.filter(({ videoUrl }) => !isYouTube(videoUrl));
const youtube = catalog.filter(({ videoUrl }) => isYouTube(videoUrl));

describe("catalog.json", () => {
  it("gives every title its own id and place in the order", () => {
    expect(new Set(catalog.map(({ id }) => id)).size).toBe(catalog.length);
    expect(catalog.map(({ position }) => position)).toEqual(
      catalog.map((_, index) => index + 1),
    );
    for (const { id } of catalog) expect(id).toMatch(/^[0-9a-f]{24}$/);
  });

  it("never lists the same video twice", () => {
    expect(new Set(catalog.map(({ videoUrl }) => videoUrl)).size).toBe(
      catalog.length,
    );
  });

  it.each(films.map((film) => [film.title, film] as const))(
    "%s is free to share, credited and has its artwork",
    (_title, film) => {
      expect(film.kind).toBe("film");
      expect(film.license).toMatch(/^CC BY/);
      expect(film.sourceUrl).toMatch(/^https:/);
      expect(existsSync(`public${film.thumbnailUrl}`)).toBe(true);
    },
  );

  it("keeps YouTube titles off the billboard", () => {
    expect(youtube.length).toBeGreaterThan(0);
    for (const title of youtube) {
      expect(title.featured).toBe(false);
      expect(["trailer", "short"]).toContain(title.kind);
    }
  });

  it("has titles for the billboard to pick from", () => {
    expect(films.some(({ featured }) => featured)).toBe(true);
  });
});
