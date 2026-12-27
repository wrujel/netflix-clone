import type { Movie } from "@prisma/client";
import { groupBy, map } from "lodash";
import { useMemo } from "react";
import useSWR from "swr";
import fetcher from "../libs/fetcher";

export interface MovieRow {
  title: string;
  movies: Movie[];
}

const useMovies = () => {
  const { data, error, isLoading } = useSWR<Movie[]>("/api/movies", fetcher, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  // The API returns catalog order, and groupBy keeps it for rows and titles.
  const rows = useMemo<MovieRow[]>(
    () =>
      map(
        groupBy(data, (movie) => movie.row ?? movie.genre),
        (movies, title) => ({ title, movies }),
      ),
    [data],
  );

  return {
    movies: data,
    rows,
    error,
    isLoading,
  };
};

export default useMovies;
