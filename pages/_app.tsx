import "../styles/globals.css";
import type { AppProps } from "next/app";
import { Archivo, DotGothic16 } from "next/font/google";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

// Only the sign-in ticket prints in this face, so it is not worth preloading
// on every other page.
const dotMatrix = DotGothic16({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dot",
  preload: false,
});

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <div className={`${archivo.variable} ${dotMatrix.variable} h-full font-sans`}>
      <Component {...pageProps} />
    </div>
  );
}

export default MyApp;
