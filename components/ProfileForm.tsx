import { useState } from "react";
import {
  AVATARS,
  MAX_NAME,
  type AvatarName,
  type Profile,
} from "../libs/profiles";
import Avatar from "./Avatar";

type Input = Pick<Profile, "name" | "avatar">;

interface ProfileFormProps {
  initial: Input;
  onSave: (input: Input) => Promise<void>;
  /** Left out for a new profile, and for the account's own. */
  onDelete?: () => Promise<void>;
  onCancel: () => void;
}

const QUIET =
  "rounded-md px-5 py-2.5 font-semibold text-neutral-200 ring-1 ring-white/40 transition hover:text-white hover:ring-white disabled:opacity-50";

const ProfileForm: React.FC<ProfileFormProps> = ({
  initial,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [name, setName] = useState(initial.name);
  const [avatar, setAvatar] = useState(initial.avatar);
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState("");

  // On success the form is gone, so there is nothing to reset.
  const attempt = async (action: () => Promise<void>) => {
    setPending(true);
    setProblem("");
    try {
      await action();
    } catch (cause: any) {
      setProblem(
        cause.response
          ? "That didn't work. Refresh the page and try again."
          : "We couldn't reach the box office. Check your connection and try again.",
      );
      setPending(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void attempt(() => onSave({ name: name.trim(), avatar }));
      }}
      className="w-full max-w-lg"
    >
      <div className="flex items-center gap-5">
        <Avatar name={avatar} className="w-24 shrink-0 rounded-md sm:w-28" />
        <div className="min-w-0 flex-1">
          <label htmlFor="profile-name" className="text-sm font-semibold">
            Name
          </label>
          <input
            id="profile-name"
            required
            autoFocus
            autoComplete="off"
            pattern=".*\S.*"
            title="Type at least one letter"
            maxLength={MAX_NAME}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 block w-full rounded-md bg-surface px-4 py-3 text-lg outline-none ring-1 ring-white/25 focus:ring-2 focus:ring-white"
          />
        </div>
      </div>

      <fieldset className="mt-8">
        <legend className="text-sm font-semibold">Picture</legend>
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-8">
          {(Object.keys(AVATARS) as AvatarName[]).map((option) => (
            <label key={option} className="cursor-pointer">
              <input
                type="radio"
                name="avatar"
                aria-label={AVATARS[option]}
                checked={avatar === option}
                onChange={() => setAvatar(option)}
                className="peer sr-only"
              />
              <Avatar
                name={option}
                className="w-full rounded-md opacity-60 ring-white ring-offset-3 ring-offset-screen transition hover:opacity-100 peer-checked:opacity-100 peer-checked:ring-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-8"
              />
            </label>
          ))}
        </div>
      </fieldset>

      {problem && (
        <p role="alert" className="mt-6 font-semibold text-[#ff8a8f]">
          {problem}
        </p>
      )}

      {asking && onDelete ? (
        <div className="mt-8">
          <p>
            Delete {initial.name}? This profile&apos;s My List goes with it.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={pending}
              onClick={() => attempt(onDelete)}
              className="rounded-md bg-brand px-5 py-2.5 font-bold text-white transition hover:bg-brand-dark disabled:opacity-50"
            >
              Delete profile
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setAsking(false)}
              className={QUIET}
            >
              Keep it
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-white px-7 py-2.5 font-bold text-black transition hover:bg-white/80 disabled:opacity-50"
          >
            Save
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className={QUIET}
          >
            Cancel
          </button>
          {onDelete && (
            <button
              type="button"
              disabled={pending}
              onClick={() => setAsking(true)}
              className={`${QUIET} sm:ml-auto`}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </form>
  );
};

export default ProfileForm;
