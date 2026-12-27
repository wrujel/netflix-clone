import type { User } from "@prisma/client";

/** Remembers in the browser who is watching. */
export const PROFILE_COOKIE = "profile";
export const MAX_PROFILES = 5;
export const MAX_NAME = 40;

export const AVATARS = {
  blue: "Blue, smiling",
  red: "Red, in 3D glasses",
  gold: "Gold, laughing",
  green: "Green, winking",
  purple: "Purple, starry-eyed",
  orange: "Orange, surprised",
  teal: "Teal, sleepy",
  pink: "Pink, in love",
};

export type AvatarName = keyof typeof AVATARS;

export const isAvatar = (value: unknown): value is AvatarName =>
  typeof value === "string" && Object.hasOwn(AVATARS, value);

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  favoriteIds: string[];
}

/** What the browser knows about the signed-in account. */
export interface Viewer {
  id: string;
  email: string | null;
  /** False on the shared guest account: its names would show to strangers. */
  canEditProfiles: boolean;
  profiles: Profile[];
  /** Who is watching now. */
  profile: Profile;
}

type Account = Pick<
  User,
  "id" | "name" | "avatar" | "favoriteIds" | "profiles"
>;

/** The account comes first, so accounts older than profiles already have one. */
export const profilesOf = (user: Account): Profile[] => [
  {
    id: user.id,
    name: user.name,
    avatar: user.avatar ?? "blue",
    favoriteIds: user.favoriteIds,
  },
  ...user.profiles,
];

/** The remembered profile, or the first when it is gone or someone else's. */
export const pickProfile = (user: Account, id?: string): Profile => {
  const profiles = profilesOf(user);
  return profiles.find((profile) => profile.id === id) ?? profiles[0];
};
