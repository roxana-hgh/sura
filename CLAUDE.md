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

Phase 0 and Phase 1 steps 1–4 are done. Waiting for review: floating Quick Capture bar (two modes, UI only, saving not connected), header (search, notifications, account menu), dark mode (Settings, Appearance), mobile layout, and Home (see "Home dashboard" below; the "Ready to review" box is hidden for now, `DueItems.tsx` is kept).

Auth is done: Prisma with `User`, `Session`, `Account` and `Verification`, Better Auth on `/api/auth/*`, `/login`, `/register`, route guards (`RequireAuth`, `GuestOnly`), sign out, and the real name and email. Only `DueItems.tsx`, which is hidden, still uses `mocks/`. Protected endpoints use `middleware/require-auth.ts`; the user id comes only from the session, and every query filters by it.

Profile is done: Settings has a form for name, date of birth, gender and English level (the email is read-only, no avatar yet). These are `additionalFields` of Better Auth on `User`, saved with `authClient.updateUser` and returned with the session. `birthDate` is always a plain `"1995-03-21"` string outside Prisma. Home shows the real level.

Now (moved ahead of Capture Inbox): My Knowledge without AI, one step at a time. 1. List page with search and category filter, mock data (done). 2. Add form, and new categories with a name and a color (done). 3. Open, edit and delete items and categories (done). 4. `KnowledgeItem` and `KnowledgeCategory` models, and `/api/knowledge/items` and `/categories` (done). 5. Connect web to the API with TanStack Query and Axios, mock removed (waiting for review). 6. New item fields `type`, `partOfSpeech`, `pronunciation`, `level` under "More options" in the form, and `language` in the database only (done). 7. `KnowledgeExample` table (multi-line text, translation, note) instead of `examples String[]`, moving the existing examples (done). 8. Small rich text editor (Tiptap) and the `explanation` field (done). 9. Notes: `Note` and `NoteFolder` models, `/api/notes`, the Notes page with folders, the full editor, and links between notes and items (waiting for review; images are not built, see Rich text). See "Knowledge flow".

AI, one step at a time. 1. Client in `api/src/ai/` (done). 2. `POST /api/knowledge/suggestions`, saves nothing (done). 3. "Fill with Sura" in the item form, fills only empty fields (waiting for review). 4. Quick Capture in "Sura" mode with a confirm card (waiting for review). 5. Daily limit per user, `AiUsage` table (waiting for review).

Inbox, one step at a time. 1. `Capture` model and `/api/captures`: list, create, delete; the text can never be changed (done). 2. Inbox mode, the Inbox page, and real captures on Home, in the sidebar, notifications and search (done). 3. Sorting a capture into My Knowledge with Sura or by hand: `POST /api/knowledge/items` with a `captureId` saves the item and sets `sortedAt` in one transaction, so the text leaves the Inbox but stays in the database, linked to the item (done). 4. "From your Inbox" in the panel of an item: the original text and its date, only when it says more than the term. Deleting the item also deletes this text (waiting for review).

Grammar, one step at a time. 1. List page `/grammar` with search, category and level filter, mock data (done). 2. Topic page `/grammar/:id`, read-only (done). 3. Add and edit form on its own page, changes kept in memory only: a. main fields and patterns (done), b. uses and examples (done), c. categories, and deleting a topic (done). 4. a. Models and migration (done), b. `/api/grammar/topics` and `/categories`, with starter categories, also for existing users (done). The list has no explanation, uses or examples, these come with `GET /topics/:id`. 5. Connect web to the API, mock removed (done). My Knowledge keeps its own Grammar starter category. 6. Links to notes: `topicIds` of a note, next to `itemIds` (done). 7. "Fill with Sura": `POST /api/grammar/suggestions` with the title, saves nothing, fills only empty fields (done). Common mistakes go to the examples of the topic itself.

Notes, selected text, one step at a time. 1. A small popover at the selected words of a note with "Knowledge" and "Grammar", under the words on phones, above them on desktop (done). 2. Knowledge opens Sura's card as a popover at the words; Discard is also how the user only asks what they mean (done). 3. Saved words get a mark that keeps only the id, and the item is linked to the note (done). 4. A card on hover (desktop) or tap (phones) with the meaning and Open for the whole item (done). 5. Grammar links the words to a topic, chosen from a list or new with the words as its title (done). 6. The sentence around the words goes to Sura as `context` and becomes the first example, exactly as written (done). 7. `POST /api/grammar/identify`: the main grammar point of the words and the user's own topic about it, saves nothing (done). 8. Grammar asks Sura first: Link to the user's topic, or a filled new topic to save or discard; the list stays one click away (done).

Home dashboard, one step at a time. 1. "Recently added" and "Your library" panels; a category there opens My Knowledge with it chosen (done). 2. "Word to revisit" and a hero button for a real task (Inbox or Quick Capture) instead of the mock review count, which is also gone from the sidebar and notifications (done; the real count is back, see Review). 3. `createdAt` of items in the API, the "Your growth" chart and a real streak: both count the days with a new item, in the time zone of the user (done; the chart is a heat map now). 4. "Recent notes", then mobile, dark mode and empty states (done). 5. New layout: no two rows after each other have the same shape (hero and word, four number tiles, heat map and recent items, three equal panels). The tiles replace the profile card, and "Your growth" is a heat map of 14 weeks (waiting for review). 6. "Recent grammar" in place of "Latest captures", because the Inbox already shows in its tile, the hero button, the sidebar and notifications (done). 7. The streak and "Your growth" also count new grammar topics (done). 8. They also count days with a review, from `GET /api/reviews/days` (done). In the heat map all reviews of a day are one step of the shade, and the big number is still only what was added.

Review, one step at a time, only for items of My Knowledge that have a meaning or a translation. 1. Page `/review` with cards, mock data: the term, then "Show answer", then "Forgot" or "Got it"; a forgotten card comes back once at the end of the session (done). 2. `reviewStep` and `reviewDueOn` on `KnowledgeItem`, a `Review` row for each answer, `GET /api/reviews/due` and `POST /api/reviews`, with tests of the schedule (done). `reviewDueOn` is a calendar day of the user, from the `X-Time-Zone` header (UTC without it). "Got it" only moves an item that is due, "Forgot" always starts it again. Each "Got it" moves the item one step: 1, 3, 7, 14, 30, then 60 days; "Forgot" starts again and is due the next day. A session has up to 20 cards, with at most 10 new items a day. 3. Connect web to the API, mock removed (done). The next card comes after the answer is saved. 4. The number of cards in the next session (at most 20) on the hero button of Home, where Review comes before the Inbox, in the sidebar and notifications (done). 5. Reverse cards, from the meaning to the term, after two "Got it" in a row (`directionOf` in `schedule.ts`); a sentence never turns around, and the term is a blank inside its own meaning (done). 6. "Today" on the Review page, also after a reload: what was forgotten, what was known, and the day of the next review, from `GET /api/reviews/today` (done). Forgotten once is enough for the first list. 7. "Practice these" for the items forgotten today, `GET /api/reviews/practice?cards=forgotten` (done). 8. "Practice more", always available, `?cards=mixed`: 10 mixed cards, mostly weak items, with up to 3 known ones as a surprise, then new ones (`practice.ts`, done).

PWA, one step at a time. 1. Icons from `logo-2.jpeg`, `public/manifest.webmanifest`, and a `theme-color` that follows the theme (done). 2. A small hand-written service worker, `public/sw.js`, that never caches anything, so no `vite-plugin-pwa`; without internet it only shows a message. It runs only in the build, and its text is English only, outside i18n (done). 3. A small install card that slides in from the top, with instructions on iPhone and iPad, where a site cannot open the install window (`features/install/`, done). It shows 4 seconds after the app opens, not while writing, and stays away for 30 days after it is closed. 4. Splash screen, only in the installed app: it is in `index.html`, and `SplashScreen` keeps it until the first page shows (`lib/splash.ts`). iPhone and iPad need one picture for each screen size (`apple-splash.ts`, `public/splash/`) (waiting for review).

## Technical decisions

- Two separate apps, `web/` and `api/`, each with its own `package.json`. No workspace or shared package for now.
- Package manager: `npm`.
- Web libraries: Tailwind 4, shadcn/ui, TanStack Query (server state), Zustand (client UI state only), Axios, Zod, React Hook Form, Lucide React.
- Do not write package versions from memory; check the latest stable version at install time.
- Install a package only when its step arrives.
- Auth: Better Auth, email and password only for now, with database sessions and an `httpOnly` cookie. In development, Vite proxies `/api` to the API.
- Prisma stays on 7 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`) until Better Auth supports 8.
- AI: free providers only for now, called with plain `fetch` in one OpenAI-compatible format. Order: Groq, then Cloudflare Workers AI (GPT-OSS 120B, about 6 seconds and good Persian), then the OpenRouter models in `OPENROUTER_MODELS`; the next one is used when one fails. Groq answers 403 from the user's network, not tested on Vercel yet. Keys are optional. Every AI request of a user goes through `withDailyLimit` (`AI_DAILY_LIMIT`, default 15). The free limits are small, so test with fake answers.
- The API runs with `node --watch --import tsx`, not `tsx watch`: that one hangs at startup under `concurrently` on Windows, because both read stdin.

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
│       ├── layouts/             # AppShell, Sidebar, Topbar, NotFoundPage
│       ├── features/            # home, captures, knowledge, grammar, notes, companion, review, insights, settings, auth, install
│       │   └── <feature>/
│       │       ├── pages/       # one file per route
│       │       ├── components/  # used only by this feature
│       │       ├── hooks/       # queries, mutations
│       │       ├── schemas/     # Zod form schemas
│       │       └── lib/         # everything else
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
    │   ├── modules/             # health, auth, users, preferences, captures, knowledge,
    │   │   └── <module>/        #   notes, agent, reviews, insights
    │   │       ├── <module>.routes.ts
    │   │       ├── <module>.controller.ts
    │   │       ├── <module>.service.ts
    │   │       └── <module>.schema.ts
    │   └── ai/                  # LLM interface, providers/, prompts/
    └── tests/
```

Data path: `route → controller → service → Prisma`. Business logic lives only in services.

Both apps are split by feature:

- Code used by one feature stays in that feature's folder. Move it to `components/common`, `lib` or `middleware` only when a second feature needs it.
- Create a subfolder or file only when it has content; small modules do not need all four files.
- Web: `app/router.tsx` only maps routes to feature pages. Each page and layout loads with `lazy`, so it is a separate file in the build; `ErrorPage` shows when that fails. Use relative imports inside a feature and `@/` for everything outside it.
- API: `app.ts` only mounts module routers. The `auth` module has no controller or service, because Better Auth provides them; its config is `modules/auth/auth.ts`.

## Knowledge flow

The main loop of the product:

1. The user types something new in Quick Capture: a word, phrase, expression, collocation, sentence or grammar point.
2. AI picks the category and fills in the English meaning, examples and usage.
3. The item is stored in My Knowledge, where the user filters by category, opens an item and reviews its meaning and examples.
4. The user can edit everything: change the category, add examples, add a Persian meaning, delete the item. Edits work by hand (form with rich text) and later by asking the agent ("give me more examples").

An item can be in several categories or in none. Deleting a category never deletes its items; they only lose it, and items left without one appear under "No category". Categories belong to the user: each has a name and one of the preset colors (`src/lib/category-colors.ts`). Every user starts with seven: Vocabulary, Expressions, Phrasal verbs, Collocations, Grammar, Sentences, Mistakes. The color always appears next to the name, never alone. AI picks one or more from the user's own list.

Item fields: the form shows term, categories, meanings and examples; everything less important goes under "More options". `type` is a fixed fact about the item, categories are the user's own sorting. Archiving waits until it has a UI.

Rich text: Tiptap, stored as its JSON document (`Json` in Prisma), never as HTML. The API checks the document with a list of allowed nodes and marks (`api/src/lib/rich-text.ts`), and the web app shows it with a read-only editor. A new tool in the editor must be added in both places. Small fields such as `explanation` only get the main tools: bold, italic, underline, bullet and numbered list. Notes get the full editor (`features/notes/lib/note-extensions.ts`), like Samsung Notes: also headings, strikethrough, text and highlight colors, alignment, checklists, links, quotes, divider lines and collapsible parts. A color is saved by its name, so each theme has a readable version in `index.css`. Images wait until we choose where to store the files. Keep all `@tiptap/*` packages on the same version.

Notes: an own section with rich text notes. A note is in one folder or none, and can be linked to many items and grammar topics, and each of these to many notes (join tables). Folders are one level deep. Notes save by themselves while typing (`note-saver.ts`), also before leaving the page, and a new note is only stored once something is written. The web app chooses its id. `PATCH /api/notes/:id` only changes the fields it gets. The list has a short preview, the content comes only with one note. Deleting a folder, item or topic never deletes its notes. Selected words can be marked `knowledgeLink` (`itemId`) or `grammarLink` (`topicId`): the mark keeps only the id, shows a dotted line, and a card shows the item or topic from the user's own list. A deleted item or topic shows no card, but its line stays. Grammar is its own section, see "Grammar".

Grammar: an own section, a topic with its uses and examples. Agreed fields: `GrammarTopic` (`title`, and optional `summary`, `level`, `explanation` as small rich text, `categoryId`; linked to many notes), `GrammarPattern` (`label?`, `pattern`), `GrammarUsage` (`title`, `description?` as plain text) and `GrammarExample` (`text`, `wrong?` for a common mistake, `translation?`, `note?`, `usageId?`), the last three with a `position`. `GrammarCategory` has a name and a preset color; a topic is in one or none, and deleting a category keeps its topics. The web app sends examples inside their usage and the API sets `usageId`; deleting a usage deletes its examples, after a warning. No slug, status or source for now.

Build order: manual UI, then API and database (create, read, update, delete), then AI.

Later phase, not now: writing texts to keep and review, speaking answers, texts where words can be highlighted and given a meaning, periodic review, flashcards.

## UI style

Reference: a clean, dense analytics dashboard (screenshots the user shared). Its orange accent is replaced by our burgundy.

- Neutral base: off-white canvas, white cards, gray and dark gray text. Energetic burgundy `#93153A` (`primary`) is the accent, used sparingly. Vivid reds (`highlight`) are only for due dates, alerts and one highlighted bar.
- Cards with hairline borders, slightly rounded corners and very little shadow.
- shadcn sidebar: grouped, small uppercase headings, collapses to icons. The active item has a gray background and a burgundy icon.
- Slim sticky header (56px) with a hairline under it: sidebar toggle, breadcrumb (logo on phones), search (`Ctrl K`), Quick capture, notifications, account menu.
- Large numbers with small gray labels.
- Segmented controls, dark tooltips, a detail panel sliding in from the right (from the inline end in RTL).
- Side panels (sheets): a click outside closes them, the page behind does not scroll, the scrollbar inside is thin (`scrollbar-slim`), and the action buttons stay fixed at the bottom.
- Thin line charts, dot heatmap, bar chart with one highlighted bar.
- Apply these patterns to Sura's screens; do not copy the finance content.
- Mobile: the sidebar collapses, the top row sticks. Filter chips stay on one row that scrolls sideways on every screen size, with the "New category" button fixed after them (icon only on phones).
- Quick Capture is a floating input at the bottom of every page, on all screen sizes, except while a note or the form of a grammar topic is open (`layouts/use-is-writing.ts`). The burgundy "Quick capture" button in the desktop top row moves the cursor to it. It has two modes: "Sura" (default: AI prepares an item and shows it in a card above the bar, where the user saves, edits or discards it; Edit opens the form with the text of the AI) and "Inbox" (by hand: the text goes to the Inbox as written, without AI, and the user sorts it there). Asking Sura questions comes with the Companion.
- Waiting is always visible, and so is every result: a button that runs something gets `isLoading` (spinner), Sura's answers use `SuraWaiting`, lists that load use a skeleton or spinner. An error says what to do and stays next to its button; a success that closes its card leaves a short message.
- Buttons, inputs and nav rows are pills; cards use `rounded-2xl`.
- Type scale (px): 12 `text-xs`, 13 `text-sm` (body), 15 `text-section` (section titles), 16 `text-base`, 18 `text-heading`, 22 `text-2xl` (page and hero titles), 32 `text-title` (login and register, Home hero and its big numbers), 44 `text-display`. One `h1` per page.
- Pages use a 12-column grid inside a `@container`; breakpoints follow the content width, not the screen.

- Dark mode: `.dark` on `<html>`, chosen in Settings and saved in `localStorage` (`src/lib/theme.ts`); light is the default. Its colors are in `src/index.css`. Always use tokens, and `accent-foreground` (not `primary`) for burgundy text and icons, so both themes stay readable.

Color tokens and fonts: AGENTS.md section 11 (light theme).

- Reusable UI comes from shadcn/ui: add it with `npx shadcn add <name>` into `components/ui/` and put Sura's look there once (never overwrite the files we already changed). Do not hand-write a dialog, sheet, field or input in a feature. Our own combinations of these parts, such as `FormField` and `ConfirmDialog`, live in `components/common/`.

## Mascot and logo

- Logo sources are in `Sura Mascot/` (`logo-burgundy.png`, `logo-h.png`, `logo-2.jpeg`) and are heavy; never put them in `web/public/`. The app uses small copies: `src/assets/brand/logo-mark.webp`, `public/favicon.png`, `public/apple-touch-icon.png`, `public/icons/` (installed app; `maskable-*` is the full picture, because Android cuts its edges).
- `Cute Mascot in a Burgundy Hoodie.png` has an opaque background.
- The 10 numbered poses are transparent but heavy (about 1.5 MB each). Export a small, cropped WebP with a meaningful name to `web/src/assets/mascot/` when a screen needs one. Done: `sura-welcome.webp` (from `1798533359799.png`, not used yet), `sura-reading.webp` (from `1798533404327.png`, used in `AuthLayout`), `sura-wave.webp` (from `1798533455167.png`, used on Home). `1798533418078.png` is inside `web/public/sw.js` as a small data URI, for the offline page.
- `Mascot3D` turns the picture toward the pointer or the focused field (and away from password fields, found by `autocomplete="...-password"`) with a depth map (`<pose>-depth.webp`, one per pose, same framing). It is not a 3D model; a real `.glb` would be needed for walking or full rotation.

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
- [x] 3. i18n setup with English
- [x] 4. React Router and AppShell (sidebar, topbar, mobile)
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
- [x] 3. Sign up and sign in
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
- `api/`: `npm run dev`, `npm test` (Node's own test runner, files in `tests/`), `npm run typecheck`, `npm run build`, `npm start`.
- `web/`: `npm run dev`, `npm run build`, `npm run lint`.
- Root checks: `npm run lint`, `npm run typecheck`, `npm run format`, `npm run format:check`.
- First-time install: `npm install` in the root, `api/` and `web/`.
