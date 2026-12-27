import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "../../libs/serverAuth";
import viewerOf from "../../libs/viewerOf";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    const { user, profile } = await serverAuth(req, res);

    return res.status(200).json(viewerOf(user, profile.id));
  } catch (error: any) {
    return res.status(400).end();
  }
}
