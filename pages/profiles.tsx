import { NextPageContext } from "next";
import Head from "next/head";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";
import Avatar from "../components/Avatar";
import useCurrentUser from "../hooks/useCurrentUser";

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
    props: {},
  };
}

const Profiles = () => {
  const router = useRouter();
  const { data: user } = useCurrentUser();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-10 px-gutter">
      <Head>
        <title>Who&apos;s watching? | Netflix</title>
      </Head>
      <h1 className="text-center text-4xl font-extrabold tracking-tight text-balance font-stretch-expanded md:text-6xl">
        Who&apos;s watching?
      </h1>
      {user ? (
        <button
          type="button"
          onClick={() => router.push("/")}
          className="group w-36 rounded-md md:w-44"
        >
          <span className="block overflow-hidden rounded-md ring-white transition group-hover:ring-4">
            <Avatar className="w-full" />
          </span>
          <span className="mt-4 block truncate text-xl text-smoke transition group-hover:text-white">
            {user.name}
          </span>
        </button>
      ) : (
        <div
          aria-busy="true"
          aria-label="Loading your profile"
          className="w-36 animate-pulse md:w-44"
        >
          <div className="aspect-square rounded-md bg-surface" />
          <div className="mx-auto mt-5 h-5 w-24 rounded-sm bg-surface" />
        </div>
      )}
    </main>
  );
};

export default Profiles;
