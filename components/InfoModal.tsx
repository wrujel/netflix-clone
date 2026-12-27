import type { Movie } from "@prisma/client";
import { useEffect, useRef, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { BsVolumeMuteFill, BsVolumeUpFill } from "react-icons/bs";
import ReactPlayer from "react-player";
import useInfoModal from "../hooks/useInfoModal";
import useMovies from "../hooks/useMovies";
import { isYouTube, startAt } from "../libs/media";
import { prefersReducedMotion } from "../libs/motion";
import FavoriteButton from "./FavoriteButton";
import MovieCard from "./MovieCard";
import PlayButton from "./PlayButton";

const RELATED_COUNT = 6;

const ROUND_BUTTON =
  "grid size-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-black";

/** The titles that follow this one in its row, wrapping around at the end. */
const relatedTo = (movie: Movie, movies: Movie[]) => {
  const row = movies.filter(
    (other) => (other.row ?? other.genre) === (movie.row ?? movie.genre),
  );
  const index = row.findIndex((other) => other.id === movie.id);

  return [...row.slice(index + 1), ...row.slice(0, index)].slice(
    0,
    RELATED_COUNT,
  );
};

const Preview: React.FC<{ movie: Movie }> = ({ movie }) => {
  const [muted, setMuted] = useState(true);
  const autoPlay = !prefersReducedMotion();

  if (isYouTube(movie.videoUrl)) {
    // Muted, because browsers refuse to start a video with sound by themselves.
    // YouTube's own controls turn it on.
    return (
      <ReactPlayer
        src={movie.videoUrl}
        playing={autoPlay}
        muted
        controls
        width="100%"
        height="100%"
      />
    );
  }

  return (
    <>
      <video
        className="size-full object-cover"
        autoPlay={autoPlay}
        playsInline
        loop
        muted={muted}
        poster={movie.thumbnailUrl}
        src={startAt(movie.previewUrl ?? movie.videoUrl, movie.previewStart)}
      />
      <button
        type="button"
        onClick={() => setMuted((current) => !current)}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
        className={`${ROUND_BUTTON} absolute bottom-3 right-3`}
      >
        {muted ? <BsVolumeMuteFill size={20} /> : <BsVolumeUpFill size={20} />}
      </button>
    </>
  );
};

const Details: React.FC<{ movie: Movie; related: Movie[] }> = ({
  movie,
  related,
}) => (
  // Keyed by the caller: a new title starts muted and scrolled to the top.
  // YouTube doesn't allow anything on top of its player, so those titles leave a
  // strip above it for the close button.
  <div
    className={`max-h-[inherit] overflow-y-auto overscroll-contain ${
      isYouTube(movie.videoUrl) ? "pt-14" : ""
    }`}
  >
    {/* The artwork shows through until YouTube's player has loaded. */}
    <div
      className="relative aspect-video bg-black bg-cover bg-center"
      style={{ backgroundImage: `url("${movie.thumbnailUrl}")` }}
    >
      <Preview movie={movie} />
    </div>

    <div className="space-y-6 p-5 md:p-8">
      <div className="space-y-4">
        <h2
          id="info-title"
          className="text-2xl font-extrabold leading-tight text-balance font-stretch-expanded md:text-4xl"
        >
          {movie.title}
        </h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-smoke">
          {movie.kind === "trailer" && (
            <li className="rounded-sm bg-white/15 px-1.5 text-white">Trailer</li>
          )}
          {movie.year && <li>{movie.year}</li>}
          <li>{movie.duration}</li>
          <li>{movie.genre}</li>
        </ul>
        <div className="flex items-center gap-3">
          <PlayButton movieId={movie.id} />
          <FavoriteButton movieId={movie.id} />
        </div>
      </div>

      <div className="max-w-[65ch] space-y-3">
        <p className="text-base leading-relaxed md:text-lg">
          {movie.description}
        </p>
        {movie.director && (
          <p className="text-sm text-smoke">Directed by {movie.director}</p>
        )}
        {movie.sourceUrl && (
          <p className="text-sm text-smoke">
            {movie.license && `Free to share under ${movie.license}. `}
            <a
              href={movie.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-white underline underline-offset-4 hover:no-underline"
            >
              {isYouTube(movie.sourceUrl)
                ? "Open on YouTube"
                : "Visit the film's page"}
            </a>
          </p>
        )}
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <h3 id="related-title" className="mb-3 text-lg font-bold">
            More like this
          </h3>
          <div className="grid grid-cols-2 gap-x-2 gap-y-4 md:grid-cols-3">
            {related.map((other) => (
              <MovieCard key={other.id} data={other} />
            ))}
          </div>
        </section>
      )}
    </div>
  </div>
);

interface InfoModalProps {
  visible?: boolean;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ visible, onClose }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const { movieId } = useInfoModal();
  const { movies = [] } = useMovies();
  const movie = movies.find(({ id }) => id === movieId);

  useEffect(() => {
    // showModal() is what brings the focus trap, Esc and the backdrop. It
    // throws on a dialog that is already open, which Strict Mode would cause.
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, [visible]);

  if (!visible) return null;

  // close() hands focus back to the card, but its event arrives a moment later.
  // Waiting for that event could close a title opened in the meantime, so the
  // store is told right away; onClose below is for Esc.
  const close = () => {
    dialog.current?.close();
    onClose();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="info-title"
      onClose={onClose}
      onClick={(event) => {
        // The content covers the dialog, so only the backdrop hits it directly.
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(56rem,calc(100%-1.5rem))] max-w-none animate-dialog-in overflow-hidden rounded-lg bg-[#1b1b1b] p-0 text-white shadow-2xl backdrop:bg-black/80"
    >
      {movie ? (
        <Details
          key={movie.id}
          movie={movie}
          related={relatedTo(movie, movies)}
        />
      ) : (
        <div aria-busy="true" className="aspect-video animate-pulse bg-surface">
          <h2 id="info-title" className="sr-only">
            Loading title
          </h2>
        </div>
      )}
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className={`${ROUND_BUTTON} absolute right-4 top-2`}
      >
        <AiOutlineClose size={20} />
      </button>
    </dialog>
  );
};

export default InfoModal;
