import Head from "next/head";
import { useRouter } from "next/router";
import { AiOutlineArrowLeft } from "react-icons/ai";
import ReactPlayer from "react-player";
import Loading from "../../components/Loading";
import useMovie from "../../hooks/useMovie";

const Watch = () => {
  const router = useRouter();
  const { movieId } = router.query;
  const { data: movie, error } = useMovie(movieId as string);

  return (
    <div className="flex h-dvh flex-col bg-black">
      <Head>
        <title>{`${movie?.title ?? "Watch"} | Netflix`}</title>
      </Head>
      {/* Above the player, never over it: YouTube's own controls need the room. */}
      <header className="flex items-center gap-4 px-4 py-3">
        <button
          type="button"
          onClick={() => router.push("/")}
          aria-label="Back to browse"
          className="grid size-10 shrink-0 place-items-center rounded-full transition hover:bg-white/15"
        >
          <AiOutlineArrowLeft size={24} />
        </button>
        <h1 className="truncate text-lg font-bold md:text-2xl">
          {movie?.title}
        </h1>
      </header>
      <main className="relative min-h-0 flex-1">
        {error ? (
          <p role="alert" className="p-6 text-lg">
            This title didn&apos;t load. Go back and pick it again.
          </p>
        ) : movie ? (
          <ReactPlayer
            loop
            playing
            volume={0.5}
            muted
            controls
            src={movie.videoUrl}
            width="100%"
            height="100%"
          />
        ) : (
          <Loading message="Loading title" />
        )}
      </main>
    </div>
  );
};

export default Watch;
