import { useRouter } from "next/navigation";
import { BsFillPlayFill } from "react-icons/bs";

interface PlayButtonProps {
  movieId: string;
  /** Icon only, for the corner of a card. Needs `title` to say what it plays. */
  compact?: boolean;
  title?: string;
}

const PlayButton: React.FC<PlayButtonProps> = ({ movieId, compact, title }) => {
  const router = useRouter();
  const play = () => router.push(`/watch/${movieId}`);

  if (compact) {
    return (
      <button
        type="button"
        onClick={play}
        aria-label={`Play ${title}`}
        className="grid size-9 place-items-center rounded-full bg-white text-black transition hover:bg-neutral-300"
      >
        <BsFillPlayFill size={22} className="ml-0.5" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={play}
      className="flex items-center gap-1.5 rounded-md bg-white py-2.5 pl-4 pr-6 font-semibold text-black transition hover:bg-neutral-300"
    >
      <BsFillPlayFill size={24} />
      Play
    </button>
  );
};

export default PlayButton;
