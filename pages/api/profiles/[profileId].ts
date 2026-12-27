import type { NextApiRequest, NextApiResponse } from "next";

import prismadb from "../../../libs/prismadb";
import profileInput from "../../../libs/profileInput";
import serverAuth from "../../../libs/serverAuth";
import updateProfile from "../../../libs/updateProfile";
import viewerOf from "../../../libs/viewerOf";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "PATCH" && req.method !== "DELETE")
    return res.status(405).end();

  try {
    const { user, profile } = await serverAuth(req, res);
    const { canEditProfiles, profiles } = viewerOf(user);
    if (!canEditProfiles) return res.status(403).end();

    const id = req.query.profileId as string;
    if (!profiles.some((existing) => existing.id === id))
      return res.status(404).end();

    if (req.method === "DELETE") {
      // The first profile is the account itself.
      if (id === user.id) return res.status(403).end();

      const updatedUser = await prismadb.user.update({
        where: { id: user.id },
        data: { profiles: { deleteMany: { where: { id } } } },
      });

      return res.status(200).json(viewerOf(updatedUser, profile.id));
    }

    const input = profileInput(req.body);
    if (!input) return res.status(422).end();

    const updatedUser = await updateProfile(user, id, input);

    return res.status(200).json(viewerOf(updatedUser, profile.id));
  } catch (error) {
    console.log(error);

    return res.status(500).end();
  }
}
