import type { User } from "@prisma/client";
import { omit } from "lodash";

/** The user record as the browser may see it: never with the password hash. */
const publicUser = (user: User) => omit(user, "hashedPassword");

export default publicUser;
