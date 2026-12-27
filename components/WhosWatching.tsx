import { useState, type ReactNode } from "react";
import { BsPencil, BsPlusLg } from "react-icons/bs";
import useProfiles from "../hooks/useProfiles";
import {
  AVATARS,
  MAX_PROFILES,
  type AvatarName,
  type Profile,
} from "../libs/profiles";
import Avatar from "./Avatar";
import ProfileForm from "./ProfileForm";

interface WhosWatchingProps {
  /** Opens with the profiles ready to edit. */
  startManaging?: boolean;
  /** Called once a profile has been picked. */
  onChoose?: () => void;
}

const SIZE = "w-28 sm:w-36 md:w-40";

const Tile = ({
  label,
  spokenLabel,
  onSelect,
  children,
}: {
  label: string;
  /** For screen readers, when the picture says more than the label. */
  spokenLabel?: string;
  onSelect: () => void;
  children: ReactNode;
}) => (
  <li>
    <button
      type="button"
      onClick={onSelect}
      aria-label={spokenLabel}
      className={`group block rounded-md ${SIZE}`}
    >
      <span className="relative block overflow-hidden rounded-md ring-white transition group-hover:ring-4">
        {children}
      </span>
      <span className="mt-4 block truncate text-lg text-smoke transition group-hover:text-white md:text-xl">
        {label}
      </span>
    </button>
  </li>
);

/** The profile picker. The sign-in stage projects it before the page opens. */
const WhosWatching: React.FC<WhosWatchingProps> = ({
  startManaging = false,
  onChoose,
}) => {
  const { viewer, choose, save, remove } = useProfiles();
  const [isManaging, setIsManaging] = useState(startManaging);
  const [editing, setEditing] = useState<Profile | "new" | null>(null);

  const page = (title: string, content: ReactNode) => (
    <div className="flex min-h-svh flex-col items-center justify-center gap-10 px-gutter py-10">
      <h1 className="text-center text-4xl font-extrabold tracking-tight text-balance font-stretch-expanded md:text-6xl">
        {title}
      </h1>
      {content}
    </div>
  );

  if (viewer && editing) {
    const existing = editing === "new" ? undefined : editing;
    const taken = viewer.profiles.map(({ avatar }) => avatar);
    // There are more pictures than profiles, so one is always free.
    const free = (Object.keys(AVATARS) as AvatarName[]).find(
      (avatar) => !taken.includes(avatar),
    )!;
    const close = () => setEditing(null);

    return page(
      existing ? "Edit profile" : "Add profile",
      <ProfileForm
        initial={existing ?? { name: "", avatar: free }}
        onCancel={close}
        onSave={(input) => save(input, existing?.id).then(close)}
        onDelete={
          existing && existing.id !== viewer.id
            ? () => remove(existing.id).then(close)
            : undefined
        }
      />,
    );
  }

  if (!viewer)
    return page(
      "Who's watching?",
      <div
        aria-busy="true"
        aria-label="Loading the profiles"
        className={`animate-pulse ${SIZE}`}
      >
        <div className="aspect-square rounded-md bg-surface" />
        <div className="mx-auto mt-5 h-5 w-24 rounded-sm bg-surface" />
      </div>,
    );

  const { profiles, canEditProfiles } = viewer;
  const managing = isManaging && canEditProfiles;

  return page(
    managing ? "Manage profiles" : "Who's watching?",
    <>
      <ul className="flex flex-wrap justify-center gap-x-6 gap-y-8 md:gap-x-8">
        {profiles.map((profile) => (
          <Tile
            key={profile.id}
            label={profile.name}
            spokenLabel={managing ? `Edit ${profile.name}` : undefined}
            onSelect={() => {
              if (managing) setEditing(profile);
              else void choose(viewer, profile).then(onChoose);
            }}
          >
            <Avatar name={profile.avatar} className="w-full" />
            {managing && (
              <span className="absolute inset-0 grid place-items-center bg-black/60">
                <BsPencil size={30} aria-hidden="true" />
              </span>
            )}
          </Tile>
        ))}
        {canEditProfiles && profiles.length < MAX_PROFILES && (
          <Tile label="Add profile" onSelect={() => setEditing("new")}>
            <span className="grid aspect-square place-items-center bg-surface text-smoke transition group-hover:text-white">
              <BsPlusLg size={44} aria-hidden="true" />
            </span>
          </Tile>
        )}
      </ul>
      {canEditProfiles ? (
        <button
          type="button"
          onClick={() => setIsManaging(!managing)}
          className="rounded-md px-6 py-2.5 text-smoke ring-1 ring-white/40 transition hover:text-white hover:ring-white"
        >
          {managing ? "Done" : "Manage profiles"}
        </button>
      ) : (
        <p className="text-center text-smoke text-balance">
          Everyone with a guest pass shares this profile. Create an account to
          add your own.
        </p>
      )}
    </>,
  );
};

export default WhosWatching;
