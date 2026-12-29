# CLAUDE.md — Sura

@AGENTS.md

`AGENTS.md` defines the product. This file defines **how, and in what order, we build it**.
Where they differ, this file wins. Build order: structure and packages → initial UI → base API → feature phases.

## Working mode (the user is learning)

- Reply to the user in Persian. Write code, names, comments and project docs in English.
- We write the code together: discuss the approach and agree on it first, then add one **small** piece at a time.
- Before code, say what we are building and why. Before installing a package, say what it is for.
- After each piece, review it together and say how to check that it works.
- Give deeper explanations when the user asks.
- **Wait** for the user's go-ahead before the next step.
- After approval, tick the step and update "Current status".

## Current status

Phase 0, step 2 and Phase 1, step 1 are done. shadcn/ui is initialized (Base UI, RTL, Button only). Phase 0 is done. Phase 1, step 3 (i18n): waiting for review. Next: step 4 (router and AppShell).

## Technical decisions

- Two separate apps, `web/` and `api/`, each with its own `package.json`. No workspace or shared package for now.
- Package manager: `npm`.
- Web libraries: Tailwind 4, shadcn/ui, TanStack Query (server state), Zustand (client UI state only), Axios, Zod, React Hook Form, Lucide React.
- Do not write package versions from memory; check the latest stable version at install time.
- Install a package only when its step arrives.

## Languages

- **UI language:** English by default. Set up i18n from the first component; Persian is added later.
- From the start, every UI string uses an i18n key, and layout uses logical classes only (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`) so RTL works later.
- **Target (learning) language:** English only for now. Store it as a user preference (`targetLanguage`, default `en`) so others can be added. Do not build multi-language workflows.
- **AI explanation language:** a separate preference, independent of the UI language.

## File and folder structure (target)

Create folders only when a step needs them.

```text
Sura/
├── CLAUDE.md
├── AGENTS.md
├── README.md
├── .gitignore
├── Sura Mascot/                 # original artwork, never edit
├── web/                         # React + Vite + TS
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── public/                  # favicon, app icons
│   └── src/
│       ├── main.tsx
│       ├── app/                 # router, providers
│       ├── layouts/             # AppShell, Sidebar, Topbar
│       ├── pages/               # one file per route
│       ├── features/            # captures, knowledge, chat, review, insights, auth, settings
│       │   └── <feature>/       # components, hooks, api, schemas
│       ├── components/
│       │   ├── ui/              # shadcn/ui
│       │   └── common/          # StatCard, EmptyState, Mascot ...
│       ├── lib/                 # api client, query client, utils
│       ├── i18n/                # en.json (fa.json later)
│       ├── mocks/               # temporary UI data, only here
│       ├── styles/              # globals.css, design tokens
│       └── assets/mascot/       # optimized copies
└── api/                         # Express + TS
    ├── package.json
    ├── .env.example
    ├── prisma/                  # schema.prisma, migrations/
    ├── src/
    │   ├── server.ts            # starts the server
    │   ├── app.ts               # builds the Express app
    │   ├── config/              # env validation
    │   ├── middleware/          # errors, auth, validation
    │   ├── lib/                 # prisma client, logger
    │   ├── modules/             # auth, users, preferences, captures, knowledge,
    │   │   └── <module>/        #   agent, reviews, insights
    │   │       ├── <module>.routes.ts
    │   │       ├── <module>.controller.ts
    │   │       ├── <module>.service.ts
    │   │       └── <module>.schema.ts
    │   └── ai/                  # LLM interface, providers/, prompts/
    └── tests/
```

Data path: `route → controller → service → Prisma`. Business logic lives only in services.

## UI style

Reference: a clean, dense analytics dashboard (screenshots the user shared). Its orange accent is replaced by our red.

- Neutral base: off-white canvas, white cards, gray and dark gray text. Red `#7A132C` is the only accent, used sparingly, with light tints of it.
- Cards with hairline borders, slightly rounded corners and very little shadow.
- Grouped left sidebar with small muted headings; the active item has a soft background.
- Large numbers with small gray labels.
- Segmented controls, dark tooltips, a detail panel sliding in from the right (from the inline end in RTL).
- Thin line charts, dot heatmap, bar chart with one highlighted bar.
- Apply these patterns to Sura's screens; do not copy the finance content.
- Mobile: the sidebar collapses and a floating Quick Capture button is always available.

Color tokens and fonts: AGENTS.md section 11.

## Mascot and logo

- `logo.png` is not transparent: the checkerboard is part of the image. It needs a new export before use.
- `Cute Mascot in a Burgundy Hoodie.png` has an opaque background.
- The other 11 files have an alpha channel but are heavy (about 1.5 MB each). In Phase 1 they get meaningful names and small WebP exports.

## Phases

### Phase 0 — Setup (AGENTS Phase 1)

You learn: git, npm, Vite, TypeScript.

- [x] 1. `git init` and `.gitignore`
- [x] 2. Create `web/` with Vite (React + TS) and run it
- [x] 3. Create `api/` with TypeScript and a `GET /health`
- [x] 4. ESLint and Prettier for both
- [x] 5. README with run commands

**Done when:** both apps run separately and lint and typecheck pass.

### Phase 1 — Initial UI

You learn: Tailwind, design tokens, shadcn/ui, routing, i18n.

- [x] 1. Tailwind and color tokens
- [x] 2. Fonts (Inter, Plus Jakarta Sans)
- [ ] 3. i18n setup with English
- [ ] 4. React Router and AppShell (sidebar, topbar, mobile)
- [ ] 5. shadcn/ui and base components (Card, Button, Tabs, Sheet)
- [ ] 6. Prepare mascot images
- [ ] 7. Home page
- [ ] 8. Capture Inbox and Quick Capture dialog
- [ ] 9. My Knowledge (list and detail panel)
- [ ] 10. Companion, Review, Insights and Settings (static versions)

**Done when:** all pages look right on desktop and mobile using `mocks/` data, with no hardcoded UI strings.

### Phase 2 — Base API (AGENTS Phase 1)

You learn: Express, REST, validation, databases, authentication.

- [ ] 1. `app.ts` structure, env validation, error handling
- [ ] 2. PostgreSQL and Prisma, first migration (`User`, `UserPreference`)
- [ ] 3. Sign up and sign in
- [ ] 4. Auth middleware and data ownership
- [ ] 5. User preferences API
- [ ] 6. Connect web to api (CORS, TanStack Query, auth forms)

**Done when:** a user can sign up and sign in, and their preferences persist.

### Phase 3 — Capture and Knowledge (AGENTS Phase 2)

You learn: data modeling, CRUD, search, testing.

- [ ] 1. Capture model and API (raw text is preserved)
- [ ] 2. Real Capture Inbox, statuses and retry
- [ ] 3. Basic URL capture
- [ ] 4. Knowledge models and categories
- [ ] 5. Search, filter, edit, delete
- [ ] 6. Remove these areas' `mocks/` and write tests

### Phase 4 — AI Enrichment (AGENTS Phase 3)

You learn: LLM APIs, structured output, provider error handling.

- [ ] 1. Provider-agnostic interface and first adapter
- [ ] 2. Classification and extraction with Zod-validated output
- [ ] 3. Review and confirmation screen
- [ ] 4. Timeouts, retries, quota limits, prompt-injection defense

### Phase 5 — AI Companion (AGENTS Phase 4)

You learn: agent loop and tool calling.

- [ ] 1. Simple chat with saved conversations
- [ ] 2. Hand-written agent loop with a tool-call limit
- [ ] 3. Knowledge search and teaching tools
- [ ] 4. Streaming replies and visible tool activity

### Phase 6 — Review and memory (AGENTS Phase 5)

- [ ] 1. Simple spaced-repetition scheduling
- [ ] 2. Exercise generation and result tracking
- [ ] 3. Evidence-based Learner Memory
- [ ] 4. Real Insights; remove all remaining `mocks/`

### Later

Persian UI (`fa.json`, Vazirmatn, RTL check), PWA and share target, voice, browser extension, `pgvector`, more target languages.

## Commands

- Root: `npm run dev` runs both apps (web on 5173, API on 3000).
- `api/`: `npm run dev`, `npm run typecheck`, `npm run build`, `npm start`.
- `web/`: `npm run dev`, `npm run build`, `npm run lint`.
- Root checks: `npm run lint`, `npm run typecheck`, `npm run format`, `npm run format:check`.
- First-time install: `npm install` in the root, `api/` and `web/`.
