import type { Movie } from "@prisma/client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import rowId from "../libs/rowId";
import MovieCard from "./MovieCard";

interface MovieListProps {
  title: string;
  data: Movie[];
  /** Shown in place of the cards. Without it an empty row is left out. */
  emptyMessage?: string;
}

const ARROW =
  "grid size-9 place-items-center rounded-full bg-surface text-white transition hover:bg-neutral-600 disabled:opacity-30 disabled:hover:bg-surface";

const MovieList: React.FC<MovieListProps> = ({ title, data, emptyMessage }) => {
  const shelf = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const node = shelf.current;
    if (!node) return;

    setEdges({
      start: node.scrollLeft <= 1,
      end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
    };
  }, [measure, data]);

  const slide = (event: React.MouseEvent<HTMLButtonElement>) => {
    const node = shelf.current as HTMLDivElement;
    const direction = Number(event.currentTarget.value);
    node.scrollBy({ left: direction * node.clientWidth * 0.85 });
  };

  if (data.length === 0 && !emptyMessage) return null;

  const id = rowId(title);
  const fits = edges.start && edges.end;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-20 pt-8 md:pt-10"
    >
      <div className="mb-3 flex h-9 items-center justify-between px-gutter">
        <h2
          id={`${id}-title`}
          className="text-lg font-bold font-stretch-110% md:text-2xl"
        >
          {title}
        </h2>
        {!fits && (
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              value={-1}
              onClick={slide}
              disabled={edges.start}
              aria-label={`Previous ${title} titles`}
              className={ARROW}
            >
              <BsChevronLeft size={16} />
            </button>
            <button
              type="button"
              value={1}
              onClick={slide}
              disabled={edges.end}
              aria-label={`More ${title} titles`}
              className={ARROW}
            >
              <BsChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {data.length === 0 ? (
        <p className="px-gutter text-smoke">{emptyMessage}</p>
      ) : (
        <div ref={shelf} onScroll={measure} className="shelf py-1">
          {data.map((movie) => (
            <MovieCard key={movie.id} data={movie} />
          ))}
        </div>
      )}
    </section>
  );
};

export default MovieList;
