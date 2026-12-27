import axios from "axios";
import useCurrentUser from "../hooks/useCurrentUser";
import useFavorites from "../hooks/useFavorites";
import type { Viewer } from "../libs/profiles";
import { AiOutlineCheck, AiOutlinePlus } from "react-icons/ai";

interface FavoriteButtonProps {
  movieId: string;
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({ movieId }) => {
  const { mutate: mutateFavorites } = useFavorites();

  const { data: viewer, mutate } = useCurrentUser();

  const isFavorite = !!viewer?.profile.favoriteIds.includes(movieId);

  const toggleFavorites = async () => {
    const { data } = isFavorite
      ? await axios.patch<Viewer>("/api/favorite", { movieId })
      : await axios.post<Viewer>("/api/favorite", { movieId });

    mutate(data);
    mutateFavorites();
  };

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
