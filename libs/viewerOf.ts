import type { User } from "@prisma/client";
import guestEmail from "./guestEmail";
import { pickProfile, profilesOf, type Viewer } from "./profiles";

/** The account as the browser may see it: named fields only, never the hash. */
const viewerOf = (user: User, profileId?: string): Viewer => ({
  id: user.id,
  email: user.email,
  canEditProfiles: user.email !== guestEmail(),
  profiles: profilesOf(user),
  profile: pickProfile(user, profileId),
});

export default viewerOf;
