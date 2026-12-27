import type { Prisma, User } from "@prisma/client";
import prismadb from "./prismadb";

type Change = Pick<
  Prisma.ProfileUpdateInput,
  "name" | "avatar" | "favoriteIds"
>;

/** Saves a change to one profile, wherever that profile is stored. */
const updateProfile = (user: User, id: string, change: Change) =>
  prismadb.user.update({
    where: { id: user.id },
    data:
      id === user.id
        ? change
        : { profiles: { updateMany: { where: { id }, data: change } } },
  });

export default updateProfile;
