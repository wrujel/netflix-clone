import type { ReactNode } from "react";
import { isAvatar, type AvatarName } from "../libs/profiles";

const DOTS = (
  <g fill="currentColor" stroke="none">
    <circle cx="22" cy="36" r="6" />
    <circle cx="78" cy="36" r="6" />
  </g>
);
const SMILE = <path d="M32 60Q50 76 68 60" />;

/** Each is drawn on a 100 by 100 tile, in the colour of its text. */
const FACES: Record<AvatarName, { tile: string; face: ReactNode }> = {
  blue: {
    tile: "from-[#0a6ee8] to-[#5aa2f2]",
    face: (
      <>
        {DOTS}
        <path d="M43 58Q64 72 84 57" />
      </>
    ),
  },
  red: {
    tile: "from-[#c40812] to-[#ee3b41]",
    face: (
      <>
        <path d="M10 28H90V40Q90 54 74 54Q60 54 56 42H44Q40 54 26 54Q10 54 10 40Z" fill="#fff" />
        <path d="M17 34H41V37Q38 48 27 48Q17 48 17 39Z" fill="#8a0b14" stroke="none" />
        <path d="M59 34H83V39Q83 48 73 48Q62 48 59 37Z" fill="#37c3e6" stroke="none" />
        <path d="M36 70Q50 80 64 70" />
      </>
    ),
  },
  gold: {
    tile: "from-[#dc9f12] to-[#f8cd5c] text-ticket-ink",
    face: (
      <>
        <path d="M15 38Q22 28 29 38M71 38Q78 28 85 38" />
        <path d="M28 56H72Q70 80 50 80Q30 80 28 56Z" fill="currentColor" />
      </>
    ),
  },
  green: {
    tile: "from-[#0f7a45] to-[#3fbf7c]",
    face: (
      <>
        <circle cx="22" cy="36" r="6" fill="currentColor" stroke="none" />
        <path d="M69 38Q78 30 87 38" />
        <path d="M38 60Q60 76 74 56" />
      </>
    ),
  },
  purple: {
    tile: "from-[#5b2bc4] to-[#9a6bf0]",
    face: (
      <>
        <g fill="currentColor" stroke="none">
          <path d="M24 23L28 32L38 33L30 40L33 50L24 44L15 50L18 40L10 33L20 32Z" />
          <path d="M76 23L80 32L90 33L82 40L85 50L76 44L67 50L70 40L62 33L72 32Z" />
        </g>
        {SMILE}
      </>
    ),
  },
  orange: {
    tile: "from-[#d9480f] to-[#ff8a4c]",
    face: (
      <>
        <path d="M14 22Q22 16 30 22M70 22Q78 16 86 22" />
        {DOTS}
        <ellipse cx="50" cy="67" rx="9" ry="11" />
      </>
    ),
  },
  teal: {
    tile: "from-[#0b7285] to-[#3bb8c9]",
    face: (
      <>
        <path d="M13 36Q22 44 31 36M69 36Q78 44 87 36" />
        <path d="M42 64H58" />
      </>
    ),
  },
  pink: {
    tile: "from-[#c2255c] to-[#f783ac]",
    face: (
      <>
        <g fill="currentColor" stroke="none">
          <path d="M23 48C10 38 12 26 19 27Q22 28 23 32Q24 28 27 27C34 26 36 38 23 48Z" />
          <path d="M77 48C64 38 66 26 73 27Q76 28 77 32Q78 28 81 27C88 26 90 38 77 48Z" />
        </g>
        {SMILE}
      </>
    ),
  },
};

interface AvatarProps {
  /** One of AVATARS; anything else, or nothing yet, is the blue one. */
  name?: string;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ name, className = "" }) => {
  const { tile, face } = FACES[isAvatar(name) ? name : "blue"];

  return (
    <svg
      role="img"
      aria-label="Avatar"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`block aspect-square bg-linear-to-b text-white ${tile} ${className}`}
    >
      {face}
    </svg>
  );
};

export default Avatar;
