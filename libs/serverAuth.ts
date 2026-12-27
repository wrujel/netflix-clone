import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";

import prismadb from "./prismadb";
import { pickProfile, PROFILE_COOKIE } from "./profiles";
import { authOptions } from "../pages/api/auth/[...nextauth]";

const serverAuth = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.email) {
    throw new Error("Not authenticated");
  }

  const user = await prismadb.user.findUnique({
    where: {
      email: session.user.email,
    },
  });

  if (!user) {
    throw new Error("Not authenticated");
  }

  // The id only picks among this account's own profiles, so a made-up cookie
  // can't reach anybody else's.
  return { user, profile: pickProfile(user, req.cookies[PROFILE_COOKIE]) };
};

export default serverAuth;
