import type { InferGetServerSidePropsType, NextPageContext } from "next";
import Head from "next/head";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";
import WhosWatching from "../components/WhosWatching";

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
    props: { startManaging: context.query.manage !== undefined },
  };
}

const Profiles = ({
  startManaging,
}: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  const router = useRouter();

  return (
    <main>
      <Head>
        <title>Who&apos;s watching? | Netflix</title>
      </Head>
      <WhosWatching
        startManaging={startManaging}
        onChoose={() => router.push("/")}
      />
    </main>
  );
};

export default Profiles;
