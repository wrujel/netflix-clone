import axios from "axios";
import { mutate } from "swr";
import { PROFILE_COOKIE, type Profile, type Viewer } from "../libs/profiles";
import useCurrentUser from "./useCurrentUser";

const MONTH = 60 * 60 * 24 * 30;

const remember = (id: string) => {
  document.cookie = `${PROFILE_COOKIE}=${id}; path=/; max-age=${MONTH}; samesite=lax`;
};

// It belongs to whoever was watching, so the next one must not see it.
const forgetMyList = () => void mutate("/api/favorites", undefined);

const useProfiles = () => {
  const { data: viewer, mutate: mutateViewer } = useCurrentUser();

  const show = (next: Viewer) => mutateViewer(next, { revalidate: false });

  return {
    viewer,
    choose: async (current: Viewer, profile: Profile) => {
      remember(profile.id);
      forgetMyList();
      await show({ ...current, profile });
    },
    /** Without an id it adds a profile. */
    save: async (input: Pick<Profile, "name" | "avatar">, id?: string) => {
      const { data } = id
        ? await axios.patch<Viewer>(`/api/profiles/${id}`, input)
        : await axios.post<Viewer>("/api/profiles", input);
      await show(data);
    },
    remove: async (id: string) => {
      const { data } = await axios.delete<Viewer>(`/api/profiles/${id}`);
      forgetMyList();
      await show(data);
    },
  };
};

export default useProfiles;
