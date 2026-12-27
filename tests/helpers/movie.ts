import type { Movie } from "@prisma/client";

/** A complete movie row; pass only the fields the test is about. */
export const makeMovie = (overrides: Partial<Movie> = {}): Movie => ({
  id: "m1",
  title: "Sintel",
  description: "A lone warrior searches for her dragon.",
  videoUrl: "https://example.test/sintel-720.mp4",
  thumbnailUrl: "/images/films/sintel.webp",
  genre: "Fantasy",
  duration: "15 min",
  row: "Fantasy",
  position: 1,
  kind: "film",
  year: 2010,
  director: "Colin Levy",
  license: "CC BY 3.0",
  sourceUrl: "https://example.test/sintel",
  previewUrl: null,
  previewStart: null,
  featured: true,
  ...overrides,
});

export const makeTrailer = (overrides: Partial<Movie> = {}): Movie =>
  makeMovie({
    id: "t1",
    title: "Wonka",
    videoUrl: "https://www.youtube.com/watch?v=abc",
    sourceUrl: "https://www.youtube.com/watch?v=abc",
    kind: "trailer",
    license: null,
    featured: false,
    ...overrides,
  });
