import axios from "axios";
import React, { useCallback, useMemo } from "react";
import useCurrentUser from "../hooks/useCurrentUser";
import useFavorites from "../hooks/useFavorites";
import { AiOutlineCheck, AiOutlinePlus } from "react-icons/ai";

interface FavoriteButtonProps {
  movieId: string;
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({ movieId }) => {
  const { mutate: mutateFavorites } = useFavorites();

  const { data: currentUser, mutate } = useCurrentUser();

  const isFavorite = useMemo(() => {
    const list = currentUser?.favoriteIds || [];

    return list.includes(movieId);
  }, [currentUser, movieId]);

  const toggleFavorites = useCallback(async () => {
    let response;

    if (isFavorite) {
      response = await axios.patch("/api/favorite", { movieId });
    } else {
      response = await axios.post("/api/favorite", { movieId });
    }

    const updatedFavoriteIds = response?.data?.favoriteIds;

    mutate({
      ...currentUser,
      favoriteIds: updatedFavoriteIds,
    });
    mutateFavorites();
  }, [movieId, isFavorite, currentUser, mutate, mutateFavorites]);

  const Icon = isFavorite ? AiOutlineCheck : AiOutlinePlus;

  return (
    <button
      type="button"
      onClick={toggleFavorites}
      aria-label={isFavorite ? "Remove from My List" : "Add to My List"}
      title={isFavorite ? "Remove from My List" : "Add to My List"}
      className="grid size-9 place-items-center rounded-full border-2 border-white/80 bg-black/50 text-white transition hover:border-white hover:bg-black/80"
    >
      <Icon size={18} />
    </button>
  );
};

export default FavoriteButton;
