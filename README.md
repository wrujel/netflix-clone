<div align='center'>

  [![demo][demo]][demo-link]
  [![status][status]][status-link]
  [![deploy][deploy]](/)
  [![test][tests]][tests-link]

</div>

<div align='center'>
  <a href='/'>
    <img
      src='screenshot.webp'
      alt='Netflix clone home page with a full-width Tears of Steel hero, Play and More Info buttons, and an Action row of movie thumbnails below.'
      width='100%'
    />
  </a>
</div>

<div align='center'>
  <h1>Netflix App with Next</h1>
</div>

<div align='center'>

  [![Next.js][nextjs]][nextjs-link]
  [![TypeScript][typescript]][typescript-link]
  [![Tailwind CSS][tailwindcss]][tailwindcss-link]
  [![React][react]][react-link]
  [![Lodash][lodash]][lodash-link]
  [![Next-Auth][next-auth]][next-auth-link]
  [![Prisma][prisma]][prisma-link]
  [![Axios][axios]][axios-link]
  [![React-Icons][react-icons]][react-icons-link]
  [![SWR][swr]][swr-link]
  [![Zustand][zustand]][zustand-link]
  [![React-Player][react-player]][react-player-link]
  [![MongoDB][mongodb]][mongodb-link]
  [![Vercel][vercel]][vercel-link]

</div>

<div align='center'>
  An app inspired by Netflix, built with Next.js 16, TypeScript, Tailwind CSS, NextAuth, Prisma and MongoDB. Sign in on a cinema ticket with a guest pass, Google, GitHub or email, then browse trailers, films and shorts in rows by genre beneath a random billboard. Preview any title in a dialog, search by name, watch in a full-page player and keep a list of favorites.

  [Demo][demo-link] · [Report issue](/issues) · [Suggest something](/issues)
</div>

## Table of Contents

- [Table of Contents](#table-of-contents)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running locally](#running-locally)
  - [Build](#build)
  - [Loading the catalog](#loading-the-catalog)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Demo](#demo)
- [API Reference](#api-reference)
- [Contributing](#contributing)
- [License](#license)

## Features

- [x] Authentication with Next-Auth (JWT strategy)
- [x] Cinema-ticket sign-in: the stub prints your name and a seat as you type, and a refused sign-in is stamped "Void"
- [x] Cinema entrance: the ticket tears, the curtain opens and the view moves down the aisle into the screen
- [x] Guest pass for one-click access
- [x] Google and GitHub OAuth login
- [x] Email and password login and registration
- [x] Catalog of trailers, films and shorts in rows by genre, from Action and Horror to Anime and Documentary
- [x] Random billboard film on the home page, with a pause button
- [x] Title dialog with a muted preview, details and more titles from the same row
- [x] Search by title that ignores capitals and accents
- [x] Full-page player (React Player) that starts with sound whenever the browser allows it
- [x] Add and remove titles from My List
- [x] Up to five profiles per account, each with a name, one of eight avatars and its own My List (the shared guest account has just one)
- [x] "Who's watching?" page to pick, add, edit and delete profiles, and a switcher in the account menu
- [x] Catalog script that checks every link before it writes to the database
- [x] Browse menu that jumps to any row
- [x] Responsive design with Tailwind CSS
- [x] Dynamic navbar with scroll effect
- [x] Loading placeholders, and animations that respect `prefers-reduced-motion`
- [x] Database with Prisma and MongoDB
- [x] State management with Zustand
- [x] SWR for data fetching and caching
- [x] Unit tests with Vitest and Testing Library
- [x] Deployed on Vercel

## Tech Stack

- [Next.js 16](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React 19](https://react.dev/)
- [Next-Auth](https://next-auth.js.org/)
- [Prisma](https://www.prisma.io/)
- [MongoDB](https://www.mongodb.com/)
- [Axios](https://axios-http.com/)
- [SWR](https://swr.vercel.app/)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [React Player](https://www.npmjs.com/package/react-player)
- [React Icons](https://react-icons.github.io/react-icons/)
- [Lodash](https://lodash.com/)
- [Bcrypt](https://www.npmjs.com/package/bcrypt)
- [Vercel](https://vercel.com/)

## Getting Started

### Prerequisites

- Node.js 24
- pnpm 11
- A MongoDB Atlas account (for database)
- GitHub OAuth credentials (for GitHub login)
- Google OAuth credentials (for Google login), with `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI

### Installation

```bash
git clone https://github.com/wrujel/netflix-clone.git
cd netflix-clone
pnpm install
```

### Running locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build

```bash
pnpm build
```

| Command              | Action                                         |
| :------------------- | :--------------------------------------------- |
| `pnpm dev`           | Starts the dev server at `localhost:3000`      |
| `pnpm build`         | Generates the Prisma client and builds the app |
| `pnpm start`         | Serves the production build                    |
| `pnpm lint`          | Lints the project with ESLint                  |
| `pnpm typecheck`     | Checks the types                               |
| `pnpm test`          | Runs the unit tests                            |
| `pnpm test:coverage` | Runs the unit tests with a coverage report     |
| `pnpm catalog:seed`  | Checks the movie catalog (see below)           |

### Loading the catalog

The home page shows the movies in the database. The catalog lives in `prisma/catalog.json`, and this script brings the database in `DATABASE_URL` in line with it:

```bash
pnpm catalog:seed              # check every link and list what would change
pnpm catalog:seed --offline    # the same, without checking the links
pnpm catalog:seed --write      # back up the current movies, then apply the changes
```

Without `--write` nothing is saved. Movies the catalog doesn't know about are listed and left alone.

## Environment Variables

To run this project, you will need to add the following environment variables to your `.env` file.

| Variable               | Description                               | Required |
| :--------------------- | :---------------------------------------- | :------: |
| `DATABASE_URL`         | MongoDB connection string                 |   Yes    |
| `NEXTAUTH_SECRET`      | Secret for NextAuth.js session encryption |   Yes    |
| `NEXTAUTH_JWT_SECRET`  | Secret for NextAuth.js JWT token signing  |   Yes    |
| `GITHUB_CLIENT_ID`     | GitHub OAuth app client ID                |   Yes    |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth app client secret            |   Yes    |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID                    |   Yes    |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret                |   Yes    |
| `GUEST_EMAIL`          | Email for the shared guest account        |    No    |

## Project Structure

```
/
├── components/
│   ├── auth/
│   │   ├── Stage.tsx
│   │   ├── Theatre.tsx
│   │   └── Ticket.tsx
│   ├── AccountMenu.tsx
│   ├── Billboard.tsx
│   ├── BrowseMenu.tsx
│   ├── FavoriteButton.tsx
│   ├── FullPlayer.tsx
│   ├── InfoModal.tsx
│   ├── Loading.tsx
│   ├── MovieCard.tsx
│   ├── MovieList.tsx
│   ├── Navbar.tsx
│   ├── ProfileForm.tsx
│   ├── SearchResults.tsx
│   ├── WhosWatching.tsx
│   └── ...
├── hooks/
│   ├── useBillboard.ts
│   ├── useCurrentUser.ts
│   ├── useFavorites.ts
│   ├── useInfoModal.ts
│   ├── useMovie.ts
│   ├── useMovies.ts
│   ├── useProfiles.ts
│   └── useSearch.ts
├── libs/
│   ├── fetcher.ts
│   ├── githubEmail.ts
│   ├── prismadb.ts
│   ├── profiles.ts
│   ├── serverAuth.ts
│   └── ...
├── pages/
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth].ts
│   │   ├── movies/
│   │   │   ├── index.ts
│   │   │   └── [movieId].ts
│   │   ├── profiles/
│   │   │   ├── index.ts
│   │   │   └── [profileId].ts
│   │   ├── current.ts
│   │   ├── favorite.ts
│   │   ├── favorites.ts
│   │   ├── guest.ts
│   │   ├── random.ts
│   │   └── register.ts
│   ├── watch/
│   │   └── [movieId].tsx
│   ├── _app.tsx
│   ├── auth.tsx
│   ├── enter.tsx
│   ├── index.tsx
│   └── profiles.tsx
├── prisma/
│   ├── catalog.json
│   ├── schema.prisma
│   └── seed.mjs
├── public/
│   └── images/
├── styles/
│   └── globals.css
├── tests/
├── next.config.js
├── package.json
├── pnpm-lock.yaml
├── postcss.config.js
├── tsconfig.json
└── vitest.config.mts
```

## Demo

You can check out the demo:

[![Demo][demo]][demo-link]

## API Reference

| Method   | Endpoint            | Description                                                 | Auth Required |
| :------- | :------------------ | :---------------------------------------------------------- | :-----------: |
| `POST`   | `/api/register`     | Register a new user                                         |      No       |
| `POST`   | `/api/guest`        | Get guest account credentials                               |      No       |
| `GET`    | `/api/current`      | Get the signed-in account, its profiles and who is watching |      Yes      |
| `POST`   | `/api/profiles`     | Add a profile                                               |      Yes      |
| `PATCH`  | `/api/profiles/:id` | Change a profile's name and avatar                          |      Yes      |
| `DELETE` | `/api/profiles/:id` | Delete a profile and its My List                            |      Yes      |
| `GET`    | `/api/movies`       | List all movies                                             |      Yes      |
| `GET`    | `/api/movies/:id`   | Get movie by ID                                             |      Yes      |
| `GET`    | `/api/random`       | Get a random billboard movie                                |      Yes      |
| `POST`   | `/api/favorite`     | Add a movie to the current profile's favorites              |      Yes      |
| `PATCH`  | `/api/favorite`     | Remove a movie from the current profile's favorites         |      Yes      |
| `GET`    | `/api/favorites`    | List the current profile's favorite movies                  |      Yes      |

The browser remembers who is watching in the `profile` cookie. An account's first profile is the account itself, so it can't be deleted, and the shared guest account can't add or edit profiles.

## Contributing

Contributions are welcome! If you have suggestions or find bugs, please open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the [MIT License](LICENSE).

---

<!-- Badges -->
[nextjs]: https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js
[typescript]: https://img.shields.io/badge/Typescript-007ACC?style=for-the-badge&logo=typescript&logoColor=white&color=blue
[tailwindcss]: https://img.shields.io/badge/Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white
[react]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[lodash]: https://img.shields.io/badge/Lodash-2A2A2A?style=for-the-badge&logo=lodash
[next-auth]: https://img.shields.io/badge/Next--Auth-black?style=for-the-badge&logo=next.js
[prisma]: https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white
[axios]: https://img.shields.io/badge/Axios-671ddf?style=for-the-badge&logo=axios&logoColor=white
[react-icons]: https://img.shields.io/badge/React--Icons-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[swr]: https://img.shields.io/badge/SWR-black?style=for-the-badge&logo=next.js
[zustand]: https://img.shields.io/badge/Zustand-2A2A2A?style=for-the-badge&logo=npm
[react-player]: https://img.shields.io/badge/React--Player-2A2A2A?style=for-the-badge&logo=npm
[mongodb]: https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white
[vercel]: https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white

<!-- Badge links -->
[nextjs-link]: https://nextjs.org/
[typescript-link]: https://www.typescriptlang.org/
[tailwindcss-link]: https://tailwindcss.com/
[react-link]: https://react.dev/
[lodash-link]: https://lodash.com/
[next-auth-link]: https://next-auth.js.org/
[prisma-link]: https://www.prisma.io/
[axios-link]: https://axios-http.com/
[react-icons-link]: https://react-icons.github.io/react-icons/
[swr-link]: https://swr.vercel.app/
[zustand-link]: https://zustand-demo.pmnd.rs/
[react-player-link]: https://www.npmjs.com/package/react-player
[mongodb-link]: https://www.mongodb.com/
[vercel-link]: https://vercel.com/

<!-- Status badges -->
[demo]: https://img.shields.io/badge/🚀%20Live%20Demo-Click%20Here-blue?style=for-the-badge
[demo-link]: https://movies-app-o2ff-git-main-wrujels-projects.vercel.app/
[status]: https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fwrujel%2Fmonitor-repos%2Fmain%2Fdata%2Fnetflix-clone.json
[status-link]: https://github.com/wrujel/monitor-repos
[deploy]: https://img.shields.io/github/deployments/wrujel/netflix-clone/production?style=for-the-badge&label=Deploy
[tests]: https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fwrujel%2Fmonitor-tests%2Fmain%2Fdata%2Fnetflix-clone.json
[tests-link]: https://github.com/wrujel/monitor-tests
