import { Head, Html, Main, NextScript } from "next/document";

// data-scroll-behavior tells Next to turn smooth scrolling off while it changes
// pages; it stays on for the links to the rows.
export default function Document() {
  return (
    <Html lang="en" data-scroll-behavior="smooth">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
