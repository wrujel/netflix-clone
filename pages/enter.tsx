import type { InferGetServerSidePropsType, NextPageContext } from "next";
import { getSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

import Stage from "../components/auth/Stage";
import Ticket from "../components/auth/Ticket";
import { DESTINATION, ENTRANCE_MS } from "../libs/entrance";
import { prefersReducedMotion } from "../libs/motion";

/** Long enough to see whose ticket it is before it tears. */
const READ_MS = 900;

export async function getServerSideProps(context: NextPageContext) {
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/auth",
        permanent: false,
      },
    };
  }

  return {
    props: { holder: session.user?.name || session.user?.email || "" },
  };
}

/**
 * Google and GitHub sign in on their own sites, so the visitor comes back here to
 * have the ticket torn. The other ways in never leave pages/auth.tsx.
 */
const Enter = ({
  holder,
}: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  const router = useRouter();
  const [torn, setTorn] = useState(false);

  useEffect(() => {
    // `replace`, so that Back doesn't play the entrance again.
    const leave = () => void router.replace(DESTINATION);
    if (prefersReducedMotion()) return leave();

    const timers = [
      setTimeout(() => setTorn(true), READ_MS),
      setTimeout(leave, READ_MS + ENTRANCE_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [router]);

  return (
    <Stage title="Enjoy the show" isTorn={torn}>
      <Ticket holder={holder} isVoid={false}>
        <h1 className="text-3xl font-black leading-none tracking-tight text-balance font-stretch-expanded md:text-4xl">
          Enjoy the show
        </h1>
        <p className="mt-4">You&apos;re signed in. Your screen is this way.</p>
      </Ticket>
    </Stage>
  );
};

export default Enter;
