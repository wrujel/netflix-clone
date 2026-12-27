import axios from "axios";
import Head from "next/head";
import { signIn } from "next-auth/react";
import { useRouter } from "next/router";
import { useState } from "react";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

import Curtain from "../components/auth/Curtain";
import Ticket from "../components/auth/Ticket";
import Input from "../components/Input";
import Logo from "../components/Logo";
import { prefersReducedMotion } from "../libs/motion";

const DESTINATION = "/profiles";

/** How long the tear and the curtain take; see [data-torn] in globals.css. */
const EXIT_MS = 1250;

const REFUSED = "refused";

const COPY = {
  login: {
    heading: "Sign in",
    submit: "Sign in",
    pending: "Checking your ticket…",
    question: "New here?",
    toggle: "Create an account",
  },
  register: {
    heading: "Create account",
    submit: "Create account",
    pending: "Printing your ticket…",
    question: "Already have an account?",
    toggle: "Sign in",
  },
};

const problemWith = (cause: any) => {
  if (cause.response?.status === 422)
    return "That email already has an account. Sign in instead.";
  if (cause.message === REFUSED)
    return "That email and password don't match. Check them and try again.";
  return "We couldn't reach the box office. Check your connection and try again.";
};

/** Google and GitHub report their failures by coming back with ?error=. */
const providerProblem = (code: unknown) => {
  if (!code) return null;
  if (code === "OAuthAccountNotLinked")
    return "That email already has an account. Sign in the way you did before.";
  return "That sign-in didn't go through. Try again or use another option.";
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const OPTION =
  "flex items-center justify-center gap-2.5 rounded-md bg-black/65 px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/85 disabled:opacity-50";

const Auth = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [variant, setVariant] = useState<keyof typeof COPY>("login");
  const [pending, setPending] = useState<"form" | "guest" | null>(null);
  const [torn, setTorn] = useState(false);
  // undefined until something happens here; until then the URL may hold one.
  const [problem, setProblem] = useState<string | null>();

  const copy = COPY[variant];
  const message =
    problem === undefined ? providerProblem(router.query.error) : problem;

  const enter = async (credentials: { email: string; password: string }) => {
    const result = await signIn("credentials", {
      ...credentials,
      redirect: false,
    });
    if (result?.error) throw new Error(REFUSED);

    setTorn(true);
    if (!prefersReducedMotion()) await wait(EXIT_MS);
    await router.push(DESTINATION);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProblem(null);
    setPending("form");

    try {
      if (variant === "register")
        await axios.post("/api/register", { email, name, password });
      await enter({ email, password });
    } catch (cause) {
      setProblem(problemWith(cause));
      setPending(null);
    }
  };

  const enterAsGuest = async () => {
    setProblem(null);
    setPending("guest");

    try {
      const { data } = await axios.post("/api/guest");
      await enter(data);
    } catch {
      setProblem("Guest passes aren't available right now. Try again shortly.");
      setPending(null);
    }
  };

  const switchVariant = () => {
    setProblem(null);
    setVariant(variant === "login" ? "register" : "login");
  };

  return (
    <div
      data-torn={torn}
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      <Head>
        <title>{`${copy.heading} | Netflix`}</title>
      </Head>
      <Curtain />

      <header className="bg-linear-to-b from-black/90 to-transparent px-gutter pb-10 pt-6">
        <Logo className="h-7 w-auto md:h-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pb-12">
        <Ticket holder={name || email} isVoid={!!message}>
          <h1 className="pr-24 text-3xl font-black leading-none tracking-tight text-balance font-stretch-expanded md:text-4xl">
            {copy.heading}
          </h1>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {variant === "register" && (
              <Input
                id="name"
                label="Name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <Input
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              id="password"
              label="Password"
              type="password"
              autoComplete={
                variant === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {message && (
              <p role="alert" className="font-semibold text-[#7d0008]">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={pending !== null}
              className="w-full rounded-md bg-ticket-ink py-3 font-bold text-white transition hover:bg-black disabled:opacity-80"
            >
              {pending === "form" ? copy.pending : copy.submit}
            </button>
          </form>

          <p className="mt-4 text-sm">
            {copy.question}{" "}
            <button
              type="button"
              onClick={switchVariant}
              disabled={pending !== null}
              className="font-bold underline underline-offset-4 hover:no-underline"
            >
              {copy.toggle}
            </button>
          </p>
        </Ticket>

        <div
          className={`grid w-full max-w-104 gap-2 transition-opacity md:max-w-176 md:grid-cols-3 ${
            torn ? "opacity-0" : ""
          }`}
        >
          <button
            type="button"
            onClick={enterAsGuest}
            disabled={pending !== null}
            className={OPTION}
          >
            {pending === "guest" ? "Getting your pass…" : "Use a guest pass"}
          </button>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: DESTINATION })}
            disabled={pending !== null}
            className={OPTION}
          >
            <FcGoogle size={20} />
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => signIn("github", { callbackUrl: DESTINATION })}
            disabled={pending !== null}
            className={OPTION}
          >
            <FaGithub size={20} />
            Continue with GitHub
          </button>
        </div>
      </main>
    </div>
  );
};

export default Auth;
