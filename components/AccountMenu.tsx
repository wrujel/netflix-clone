import { signOut } from "next-auth/react";
import useCurrentUser from "../hooks/useCurrentUser";
import Avatar from "./Avatar";

interface AccountMenuProps {
  visible?: boolean;
}

const AccountMenu: React.FC<AccountMenuProps> = ({ visible }) => {
  const { data } = useCurrentUser();

  if (!visible) return null;

  return (
    <div className="absolute right-0 top-full mt-3 w-60 animate-fade-in rounded-md bg-surface p-2 shadow-xl">
      <div className="flex items-center gap-3 p-3">
        <Avatar className="w-8 rounded-md" />
        <p className="truncate text-sm font-medium">{data?.name}</p>
      </div>
      <button
        type="button"
        onClick={() => signOut()}
        className="w-full rounded-sm p-3 text-left text-sm transition hover:bg-white/10"
      >
        Sign out of Netflix
      </button>
    </div>
  );
};

export default AccountMenu;
