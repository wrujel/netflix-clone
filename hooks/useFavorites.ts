import type { Movie } from "@prisma/client";
import useSwr from "swr";
import fetcher from "../libs/fetcher";

const useFavorites = () => {
  const { data, error, isLoading, mutate } = useSwr<Movie[]>("/api/favorites", fetcher, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
  return {
    data,
    error,
    isLoading,
    mutate,
  };
};

export default useFavorites;
