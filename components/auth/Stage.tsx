import Head from "next/head";
import type { ReactNode } from "react";
import Logo from "../Logo";
import Theatre from "./Theatre";

interface StageProps {
  title: string;
  /** Tears the ticket, opens the curtain and walks into the screen. */
  isTorn: boolean;
  children: ReactNode;
}

const Stage: React.FC<StageProps> = ({ title, isTorn, children }) => (
  <div
    data-torn={isTorn}
    className="relative isolate flex min-h-svh flex-col overflow-hidden"
  >
    <Head>
      <title>{`${title} | Netflix`}</title>
    </Head>
    <Theatre isOpen={isTorn} />

    <header
      className={`bg-linear-to-b from-black/90 to-transparent px-gutter pb-10 pt-6 transition-opacity duration-300 ${
        isTorn ? "opacity-0" : ""
      }`}
    >
      <Logo className="h-7 w-auto md:h-9" />
    </header>

    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pb-12">
      {children}
    </main>
  </div>
);

export default Stage;
