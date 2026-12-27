import useSWR from "swr";
import fetcher from "../libs/fetcher";
import type { Viewer } from "../libs/profiles";

const useCurrentUser = () => {
  const { data, error, isLoading, mutate } = useSWR<Viewer>(
    "/api/current",
    fetcher,
  );

  return {
    data,
    error,
    isLoading,
    mutate,
  };
};

export default useCurrentUser;
