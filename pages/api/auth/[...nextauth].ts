import NextAuth from "next-auth/next";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcrypt";

import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";

import { PrismaAdapter } from "@next-auth/prisma-adapter";

import githubEmail from "../../../libs/githubEmail";
import prismadb from "../../../libs/prismadb";
import { AuthOptions } from "next-auth";

export const authOptions: AuthOptions = {
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      // Safe because `userinfo` below only lets a confirmed email through.
      allowDangerousEmailAccountLinking: true,
      userinfo: {
        url: "https://api.github.com/user",
        async request({ client, tokens }) {
          const accessToken = tokens.access_token!;
          const [profile, email] = await Promise.all([
            client.userinfo(accessToken),
            githubEmail(accessToken),
          ]);
          return { ...profile, email };
        },
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "text",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const email = credentials.email.trim().toLowerCase();
        const user = await prismadb.user.findUnique({
          where: {
            email,
          },
        });

        if (!user || !user.hashedPassword) {
          throw new Error("Email or password is incorrect");
        }

        const isCorrectPassword = await compare(
          credentials.password,
          user.hashedPassword,
        );

        if (!isCorrectPassword) {
          throw new Error("Email or password is incorrect");
        }

        return user;
      },
    }),
  ],
  pages: {
    signIn: "/auth",
  },
  debug: process.env.NODE_ENV === "development",
  adapter: PrismaAdapter(prismadb),
  session: {
    strategy: "jwt",
  },
  jwt: {
    secret: process.env.NEXTAUTH_JWT_SECRET,
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    // Guards next-auth's email-based account linking. Dangerous linking stays on
    // so Google and GitHub still merge, but only in the cases below that are safe.
    async signIn({ user, account, profile }) {
      if (!account || account.type !== "oauth") return true;

      // Google: only trust an email Google itself has verified. The GitHub path
      // already guarantees this through libs/githubEmail.ts.
      if (
        account.provider === "google" &&
        !(profile as { email_verified?: boolean })?.email_verified
      ) {
        return "/auth?error=AccessDenied";
      }

      // Returning visitor whose provider identity is already linked: let them in.
      const linked = await prismadb.account.findUnique({
        where: {
          provider_providerAccountId: {
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          },
        },
        select: { userId: true },
      });
      if (linked || !user.email) return true;

      // Never fold an OAuth sign-in into an existing PASSWORD account it is not
      // linked to yet: that is the pre-hijacking vector. Accounts with no
      // password (OAuth-only) may still auto-link by a matching email.
      const existing = await prismadb.user.findUnique({
        where: { email: user.email },
        select: { hashedPassword: true },
      });
      return existing?.hashedPassword
        ? "/auth?error=OAuthAccountNotLinked"
        : true;
    },
  },
};

export default NextAuth(authOptions);
