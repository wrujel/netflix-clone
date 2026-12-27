import { NextApiRequest, NextApiResponse } from "next";

import prismadb from "../../libs/prismadb";
import { isYouTube } from "../../libs/media";
import serverAuth from "../../libs/serverAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    await serverAuth(req, res);

    // The billboard plays silently behind text, which YouTube's player can't
    // do, so only titles with a direct video file qualify.
    let candidates = await prismadb.movie.findMany({
      where: { featured: true },
    });

    if (candidates.length === 0) {
      const movies = await prismadb.movie.findMany();
      candidates = movies.filter((movie) => !isYouTube(movie.videoUrl));
    }

    if (candidates.length === 0) {
      return res.status(404).end();
    }

    const index = Math.floor(Math.random() * candidates.length);

    return res.status(200).json(candidates[index]);
  } catch (error: any) {
    return res.status(400).end();
  }
}
