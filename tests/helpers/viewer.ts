import type { User } from "@prisma/client";
import type { Profile, Viewer } from "../../libs/profiles";

export const ada: Profile = {
  id: "u1",
  name: "Ada",
  avatar: "blue",
  favoriteIds: ["m1"],
};

export const kid: Profile = {
  id: "p2",
  name: "Kid",
  avatar: "gold",
  favoriteIds: ["m2", "m3"],
};

/** Ada's account, which Kid watches on as well. */
export const viewer = (overrides: Partial<Viewer> = {}): Viewer => ({
  id: "u1",
  email: "ada@example.com",
  canEditProfiles: true,
  profiles: [ada, kid],
  profile: ada,
  ...overrides,
});

/** The same account as the database has it. */
export const account = (overrides: Partial<User> = {}) =>
  ({
    id: "u1",
    name: "Ada",
    email: "ada@example.com",
    hashedPassword: "$2b$12$secret",
    avatar: null,
    favoriteIds: ["m1"],
    profiles: [kid],
    ...overrides,
  }) as User;
