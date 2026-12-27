import { randomUUID } from "node:crypto";
import type { NextApiRequest, NextApiResponse } from "next";

import prismadb from "../../../libs/prismadb";
import profileInput from "../../../libs/profileInput";
import { MAX_PROFILES } from "../../../libs/profiles";
import serverAuth from "../../../libs/serverAuth";
import viewerOf from "../../../libs/viewerOf";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") return res.status(405).end();

  try {
    const { user, profile } = await serverAuth(req, res);
    const { canEditProfiles, profiles } = viewerOf(user);
    if (!canEditProfiles) return res.status(403).end();
    if (profiles.length >= MAX_PROFILES) return res.status(409).end();

    const input = profileInput(req.body);
    if (!input) return res.status(422).end();

    const updatedUser = await prismadb.user.update({
      where: { id: user.id },
      data: {
        profiles: { push: { ...input, id: randomUUID(), favoriteIds: [] } },
      },
    });

    return res.status(200).json(viewerOf(updatedUser, profile.id));
  } catch (error) {
    console.log(error);

    return res.status(500).end();
  }
}
