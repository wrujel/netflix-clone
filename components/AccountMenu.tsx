import Link from "next/link";
import { signOut } from "next-auth/react";
import useProfiles from "../hooks/useProfiles";
import Avatar from "./Avatar";

interface AccountMenuProps {
  visible?: boolean;
  /** Called once someone else is watching. */
  onSwitch?: () => void;
}

const ITEM =
  "flex w-full items-center gap-3 rounded-sm p-3 text-left text-sm transition hover:bg-white/10";

const AccountMenu: React.FC<AccountMenuProps> = ({ visible, onSwitch }) => {
  const { viewer, choose } = useProfiles();

  if (!visible) return null;

  return (
    <div className="absolute right-0 top-full mt-3 w-60 animate-fade-in rounded-md bg-surface p-2 shadow-xl">
      {viewer && (
        <>
          <div className="flex items-center gap-3 p-3">
            <Avatar
              name={viewer.profile.avatar}
              className="w-8 shrink-0 rounded-md"
            />
            <p className="truncate text-sm font-bold">{viewer.profile.name}</p>
          </div>
          {viewer.profiles
            .filter(({ id }) => id !== viewer.profile.id)
            .map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => choose(viewer, profile).then(onSwitch)}
                className={ITEM}
              >
                <Avatar
                  name={profile.avatar}
                  className="w-8 shrink-0 rounded-md"
                />
                <span className="truncate">{profile.name}</span>
              </button>
            ))}
          {viewer.canEditProfiles && (
            <Link href="/profiles?manage=1" className={ITEM}>
              Manage profiles
            </Link>
          )}
          <hr className="my-2 border-white/15" />
        </>
      )}
      <button type="button" onClick={() => signOut()} className={ITEM}>
        Sign out of Netflix
      </button>
    </div>
  );
};

export default AccountMenu;
