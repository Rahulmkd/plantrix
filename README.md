<div align="center">

# Plantrix

**AI-powered personal productivity, weekly planning, and growth platform.**

Plan daily tasks, run 7-day weekly sprints, generate AI daily journals (**My Story**) with **Google Gemini** or **Groq**, track progress with custom SVG analytics, and manage a personal wishlist — all in a single full-stack **Next.js 16** application.

<p>
  <a href="https://plantrix-phi.vercel.app/dashboard"><strong>Live Demo »</strong></a>
  ·
  <a href="#getting-started">Getting Started</a>
  ·
  <a href="#api-reference">API Reference</a>
  ·
  <a href="#architecture--project-structure">Architecture</a>
</p>

<p>
  <a href="https://plantrix-phi.vercel.app/dashboard"><img src="https://img.shields.io/badge/Live%20Demo-plantrix--phi.vercel.app-7c3aed?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/Next.js-16.2.9-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19.2.4-20232a?style=for-the-badge&logo=react&logoColor=61dafb" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Prisma-7.8-2d3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 7" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169e1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
</p>

</div>

---

## Live Application

- **Production Dashboard:** [https://plantrix-phi.vercel.app/dashboard](https://plantrix-phi.vercel.app/dashboard)
- **Repository:** [https://github.com/Rahulmkd/plantrix](https://github.com/Rahulmkd/plantrix)

> Sign up with a new account on the live app to explore the dashboard, daily task manager, 7-day weekly sprint planner, AI journal coach, progress analytics, and wishlist.

---

## Table of Contents

- [Live Application](#live-application)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture & Project Structure](#architecture--project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Security & Authentication](#security--authentication)
- [Deployment](#deployment)
- [Future Expansion](#future-expansion)
- [Troubleshooting](#troubleshooting)

---

## Key Features

| Module | Route | Highlights |
| --- | --- | --- |
| **Dashboard** | `/dashboard` | Time-aware greeting, daily task counts, progress bar, upcoming scheduled tasks, and recent completed activity inside a persistent layout shell (`src/app/(dashboard)/layout.tsx`) with collapsible sidebar, mobile drawer, and navbar dropdown. |
| **Daily Tasks & Actions** | `/my-task` | Create, edit, toggle, and delete daily tasks scoped to the configured timezone offset (defaults to UTC+5:30 IST). Group tasks under custom Action categories with ownership isolation and optimistic RTK Query updates with error toast rollback. |
| **Weekly Sprint Planner** | `/my-task` | Monday-anchored 7-day planner with `HIGH` / `MEDIUM` / `LOW` priorities, durations, start times, descriptions, recurring weekly task sync, schedule conflict detection, overdue alerts, custom categories, local-timezone date math, and URL-synced week/category navigation (`?week=YYYY-MM-DD&cat=...`). |
| **AI Productivity Coach & Journal** | `/story` | Two-step workflow: generate a non-destructive preview from today's tasks (`POST /api/v1/ai/journal`), then explicitly save it (`POST /api/v1/ai/save`). Powered by **Google Gemini** (`gemini-2.5-flash`) or **Groq** (`llama-3.3-70b-versatile`) via LangChain with strict Zod validation and lazy-loaded providers. |
| **Progress Analytics** | `/progress` | Custom mathematical SVG trend charts, radial score gauges, completion rates, personal bests, and historical averages. |
| **Wishlist** | `/wishlist` | Track *Want to Buy* and *Purchased* items with product links, notes, default + custom categories, debounced search, optimistic status toggles, and URL-synced tab/category filters (`?tab=purchased&cat=...`). |
| **Career Roadmap** | `/roadmap` | Dedicated route linking to the external SDE roadmap resource, backed by a modular server scaffold ready for native expansion. |
| **Profile & Settings** | `/profile`, `/settings` | Profile editing, confirmed account deletion, and notification, security, appearance, and region preference controls. |
| **Auth & Sessions** | `/login`, `/register` | Register, login, logout, logout from all devices, dual-token JWT auth with rotating `httpOnly` refresh cookies, timing-safe `bcrypt` verification, and race-free single-flight refresh. |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js `16.2.9` (App Router, React `19.2.4`, React Compiler) |
| **Language** | TypeScript `5` (strict mode) |
| **Styling** | Tailwind CSS `v4`, dark obsidian theme with violet/purple accents |
| **UI & Motion** | Framer Motion `12`, Lucide React, Radix Slot, Sonner |
| **State & Data** | Redux Toolkit `2`, RTK Query, Axios (same-origin) |
| **Forms & Validation** | React Hook Form `7`, Zod `4` |
| **Backend** | Next.js Route Handlers + layered modules (`src/server/`) |
| **Database & ORM** | PostgreSQL (Neon compatible), Prisma `7.8` with `@prisma/adapter-pg` |
| **Auth & Security** | `jsonwebtoken`, `bcrypt`, SHA-256 refresh token hashing, security headers, tiered rate limiting |
| **AI Providers** | LangChain (`@langchain/core`, `@langchain/google`, `@langchain/groq`) |

---

## Architecture & Project Structure

Plantrix runs as a single deployable full-stack Next.js application with clean separation between UI features, RTK Query API clients, Next.js Route Handlers, and layered server modules (`container → service → repository → Prisma`).

```mermaid
flowchart LR
    Client["Browser UI<br/>(Next.js App Router + React 19)"]
    State["Redux Toolkit & RTK Query<br/>(Axios + Single-Flight Refresh)"]
    API["Route Handlers<br/>(/api/v1/* + Rate Limit + Zod)"]
    Modules["Server Modules<br/>(Service / Repository / Mapper)"]
    DB[("PostgreSQL<br/>(Prisma 7 + adapter-pg)")]
    AI["AI Providers<br/>(Gemini 2.5 Flash / Groq Llama 3.3)"]

    Client --> State --> API --> Modules
    Modules --> DB
    Modules -. "Lazy-loaded on journal generation" .-> AI
```

```text
├── prisma/
│   ├── schema.prisma                # PostgreSQL models & relations (9 models)
│   └── migrations/                  # Prisma migration history
├── public/                          # Static assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health-check/        # GET /api/health-check
│   │   │   └── v1/                  # Route Handlers: auth, action, task, ai, weekly, wishlist
│   │   ├── (auth)/                  # /login, /register
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx           # Persistent DashboardShell (AuthGuard, Navbar, Sidebar)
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
│   ├── hooks/                       # Shared client hooks
│   ├── lib/                         # Same-origin Axios client, single-flight refresh, in-memory token store
│   ├── providers/                   # AppProvider, AuthInitializer
│   ├── redux/                       # Store, hooks, axiosBaseQuery, auth slice
│   ├── server/                      # Server-only modular backend
│   │   ├── config/env.ts            # Lazy Zod-validated environment config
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
├── .env.example                     # Environment variable template
├── eslint.config.mjs                # ESLint 9 + Next.js rules
├── next.config.ts                   # Standalone output, security headers, externalized AI packages
├── postcss.config.mjs               # Tailwind CSS v4 PostCSS config
├── prisma.config.ts                 # Prisma 7 config reading DATABASE_URL
└── tsconfig.json                    # Strict TypeScript config with @/* alias
```

---

## Database Schema

Defined in [`prisma/schema.prisma`](prisma/schema.prisma) for PostgreSQL:

| Model | Purpose |
| --- | --- |
| `User` | Account credentials, profile fields (`name`, `email`, `password`, `phoneNumber`), and timestamps. |
| `RefreshToken` | SHA-256 hashed single-use refresh tokens with expiry and cascade delete. |
| `Action` | User-owned project/category containers for daily tasks. |
| `Task` | Daily tasks with optional `time`, optional `actionId`, and `completed` state. |
| `Journal` | Saved daily AI retrospectives (`summary`, `productivityScore`, `completedTasks`, `pendingTasks`). |
| `WeeklyPlan` | One sprint plan per `(userId, weekStart)` pair. |
| `WeeklyTask` | Scheduled weekly tasks (`day`, `priority`, `category`, `duration`, `startTime`, `repeatWeekly`, `sourceTaskId`, `completed`). |
| `WishlistCategory` | User-defined custom wishlist categories (unique per `userId` + `name`). |
| `WishlistItem` | Wishlist items with optional `productLink`, `notes`, `category`, `purchased`, and `purchasedAt`. |

---

## API Reference

All endpoints return a consistent JSON envelope:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Errors return `{ "success": false, "status": "fail" | "error", "message": "..." }` (stack traces are omitted in production). Protected routes require `Authorization: Bearer <accessToken>`.

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health-check` | Public | Service health check |

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Rate Limit | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | 20/min | Create account, set refresh cookie, return user + access token |
| `POST` | `/api/v1/auth/login` | Public | 20/min | Authenticate user, set refresh cookie, return user + access token |
| `POST` | `/api/v1/auth/refresh-token` | Cookie | 60/min | Rotate refresh cookie and issue a new access token |
| `POST` | `/api/v1/auth/logout` | Bearer | 20/min | Revoke current refresh token and clear cookie |
| `POST` | `/api/v1/auth/logout-all-devices` | Bearer | 20/min | Revoke all refresh tokens for the user and clear cookie |
| `GET` | `/api/v1/auth/me` | Bearer | 300/min | Fetch current user profile |
| `PATCH` | `/api/v1/auth/me` | Bearer | 20/min | Update `name` and/or `phoneNumber` |
| `DELETE` | `/api/v1/auth/me` | Bearer | 20/min | Delete account and cascade-delete all associated records |
| `PATCH` | `/api/v1/auth/profile` | Bearer | 20/min | Alias for updating profile |
| `DELETE` | `/api/v1/auth/delete-account` | Bearer | 20/min | Alias for deleting account |

### Actions (`/api/v1/action`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/action` | Bearer | List user's actions with task counts |
| `POST` | `/api/v1/action` | Bearer | Create a new action |
| `GET` | `/api/v1/action/:id` | Bearer | Fetch a single action |
| `PATCH` | `/api/v1/action/:id` | Bearer | Update action name |
| `DELETE` | `/api/v1/action/:id` | Bearer | Delete action (returns `409` if tasks are still attached) |

### Tasks (`/api/v1/task`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/task` | Bearer | List today's tasks (in configured timezone) |
| `POST` | `/api/v1/task` | Bearer | Create a daily task |
| `GET` | `/api/v1/task/:id` | Bearer | Fetch a single task |
| `PATCH` | `/api/v1/task/:id` | Bearer | Update task fields |
| `PATCH` | `/api/v1/task/:id/toggle` | Bearer | Toggle task completion status |
| `DELETE` | `/api/v1/task/:id` | Bearer | Delete a task |

### AI & Journals (`/api/v1/ai`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/ai/journal` | Bearer | Generate today's AI journal preview (non-destructive) |
| `POST` | `/api/v1/ai/save` | Bearer | Save a journal entry for today (`409` if already saved today) |
| `GET` | `/api/v1/ai/journals` | Bearer | Fetch journal history (newest first) |

### Weekly Planner (`/api/v1/weekly`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/weekly?weekStart=YYYY-MM-DD` | Bearer | Get or create weekly plan and sync recurring tasks |
| `POST` | `/api/v1/weekly/tasks` | Bearer | Create weekly task (auto-creates plan if needed) |
| `PATCH` | `/api/v1/weekly/tasks/:id` | Bearer | Update weekly task fields |
| `PATCH` | `/api/v1/weekly/tasks/:id/toggle` | Bearer | Toggle weekly task completion |
| `DELETE` | `/api/v1/weekly/tasks/:id` | Bearer | Delete a weekly task |

### Wishlist (`/api/v1/wishlist`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/wishlist` | Bearer | List items (`?status=want\|purchased\|all&category=...&search=...`) with counts and custom categories |
| `POST` | `/api/v1/wishlist` | Bearer | Create wishlist item (auto-persists new custom categories) |
| `GET` | `/api/v1/wishlist/:id` | Bearer | Fetch a single item |
| `PATCH` | `/api/v1/wishlist/:id` | Bearer | Update wishlist item |
| `PATCH` | `/api/v1/wishlist/:id/toggle` | Bearer | Toggle purchased state and `purchasedAt` timestamp |
| `DELETE` | `/api/v1/wishlist/:id` | Bearer | Delete a wishlist item |
| `GET` | `/api/v1/wishlist/categories` | Bearer | List default and custom categories |
| `POST` | `/api/v1/wishlist/categories` | Bearer | Create a custom category |
| `DELETE` | `/api/v1/wishlist/categories/:id` | Bearer | Delete a custom category |

---

## Environment Variables

Copy [`.env.example`](.env.example) to `.env` and configure the following values:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `JWT_ACCESS_TOKEN_SECRET` | Yes | — | Secret key for access tokens (minimum 32 characters) |
| `JWT_ACCESS_TOKEN_EXPIRY` | Yes | — | Access token expiry (e.g. `15m`) |
| `JWT_REFRESH_TOKEN_SECRET` | Yes | — | Secret key for refresh tokens (minimum 32 characters, distinct from access secret) |
| `JWT_REFRESH_TOKEN_EXPIRY` | Yes | — | Refresh token expiry (e.g. `30d`) |
| `AI_PROVIDER` | No | `gemini` | Active AI provider: `gemini` or `groq` |
| `GEMINI_API_KEY` | If using Gemini | `""` | Google Gemini API key |
| `GROQ_API_KEY` | If using Groq | `""` | Groq API key |
| `APP_TIMEZONE_OFFSET_MINUTES` | No | `330` | Offset in minutes from UTC (`330` = UTC+5:30 IST) |
| `NEXT_PUBLIC_BACKEND_API_URL` | No | `""` | Leave empty for same-origin requests |
| `FRONTEND_URL` | No | `""` | Optional public app URL override |

> **Note:** Environment validation runs lazily at request time via [`src/server/config/env.ts`](src/server/config/env.ts) so `next build` can collect route metadata safely without crashing on missing runtime secrets.

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (verified on Node `v26.12.1`)
- **PostgreSQL** database (local instance or hosted, e.g., Neon)
- A **Google Gemini** or **Groq** API key for AI journaling

### Local Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/Rahulmkd/plantrix.git
   cd plantrix
   ```

2. **Install dependencies** (`postinstall` automatically runs `prisma generate`)

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your `DATABASE_URL`, two distinct JWT secrets (32+ characters each), and your AI provider API key.

4. **Sync the database schema**

   ```bash
   npx prisma db push
   ```

   > **Migration note:** `prisma/migrations/` currently contains only the wishlist migration (`20261225151500_add_wishlist`). For a fresh database, use `npx prisma db push` (or generate a baseline initial migration before using `npm run prisma:migrate`).

5. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Generate Prisma Client and run production build (`next build --webpack`) |
| `npm run start` | Start the Next.js server (see [Deployment](#deployment) for standalone mode) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the project |
| `npm run prisma:generate` | Regenerate Prisma Client |
| `npm run prisma:migrate` | Apply pending Prisma migrations (`prisma migrate deploy`) |
| `npm run prisma:studio` | Open Prisma Studio |

---

## Security & Authentication

- **In-memory access tokens:** Never persisted to `localStorage` or `sessionStorage`.
- **Single-use rotating refresh tokens:** Stored in PostgreSQL as SHA-256 hashes and delivered in `httpOnly`, `sameSite: "lax"` cookies (`secure: true` in production). Atomic revocation prevents concurrent reuse.
- **Race-free token refresh:** `AuthInitializer` and the Axios `401` interceptor share a single-flight `refreshAccessToken()` promise guarded by a monotonic `sessionVersion` so background restores never overwrite a newer login or logout.
- **Cache isolation:** All five RTK Query caches (`action`, `task`, `ai`, `weekly`, `wishlist`) are reset on login, registration, logout, and account deletion so account switches never leak stale data.
- **Request hardening:**
  - `10 KB` JSON body size cap (`413` on oversized payloads).
  - Strict Zod validation on request bodies and query parameters.
  - UUID validation on dynamic `:id` route parameters.
  - Ownership checks returning `404` for both missing and foreign-owned resources.
  - Global security headers configured in [`next.config.ts`](next.config.ts) (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
  - Tiered in-memory rate limiting: `300 req/min` general API limit (including `GET /api/v1/auth/me`), `60 req/min` refresh limit, and `20 req/min` auth/sensitive-mutation limit.

---

## Deployment

The live production instance is hosted on Vercel:

- **Live Dashboard:** [https://plantrix-phi.vercel.app/dashboard](https://plantrix-phi.vercel.app/dashboard)

### Deploy on Vercel

1. Import the GitHub repository and keep the project root at `/`.
2. Add all required variables from [Environment Variables](#environment-variables) in Project Settings.
3. Ensure your PostgreSQL database schema is synced (`npx prisma db push` or your baseline migration).
4. Deploy — the build command runs `prisma generate && next build --webpack`.

### Standalone Output (Docker / Self-Hosted)

[`next.config.ts`](next.config.ts) enables `output: "standalone"`:

```bash
npm run build
node .next/standalone/server.js
```

*(With `output: "standalone"` enabled, prefer `node .next/standalone/server.js` over `npm run start` in production environments.)*

---

## Future Expansion

Modular backend scaffolds are already in place for upcoming domains:

- `src/server/modules/habits/`
- `src/server/modules/career-roadmaps/`

To implement either module following the existing conventions:

1. Add models to `prisma/schema.prisma` and sync/migrate the database.
2. Implement `*.interface.ts`, `*.schema.ts`, `*.mapper.ts`, `*.response.ts`, `*.repository.ts`, `*.service.ts`, and `*.container.ts`.
3. Add Route Handlers under `src/app/api/v1/<module>/` using `withApiHandler`, `requireAuth`, `parseJsonBody` / `parseQuery`, and `sendResponse`.
4. Add a matching frontend domain under `src/features/<module>/` with an RTK Query service registered in `src/redux/store/index.ts`.

---

## Troubleshooting

| Issue | Resolution |
| --- | --- |
| `Module not found: Can't resolve 'ws'` in dev mode | `langsmith`, `@langchain/core`, `@langchain/google`, and `@langchain/groq` are externalized via `serverExternalPackages` in `next.config.ts` and lazy-loaded in `ai.service.ts`. Stop any stale `next dev` process and restart. |
| Turbopack `os error 80` junction point panic on Windows | Production builds already use `next build --webpack`. If Turbopack hits the same issue in dev, run `npx next dev --webpack`. |
| Missing database tables (`relation "User" does not exist`) | Run `npx prisma db push` to sync all 9 tables defined in `prisma/schema.prisma`. |
| Port `3000` already in use | Stop the running dev server (`taskkill /PID <pid> /F` on Windows) before starting a new instance. |

---

<div align="center">

Built by [Rahulmkd](https://github.com/Rahulmkd) · [Live App](https://plantrix-phi.vercel.app/dashboard)

</div>
