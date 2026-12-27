import type { Movie } from "@prisma/client";
import Image from "next/image";
import useInfoModal from "../hooks/useInfoModal";
import FavoriteButton from "./FavoriteButton";
import PlayButton from "./PlayButton";

interface MovieCardProps {
  data: Movie;
}

const MovieCard: React.FC<MovieCardProps> = ({ data }) => {
  const { openModal } = useInfoModal();

  return (
    <article className="group relative">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => openModal(data.id)}
        className="block w-full rounded-md text-left"
      >
        <span className="relative block aspect-video overflow-hidden rounded-md bg-surface">
          <Image
            src={data.thumbnailUrl}
            alt=""
            fill
            sizes="(min-width: 640px) 23vw, 42vw"
            className="object-cover transition group-hover:brightness-75"
          />
          {data.kind === "trailer" && (
            <span className="absolute left-2 top-2 rounded-sm bg-black/80 px-1.5 py-0.5 text-xs font-medium">
              Trailer
            </span>
          )}
        </span>
        <span className="mt-2 block truncate text-sm font-medium">
          {data.title}
        </span>
        <span className="flex gap-3 text-xs text-smoke">
          {data.year && <span>{data.year}</span>}
          <span>{data.duration}</span>
        </span>
      </button>

      {/* Siblings of the card's button, so pressing one never opens the dialog.
          Touch screens can't hover; there the dialog holds the same actions. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-video items-end justify-end gap-2 p-2 opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100 [&>*]:pointer-events-auto [@media(hover:none)]:hidden">
        <PlayButton movieId={data.id} title={data.title} compact />
        <FavoriteButton movieId={data.id} />
      </div>
    </article>
  );
};

export default MovieCard;
