# Sura

**Your Personal AI Learning Companion.** Learn with curiosity. Grow with Sura.

Sura helps you capture useful English from anywhere, organize it into a personal knowledge base, understand it with AI, and practice it until you remember it.

## Status

Early development. The web app and the API run, but there are no product features yet. The roadmap is in [CLAUDE.md](CLAUDE.md), and the product definition is in [AGENTS.md](AGENTS.md).

## Stack

- **Web:** React, TypeScript, Vite, Tailwind CSS 4, shadcn/ui
- **API:** Node.js, TypeScript, Express, Prisma, PostgreSQL, Better Auth

## Getting started

You need Node.js, npm and a running PostgreSQL server. The project is developed on Node.js 26.

Each folder has its own dependencies, so install all three:

```bash
npm install
npm install --prefix api
npm install --prefix web
```

Create an empty PostgreSQL database named `sura`. Then copy `api/.env.example` to `api/.env` and set `DATABASE_URL` and `BETTER_AUTH_SECRET`; the file explains both.

Create the tables:

```bash
cd api
npx prisma migrate dev
```

Then, from the project root, start both apps:

```bash
npm run dev
```

| App | URL                          |
| --- | ---------------------------- |
| Web | http://localhost:5173        |
| API | http://localhost:3000/health |

The API reads its settings from `api/.env`. Set `PORT` there to use another port.

## Scripts

Run these from the project root.

| Command                | What it does                  |
| ---------------------- | ----------------------------- |
| `npm run dev`          | Runs the web app and the API  |
| `npm run lint`         | Runs ESLint on both apps      |
| `npm run typecheck`    | Checks TypeScript types       |
| `npm run format`       | Formats files with Prettier   |
| `npm run format:check` | Checks formatting only        |

To build one app: `npm run build --prefix web` or `npm run build --prefix api`.
To run the built API: `npm start --prefix api`.

## Deployment

Every push to `main` deploys both apps on Vercel. It installs the packages, builds, and then runs `prisma migrate deploy` on the production database (the `vercel-build` script in `api/package.json`). If a migration fails, the deployment stops and the previous version stays online. Preview deployments never run migrations.

The Vercel project needs these variables for Production: `DATABASE_URL`, `DATABASE_URL_UNPOOLED` (the direct connection, used only for migrations), `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`.

## Structure

```text
web/    React app
api/    Express API
```

The original mascot artwork (`Sura Mascot/`) is not stored in git.
