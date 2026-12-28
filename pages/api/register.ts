import bcrypt from "bcrypt";
import { NextApiRequest, NextApiResponse } from "next";
import prismadb from "../../libs/prismadb";
import publicUser from "../../libs/publicUser";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  try {
    const { email: rawEmail, password, name } = req.body;
    const email = String(rawEmail ?? "")
      .trim()
      .toLowerCase();

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Enter a valid email" });
      return;
    }

    const user = await prismadb.user.findUnique({
      where: {
        email,
      },
    });

    if (user) {
      return res.status(422).json({ error: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await prismadb.user.create({
      data: {
        email,
        name,
        hashedPassword,
        image: "",
        emailVerified: null,
      },
    });

    return res.status(200).json(publicUser(newUser));
  } catch (error: any) {
    return res.status(400).end();
  }
}
