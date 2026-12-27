import { useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";

/** How long to wait for a start with sound before settling for a muted one. */
const SOUND_PATIENCE_MS = 5000;

/**
 * Plays one title, with sound whenever the browser allows it. Browsers do once
 * the visitor has clicked something on the site, so arriving from a Play button
 * has sound and opening the address directly starts muted. Some refuse even
 * after a click, and they do it silently; for those the player starts muted
 * after a moment instead of staying on a still picture.
 */
const FullPlayer: React.FC<{ src: string }> = ({ src }) => {
  const [muted, setMuted] = useState(
    () => !navigator.userActivation?.hasBeenActive,
  );
  const started = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!started.current) setMuted(true);
    }, SOUND_PATIENCE_MS);

    return () => clearTimeout(timer);
  }, []);

  return (
    <ReactPlayer
      src={src}
      playing
      muted={muted}
      onPlay={() => {
        started.current = true;
      }}
      loop
      volume={0.5}
      controls
      width="100%"
      height="100%"
    />
  );
};

export default FullPlayer;
