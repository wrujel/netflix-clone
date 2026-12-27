// Syncs the Movie collection with prisma/catalog.json.
//
//   pnpm catalog:seed             check every link and print what would change
//   pnpm catalog:seed --offline   the same, without checking links
//   pnpm catalog:seed --write     back up the current rows, then apply it
//
// It only ever writes movies. Rows it does not know about are reported and left
// alone; the only deletions are the ids listed in RETIRED.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const flags = new Set(process.argv.slice(2));
const write = flags.has("--write");
const offline = flags.has("--offline");

const here = new URL("./", import.meta.url);
const catalog = JSON.parse(readFileSync(new URL("catalog.json", here), "utf8"));

// Trailers from the original demo data, replaced by the catalog's own.
const RETIRED = [
  "645d22e724b34278e3e4e08a", // Guardianes de la Galaxia: Volumen 3
  "645d497e24b34278e3476353", // John Wick 4
  "645d4a8124b34278e34a2371", // Black Panther: Wakanda Forever
  "645d4a8d24b34278e34a40c9", // Fast & Furious X
  "645d4a9424b34278e34a5434", // Avatar: El sentido del agua
  "645d4a9c24b34278e34a6768", // Los Caballeros del Zodíaco
  "645d4b8624b34278e34cad24", // El Gato con Botas: El último deseo
  "645d4b9524b34278e34cd5cc", // Súper Mario Bros. La película
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const status = async (url, init) => {
  try {
    const response = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(20_000),
    });
    await response.body?.cancel();
    return response.status;
  } catch (error) {
    return error.cause?.code ?? error.name;
  }
};

const isYouTube = (url) => url.includes("youtube.com/");

/** Returns a list of problems; empty when the title can be shown and played. */
const check = async (movie) => {
  const problems = [];

  if (movie.thumbnailUrl.startsWith("/")) {
    if (!existsSync(new URL(`../public${movie.thumbnailUrl}`, here)))
      problems.push(`missing file public${movie.thumbnailUrl}`);
  } else {
    const code = await status(movie.thumbnailUrl, { method: "HEAD" });
    if (code !== 200) problems.push(`artwork answered ${code}`);
  }

  if (isYouTube(movie.videoUrl)) {
    // oEmbed answers 401/403/404 for videos that are private, gone or not embeddable.
    const code = await status(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(movie.videoUrl)}`,
    );
    if (code !== 200) problems.push(`YouTube answered ${code}`);
  } else {
    for (const url of [movie.videoUrl, movie.previewUrl].filter(Boolean)) {
      const code = await status(url, { headers: { Range: "bytes=0-0" } });
      if (code !== 206) problems.push(`${url} answered ${code}, expected 206`);
    }
  }

  return problems;
};

const checkAll = async () => {
  const queue = [...catalog];
  const failures = [];
  const worker = async () => {
    for (let movie = queue.shift(); movie; movie = queue.shift()) {
      const problems = await check(movie);
      if (problems.length) failures.push({ title: movie.title, problems });
      // The hosts throttle bursts, so keep the pace gentle.
      await wait(150);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  return failures;
};

const changedFields = (current, next) =>
  Object.keys(next).filter((key) => (current[key] ?? null) !== next[key]);

const list = (label, titles) => {
  console.log(`${label}: ${titles.length}`);
  for (const title of titles) console.log(`  ${title}`);
};

const main = async () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const target = new URL(process.env.DATABASE_URL);
  console.log(`Database: ${target.pathname.slice(1) || "(default)"} on ${target.hostname}`);

  if (!offline) {
    console.log(`Checking links for ${catalog.length} titles...`);
    const failures = await checkAll();
    for (const { title, problems } of failures)
      console.error(`  ${title}: ${problems.join("; ")}`);
    if (failures.length)
      throw new Error(`${failures.length} title(s) failed the link check; nothing was written`);
    console.log("  every video and image answered");
  }

  const prisma = new PrismaClient();
  try {
    const current = await prisma.movie.findMany();
    const byId = new Map(current.map((movie) => [movie.id, movie]));
    const known = new Set([...catalog.map((movie) => movie.id), ...RETIRED]);

    const added = catalog.filter((movie) => !byId.has(movie.id));
    const updated = catalog.filter(
      (movie) => byId.has(movie.id) && changedFields(byId.get(movie.id), movie).length,
    );
    const removed = current.filter((movie) => RETIRED.includes(movie.id));

    list("Add", added.map((movie) => movie.title));
    list(
      "Update",
      updated.map(
        (movie) => `${movie.title} (${changedFields(byId.get(movie.id), movie).join(", ")})`,
      ),
    );
    list("Remove", removed.map((movie) => movie.title));
    list(
      "Not in the catalog, left alone",
      current.filter((movie) => !known.has(movie.id)).map((movie) => movie.title),
    );

    if (!write) {
      console.log("\nDry run: nothing was written. Pass --write to apply it.");
      return;
    }

    const backups = new URL("backups/", here);
    mkdirSync(backups, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backup = `movies-${target.pathname.slice(1) || "default"}-${stamp}.json`;
    writeFileSync(new URL(backup, backups), JSON.stringify(current, null, 2));
    console.log(`\nBacked up ${current.length} rows to prisma/backups/${backup}`);

    for (const { id, ...data } of [...added, ...updated])
      await prisma.movie.upsert({ where: { id }, create: { id, ...data }, update: data });
    if (removed.length)
      await prisma.movie.deleteMany({ where: { id: { in: removed.map((movie) => movie.id) } } });

    console.log(`Done: the collection now holds ${await prisma.movie.count()} titles.`);
  } finally {
    await prisma.$disconnect();
  }
};

main().catch((error) => {
  // Prisma puts the connection string in some messages; never echo it.
  console.error(String(error.message).replace(/mongodb(\+srv)?:\/\/\S+/g, "<database url>"));
  process.exitCode = 1;
});
