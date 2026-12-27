import type { Movie } from "@prisma/client";
import MovieCard from "./MovieCard";

interface SearchResultsProps {
  query: string;
  movies: Movie[];
}

/** Lowercase and without accents, so "pokemon" finds "Pokémon". */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const SearchResults: React.FC<SearchResultsProps> = ({ query, movies }) => {
  const wanted = plain(query.trim());
  const matches = movies.filter(({ title }) => plain(title).includes(wanted));

  return (
    <section className="min-h-svh px-gutter pb-20 pt-28">
      <h1 role="status" className="text-lg font-bold md:text-2xl">
        {matches.length > 0
          ? `Titles matching “${query.trim()}”`
          : `No titles match “${query.trim()}”`}
      </h1>
      {matches.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-x-2 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {matches.map((movie) => (
            <MovieCard key={movie.id} data={movie} />
          ))}
        </div>
      ) : (
        <p className="mt-2 text-smoke">
          Check the spelling, or try a single word from the title.
        </p>
      )}
    </section>
  );
};

export default SearchResults;
