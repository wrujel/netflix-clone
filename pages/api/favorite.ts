import { NextApiRequest, NextApiResponse } from "next";
import { without } from "lodash";

import prismadb from "../../libs/prismadb";
import serverAuth from "../../libs/serverAuth";
import updateProfile from "../../libs/updateProfile";
import viewerOf from "../../libs/viewerOf";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method === "POST") {
      const { user, profile } = await serverAuth(req, res);

      const { movieId } = req.body;

      const existingMovie = await prismadb.movie.findUnique({
        where: {
          id: movieId,
        },
      });

      if (!existingMovie) {
        throw new Error("Invalid ID");
      }

      const updatedUser = await updateProfile(user, profile.id, {
        favoriteIds: { push: movieId },
      });

      return res.status(200).json(viewerOf(updatedUser, profile.id));
    }

    if (req.method === "PATCH") {
      const { user, profile } = await serverAuth(req, res);

      const { movieId } = req.body;

      const existingMovie = await prismadb.movie.findUnique({
        where: {
          id: movieId,
        },
      });

      if (!existingMovie) {
        throw new Error("Invalid ID");
      }

      const updatedUser = await updateProfile(user, profile.id, {
        favoriteIds: { set: without(profile.favoriteIds, movieId) },
      });

      return res.status(200).json(viewerOf(updatedUser, profile.id));
    }

    return res.status(405).end();
  } catch (error) {
    console.log(error);

    return res.status(500).end();
  }
}
