import { useEffect, useRef, useState } from "react";
import { AiOutlineInfoCircle } from "react-icons/ai";
import { BsPauseFill, BsPlayFill } from "react-icons/bs";
import useBillboard from "../hooks/useBillboard";
import useInfoModal from "../hooks/useInfoModal";
import { startAt } from "../libs/media";
import { prefersReducedMotion } from "../libs/motion";
import PlayButton from "./PlayButton";

const Billboard = () => {
  const { data: movie, error } = useBillboard();
  const { isOpen, openModal } = useInfoModal();
  const video = useRef<HTMLVideoElement>(null);
  // null until the visitor chooses; until then their motion setting decides.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const node = video.current;
    if (!node) return;

    const paused = choice ? choice === "pause" : prefersReducedMotion();
    if (paused || isOpen) node.pause();
    // Browsers may refuse to autoplay; the poster stays up in that case.
    else node.play().catch(() => {});
  }, [choice, isOpen, movie]);

  if (error) return <div className="h-24" />;

  if (!movie) {
    return (
      <div
        aria-busy="true"
        className="h-[72svh] min-h-104 animate-pulse bg-surface md:h-[86svh]"
      />
    );
  }

  return (
    <section
      aria-label="Featured film"
      className="relative flex h-[72svh] min-h-104 items-end overflow-hidden md:h-[86svh]"
    >
      <video
        ref={video}
        className="absolute inset-0 size-full object-cover"
        playsInline
        muted
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        poster={movie.thumbnailUrl}
        src={startAt(movie.videoUrl, movie.previewStart)}
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-screen to-transparent" />

      <div className="relative w-full space-y-4 px-gutter pb-10 md:space-y-5 md:pb-20">
        <h1 className="max-w-[14ch] text-4xl font-extrabold leading-[0.95] tracking-tight text-balance font-stretch-expanded sm:text-5xl lg:text-7xl">
          {movie.title}
        </h1>
        <p className="line-clamp-3 max-w-[48ch] text-base leading-relaxed md:text-lg">
          {movie.description}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <PlayButton movieId={movie.id} />
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => openModal(movie.id)}
            className="flex items-center gap-2 rounded-md bg-white/20 px-5 py-2.5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/30"
          >
            <AiOutlineInfoCircle size={22} />
            More info
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setChoice(playing ? "pause" : "play")}
        aria-label={playing ? "Pause background video" : "Play background video"}
        className="absolute bottom-10 right-[var(--spacing-gutter)] grid size-10 place-items-center rounded-full border border-white/60 bg-black/40 text-white transition hover:bg-black/70 md:bottom-20"
      >
        {playing ? <BsPauseFill size={20} /> : <BsPlayFill size={20} />}
      </button>
    </section>
  );
};

export default Billboard;
