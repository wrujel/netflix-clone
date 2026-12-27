import type { Movie } from "@prisma/client";
import useSWR from "swr";
import fetcher from "../libs/fetcher";

const useMovie = (id?: string) => {
  const { data, error, isLoading } = useSWR<Movie>(
    id ? `/api/movies/${id}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
      revalidateOnReconnect: false,
    }
  );

  return {
    data,
    isLoading,
    error,
  };
};

export default useMovie;
