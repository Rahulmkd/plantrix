# Plantrix

**Plantrix** is a full-stack AI-powered personal productivity platform built as a single **Next.js 16 (App Router)** application with TypeScript, Tailwind CSS v4, Prisma, PostgreSQL, Zod, and Redux Toolkit.

Plan daily tasks, run 7-day weekly sprints, generate AI daily journals ("My Story") with **Google Gemini** or **Groq**, track progress with custom SVG analytics, and manage a personal wishlist — all from one deployable codebase.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture & Project Structure](#architecture--project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Security & Authentication Flow](#security--authentication-flow)
- [Deployment](#deployment)
- [Future Expansion (Habits & Career Roadmaps)](#future-expansion-habits--career-roadmaps)
- [Troubleshooting](#troubleshooting)

---

## Features

- **Authentication & Account Management**
  - Register, login, logout, logout from all devices, profile updates, and full account deletion.
  - Dual-token JWT lifecycle: short-lived in-memory access tokens paired with SHA-256 hashed, single-use refresh tokens in `httpOnly` cookies.
  - Timing-safe password verification using `bcrypt` with a dummy hash fallback.
  - Single-flight token refresh deduplication and session-version guarding to prevent rotation races.
- **Dashboard (`/dashboard`)**
  - Time-aware greeting, daily task counts, progress bar, upcoming scheduled tasks, and recent completed activity.
  - Persistent shared dashboard shell (`src/app/(dashboard)/layout.tsx`) with collapsible sidebar, mobile drawer, and navbar dropdown that stay mounted across route transitions.
- **Daily Tasks & Actions (`/my-task`)**
  - Create, edit, toggle, and delete daily tasks scoped to the configured timezone offset (defaults to UTC+5:30 IST).
  - Group tasks under custom Action categories with ownership isolation (`404` shielding).
  - Optimistic RTK Query updates that reconcile directly with the server response and surface error toasts on failure.
- **Weekly Sprint Planner (`/my-task`)**
  - Monday-anchored 7-day planner with `HIGH`, `MEDIUM`, and `LOW` priorities, durations, start times, descriptions, and recurring weekly task sync.
  - Schedule conflict detection, overdue task alerts, custom categories (stored locally with backwards-compatible fallback), and URL-synced week/category navigation (`?week=YYYY-MM-DD&cat=...`) for browser Back/Forward support.
  - Local-timezone date arithmetic to avoid UTC midnight drift.
- **AI Productivity Coach & Journaling (`/story`)**
  - Two-step workflow: generate a non-destructive preview from today's tasks (`POST /api/v1/ai/journal`), then explicitly save it (`POST /api/v1/ai/save`).
  - Supports **Google Gemini** (`gemini-2.5-flash`) and **Groq** (`llama-3.3-70b-versatile`) via LangChain.
  - Strict Zod validation on parsed JSON LLM output.
  - Lazy-loaded AI providers so journal history and save endpoints carry no LLM startup overhead.
- **Progress Tracking (`/progress`)**
  - Custom mathematical SVG trend charts, radial score gauges, completion rates, personal bests, and historical averages.
- **Wishlist (`/wishlist`)**
  - Track *Want to Buy* and *Purchased* items with optional product links, notes, default + custom categories, debounced search, optimistic status toggles, and URL-synced tab/category filters (`?tab=purchased&cat=...`).
- **Career Roadmap (`/roadmap`)**
  - Dedicated route linking out to the external roadmap resource, with a modular backend scaffold ready for native expansion.
- **Settings (`/settings`) & Profile (`/profile`)**
  - Notification, security, appearance, and region preference controls alongside profile editing and confirmed account deletion.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.2.9` (App Router, React `19.2.4`, React Compiler) |
| Language | TypeScript `5` |
| Styling | Tailwind CSS `v4`, dark obsidian theme with violet/purple accents |
| Animations & UI | Framer Motion `12`, Lucide React, Radix Slot, Sonner |
| State & Data Fetching | Redux Toolkit `2`, RTK Query, Axios (same-origin) |
| Forms & Validation | React Hook Form, Zod `4` |
| Backend | Next.js Route Handlers + modular services/repositories (`src/server/`) |
| Database & ORM | PostgreSQL (Neon compatible), Prisma `7` with `@prisma/adapter-pg` |
| Auth & Security | `jsonwebtoken`, `bcrypt`, SHA-256 refresh token hashing, security headers, tiered rate limiting |
| AI Integration | LangChain (`@langchain/core`, `@langchain/google`, `@langchain/groq`) |

---

## Architecture & Project Structure

```text
├── prisma/
│   ├── schema.prisma                # PostgreSQL models & relations
│   └── migrations/                  # Prisma migration history
├── public/                          # Static assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health-check/        # GET /api/health-check
│   │   │   └── v1/                  # Route Handlers: auth, action, task, ai, weekly, wishlist
│   │   ├── (auth)/                  # /login, /register
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx           # Persistent DashboardShell (AuthGuard, GlowBackground, Navbar, Sidebar)
│   │   │   ├── dashboard/           # /dashboard
│   │   │   ├── my-task/             # /my-task (Daily tasks + Weekly planner)
│   │   │   ├── wishlist/            # /wishlist
│   │   │   ├── roadmap/             # /roadmap
│   │   │   ├── progress/            # /progress
│   │   │   ├── story/               # /story
│   │   │   ├── settings/            # /settings
│   │   │   └── profile/             # /profile
│   │   ├── globals.css              # Dark theme tokens, animations & glass utilities
│   │   ├── icon.svg                 # Plantrix brand favicon
│   │   ├── layout.tsx               # Root metadata & AppProvider
│   │   ├── not-found.tsx            # 404 page
│   │   └── page.tsx                 # Public landing page
│   ├── components/
│   │   ├── layout/                  # AuthLayout, DashboardShell, Navbar, Sidebar
│   │   ├── shared/                  # AuthGuard, EmptyState, FormField, GlowBackground, PasswordInput, PlantrixLogo
│   │   └── ui/                      # Shared UI primitives (button, card, input, label, modals, spinners)
│   ├── constants/                   # APP_NAME, ROUTES, API_PATHS
│   ├── features/                    # Modular frontend domains
│   │   ├── actions/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── home/
│   │   ├── progress/
│   │   ├── roadmap/
│   │   ├── schedule/
│   │   ├── story/
│   │   ├── tasks/
│   │   ├── users/
│   │   └── wishlist/
│   ├── hooks/                       # Shared client hooks (useIsMounted)
│   ├── lib/                         # Same-origin Axios client, single-flight refresh, in-memory token store
│   ├── providers/                   # AppProvider, AuthInitializer
│   ├── redux/                       # Store, hooks, axiosBaseQuery, auth slice
│   ├── server/                      # Server-only modular backend
│   │   ├── config/env.ts            # Lazy Zod-validated environment configuration
│   │   ├── lib/prisma.ts            # Lazy globalThis PrismaClient singleton (PrismaPg adapter)
│   │   ├── modules/
│   │   │   ├── action/              # interface, response, mapper, schema, repository, service, container
│   │   │   ├── ai/                  # mapper, response, schema, repository, service, container, prompts, parsers, providers
│   │   │   ├── auth/                # interface, response, mapper, schema, repository, service, container
│   │   │   ├── task/                # interface, response, mapper, schema, repository, service, container
│   │   │   ├── weekly/              # interface, response, mapper, schema, repository, service, container
│   │   │   ├── wishlist/            # constants, interface, response, mapper, schema, repository, service, container
│   │   │   ├── habits/              # Future expansion scaffold
│   │   │   └── career-roadmaps/     # Future expansion scaffold
│   │   ├── types/                   # ApiResponse & IJwtPayload
│   │   └── utils/                   # api-error, auth, date, http, jwt, rate-limit
│   └── types/                       # Shared frontend API response types
├── .env.example                     # Template environment configuration
├── eslint.config.mjs                # ESLint 9 + Next.js rules
├── next.config.ts                   # Standalone output, security headers, externalized AI packages
├── postcss.config.mjs               # Tailwind CSS v4 PostCSS config
├── prisma.config.ts                 # Prisma 7 config reading DATABASE_URL
└── tsconfig.json                    # Strict TypeScript config with @/* alias
```

---

## Database Schema

Defined in [`prisma/schema.prisma`](prisma/schema.prisma) for PostgreSQL:

- **`User`** — Account credentials, profile info (`name`, `email`, `password`, `phoneNumber`), timestamps.
- **`RefreshToken`** — Hashed single-use refresh tokens with expiry and cascade delete.
- **`Action`** — User-owned project/category containers for daily tasks.
- **`Task`** — Daily tasks with optional `time`, optional `actionId`, and `completed` status.
- **`Journal`** — Saved daily AI retrospectives (`summary`, `productivityScore`, `completedTasks`, `pendingTasks`).
- **`WeeklyPlan`** — One plan per `(userId, weekStart)` pair.
- **`WeeklyTask`** — Scheduled weekly tasks (`day`, `priority`, `category`, `duration`, `startTime`, `repeatWeekly`, `sourceTaskId`, `completed`).
- **`WishlistCategory`** — User-defined custom wishlist categories (unique per `userId` + `name`).
- **`WishlistItem`** — Wishlist items with optional `productLink`, `notes`, `category`, `purchased`, and `purchasedAt`.

---

## API Reference

All routes return a consistent JSON envelope:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Errors return `{ "success": false, "status": "fail" | "error", "message": "..." }` (with stack traces included only outside production). Protected routes expect `Authorization: Bearer <accessToken>`.

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health-check` | Public | Service health check |

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Rate Limit | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | 20/min | Create account, set refresh cookie, return user + access token |
| `POST` | `/api/v1/auth/login` | Public | 20/min | Authenticate user, set refresh cookie, return user + access token |
| `POST` | `/api/v1/auth/refresh-token` | Cookie | 60/min | Rotate refresh cookie and return new access token |
| `POST` | `/api/v1/auth/logout` | Bearer | 20/min | Revoke current refresh token and clear cookie |
| `POST` | `/api/v1/auth/logout-all-devices` | Bearer | 20/min | Revoke all refresh tokens for the user and clear cookie |
| `GET` | `/api/v1/auth/me` | Bearer | 300/min | Fetch current user profile |
| `PATCH` | `/api/v1/auth/me` | Bearer | 20/min | Update `name` and/or `phoneNumber` |
| `DELETE` | `/api/v1/auth/me` | Bearer | 20/min | Delete account and all associated records |
| `PATCH` | `/api/v1/auth/profile` | Bearer | 20/min | Alias for updating profile |
| `DELETE` | `/api/v1/auth/delete-account` | Bearer | 20/min | Alias for deleting account |

### Actions (`/api/v1/action`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/action` | Bearer | List user's actions with task counts |
| `POST` | `/api/v1/action` | Bearer | Create a new action |
| `GET` | `/api/v1/action/:id` | Bearer | Fetch single action |
| `PATCH` | `/api/v1/action/:id` | Bearer | Update action name |
| `DELETE` | `/api/v1/action/:id` | Bearer | Delete action (blocked with `409` if tasks are still attached) |

### Tasks (`/api/v1/task`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/task` | Bearer | List today's tasks (in configured timezone) |
| `POST` | `/api/v1/task` | Bearer | Create a task |
| `GET` | `/api/v1/task/:id` | Bearer | Fetch single task |
| `PATCH` | `/api/v1/task/:id` | Bearer | Update task fields |
| `PATCH` | `/api/v1/task/:id/toggle` | Bearer | Toggle task completion status |
| `DELETE` | `/api/v1/task/:id` | Bearer | Delete task |

### AI & Journals (`/api/v1/ai`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/ai/journal` | Bearer | Generate today's AI journal preview (not saved) |
| `POST` | `/api/v1/ai/save` | Bearer | Save a journal entry for today (`409` if already saved today) |
| `GET` | `/api/v1/ai/journals` | Bearer | Fetch journal history (newest first) |

### Weekly Planner (`/api/v1/weekly`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/weekly?weekStart=YYYY-MM-DD` | Bearer | Get or create weekly plan and sync recurring tasks |
| `POST` | `/api/v1/weekly/tasks` | Bearer | Create weekly task (auto-creates plan if needed) |
| `PATCH` | `/api/v1/weekly/tasks/:id` | Bearer | Update weekly task fields |
| `PATCH` | `/api/v1/weekly/tasks/:id/toggle` | Bearer | Toggle weekly task completion |
| `DELETE` | `/api/v1/weekly/tasks/:id` | Bearer | Delete weekly task |

### Wishlist (`/api/v1/wishlist`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/wishlist` | Bearer | List items (`?status=want\|purchased\|all&category=...&search=...`) with counts & custom categories |
| `POST` | `/api/v1/wishlist` | Bearer | Create wishlist item (auto-persists new custom categories) |
| `GET` | `/api/v1/wishlist/:id` | Bearer | Fetch single item |
| `PATCH` | `/api/v1/wishlist/:id` | Bearer | Update wishlist item |
| `PATCH` | `/api/v1/wishlist/:id/toggle` | Bearer | Toggle purchased state & `purchasedAt` timestamp |
| `DELETE` | `/api/v1/wishlist/:id` | Bearer | Delete wishlist item |
| `GET` | `/api/v1/wishlist/categories` | Bearer | Fetch default and custom categories |
| `POST` | `/api/v1/wishlist/categories` | Bearer | Create a custom category |
| `DELETE` | `/api/v1/wishlist/categories/:id` | Bearer | Delete a custom category |

---

## Environment Variables

Copy `.env.example` to `.env` and configure the following values:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `JWT_ACCESS_TOKEN_SECRET` | Yes | — | Secret key for access tokens (min 32 characters) |
| `JWT_ACCESS_TOKEN_EXPIRY` | Yes | — | Access token expiry (e.g. `15m`) |
| `JWT_REFRESH_TOKEN_SECRET` | Yes | — | Secret key for refresh tokens (min 32 characters) |
| `JWT_REFRESH_TOKEN_EXPIRY` | Yes | — | Refresh token expiry (e.g. `30d`) |
| `AI_PROVIDER` | No | `gemini` | Active AI provider: `gemini` or `groq` |
| `GEMINI_API_KEY` | If using Gemini | `""` | Google Gemini API key |
| `GROQ_API_KEY` | If using Groq | `""` | Groq API key |
| `APP_TIMEZONE_OFFSET_MINUTES` | No | `330` | Offset in minutes from UTC (`330` = UTC+5:30 IST) |
| `NEXT_PUBLIC_BACKEND_API_URL` | No | `""` | Leave empty for same-origin requests |
| `FRONTEND_URL` | No | `""` | Optional app URL override |

> **Note:** Environment validation runs lazily at request time via `src/server/config/env.ts` so `next build` can collect route metadata safely.

---

## Getting Started

### 1. Prerequisites

- **Node.js** 20+ (tested on Node 26)
- **PostgreSQL** database (local or hosted such as Neon)
- A **Gemini** or **Groq** API key for AI journaling

### 2. Install Dependencies

`postinstall` automatically runs `prisma generate`:

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Update `.env` with your `DATABASE_URL`, two distinct JWT secrets (32+ chars each), and your AI provider key.

### 4. Sync the Database Schema

Push the Prisma schema to your PostgreSQL database:

```bash
npx prisma db push
```

> **Migration note:** `prisma/migrations/` currently contains only the wishlist migration (`20261225151500_add_wishlist`). For fresh databases, use `npx prisma db push` (or generate a baseline initial migration before using `npm run prisma:migrate` / `prisma migrate deploy`).

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma Client and run production build (`next build --webpack`) |
| `npm run start` | Start Next.js server (note: see Deployment for standalone mode) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the project |
| `npm run prisma:generate` | Regenerate Prisma Client |
| `npm run prisma:migrate` | Apply pending Prisma migrations (`prisma migrate deploy`) |
| `npm run prisma:studio` | Open Prisma Studio |

---

## Security & Authentication Flow

- **In-memory access tokens**: Never stored in `localStorage` or `sessionStorage`.
- **Single-use refresh tokens**: Stored in PostgreSQL as SHA-256 hashes and delivered via `httpOnly`, `sameSite: "lax"` cookies (`secure: true` in production). Atomic `deleteMany` prevents concurrent reuse.
- **Race-free token refresh**: `AuthInitializer` and the Axios 401 interceptor share a single-flight `refreshAccessToken()` promise and verify a monotonic `sessionVersion` so background session restore never overwrites a newer login/logout.
- **Cache isolation**: All five RTK Query caches are reset on login, registration, logout, and account deletion so account switches never display stale data.
- **Request hardening**:
  - 10KB JSON request body cap (`413` on oversized payloads).
  - Strict Zod `.strict()` schemas on request bodies and query parameters.
  - UUID validation on dynamic `:id` route parameters.
  - Ownership checks returning `404` for both missing and foreign-owned resources.
  - Security headers configured globally in `next.config.ts`.
  - Tiered rate limiting: `300/min` API limit (including `GET /api/v1/auth/me`), `60/min` refresh limit, and `20/min` credential/sensitive-mutation limit.

---

## Deployment

Plantrix deploys as a single Next.js application.

### Standalone Output (Docker / Self-Hosted)

`next.config.ts` is configured with `output: "standalone"`:

```bash
npm run build
node .next/standalone/server.js
```

*(When `output: "standalone"` is enabled, prefer `node .next/standalone/server.js` over `npm run start` in production environments.)*

### Vercel / Managed Hosting

1. Connect the repository and keep the project root at `/`.
2. Add all required environment variables from [Environment Variables](#environment-variables).
3. Ensure your PostgreSQL schema is synced (`npx prisma db push` or your baseline migration).
4. Deploy — the build script runs `prisma generate && next build --webpack`.

---

## Future Expansion (Habits & Career Roadmaps)

The backend already includes modular placeholders at:

- `src/server/modules/habits/`
- `src/server/modules/career-roadmaps/`

To add either module following the existing architecture:

1. Add the Prisma models to `prisma/schema.prisma` and sync/migrate the database.
2. Implement `*.interface.ts`, `*.schema.ts`, `*.mapper.ts`, `*.response.ts`, `*.repository.ts`, `*.service.ts`, and `*.container.ts`.
3. Add Route Handlers under `src/app/api/v1/<module>/` wrapped with `withApiHandler`, `requireAuth`, `parseJsonBody` / `parseQuery`, and `sendResponse`.
4. Add a feature folder under `src/features/<module>/` with its RTK Query service and register it in `src/redux/store/index.ts`.

---

## Troubleshooting

- **`Module not found: Can't resolve 'ws'` in dev mode**
  - `langsmith`, `@langchain/core`, `@langchain/google`, and `@langchain/groq` are externalized via `serverExternalPackages` in `next.config.ts` and lazy-loaded in `ai.service.ts`. If you saw this before restarting, stop any stale `next dev` process and run `npm run dev` again.
- **Turbopack `os error 80` junction point panic on Windows**
  - Production builds already use `next build --webpack`. If Turbopack hits the same Windows junction issue in development, run `npx next dev --webpack`.
- **Missing database tables (`relation "User" does not exist`)**
  - Run `npx prisma db push` to sync all 9 tables defined in `prisma/schema.prisma`.
- **Port 3000 already in use**
  - Stop the existing dev server process (`taskkill /PID <pid> /F` on Windows) before starting a new instance.
