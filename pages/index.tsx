import type { NextPage, NextPageContext } from "next";
import Head from "next/head";
import { getSession } from "next-auth/react";
import Billboard from "../components/Billboard";
import InfoModal from "../components/InfoModal";
import MovieList from "../components/MovieList";
import Navbar from "../components/Navbar";
import SearchResults from "../components/SearchResults";
import useFavorites from "../hooks/useFavorites";
import useInfoModal from "../hooks/useInfoModal";
import useMovies from "../hooks/useMovies";
import useSearch from "../hooks/useSearch";

export async function getServerSideProps(context: NextPageContext) {
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/auth",
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}

const Home: NextPage = () => {
  const { movies = [], rows, error, isLoading } = useMovies();
  const { data: favorites = [] } = useFavorites();
  const { isOpen, closeModal } = useInfoModal();
  const { query } = useSearch();

  return (
    <>
      <Head>
        <title>Home | Netflix</title>
      </Head>
      <InfoModal visible={isOpen} onClose={closeModal} />
      <Navbar />
      {query.trim() ? (
        <main>
          <SearchResults query={query} movies={movies} />
        </main>
      ) : (
        <main className="pb-24">
          <Billboard />
          {isLoading && (
            <div
              aria-busy="true"
              aria-label="Loading titles"
              className="shelf animate-pulse pt-20"
            >
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="aspect-video rounded-md bg-surface"
                />
              ))}
            </div>
          )}
          {error && (
            <p role="alert" className="px-gutter pt-10 text-lg">
              The titles didn&apos;t load. Refresh the page to try again.
            </p>
          )}
          {rows.map(({ title, movies }) => (
            <MovieList key={title} title={title} data={movies} />
          ))}
          <MovieList
            title="My List"
            data={favorites}
            emptyMessage="Nothing here yet. Open any title and press + to keep it here."
          />
        </main>
      )}
    </>
  );
};

export default Home;
