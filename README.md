# Plantrix

**Plantrix** is a full-stack AI-powered personal productivity platform built as a single **Next.js 16 (App Router)** application with TypeScript, Tailwind CSS v4, Prisma, PostgreSQL, Zod, and Redux Toolkit.

## Features

- **Authentication**: Dual-token JWT auth (short-lived in-memory access token + SHA-256 hashed single-use refresh token in an HTTP-only cookie), rotation queue, profile management, logout all devices, and full account deletion.
- **Dashboard**: Real-time task overview, progress snapshot, upcoming items, and recent activity.
- **Daily Tasks & Actions**: Create, organize, edit, toggle, and delete daily tasks grouped under Action categories with optimistic RTK Query updates.
- **Weekly Planner**: Monday-anchored 7-day sprint planner with priority tiers, duration tracking, recurring task sync, conflict detection, and custom categories.
- **AI Productivity Coach & Journaling ("My Story")**: Two-step preview-and-save daily journal generation backed by LangChain with **Google Gemini** (`gemini-2.5-flash`) and **Groq** (`llama-3.3-70b-versatile`) providers and strict Zod output validation.
- **Wishlist**: Track desired and purchased items with categories (default + custom), links, notes, search, and filtering.
- **Progress Tracking**: Mathematical custom SVG charts, radial score gauges, and productivity trend insights.
- **Future Expansion Ready**: Modular server architecture with scaffolds for **Habits** (`src/server/modules/habits`) and **Career Roadmaps** (`src/server/modules/career-roadmaps`).

## Project Structure

```text
├── prisma/
│   ├── schema.prisma          # PostgreSQL schema (User, RefreshToken, Action, Task, Journal, WeeklyPlan, WeeklyTask, WishlistCategory, WishlistItem)
│   └── migrations/            # Existing Prisma migrations
├── public/                    # Static assets
├── src/
│   ├── app/
│   │   ├── api/               # Next.js Route Handlers
│   │   │   ├── health-check/
│   │   │   └── v1/            # auth, action, task, ai, weekly, wishlist
│   │   ├── (auth)/            # /login, /register
│   │   ├── (dashboard)/       # /dashboard, /my-task, /wishlist, /roadmap, /progress, /story, /settings, /profile
│   │   ├── icon.svg           # Plantrix brand favicon
│   │   ├── globals.css        # Dark theme & violet/purple accents
│   │   └── layout.tsx         # Metadata & root providers
│   ├── components/            # Shared UI, layout, and PlantrixLogo
│   ├── constants/             # App constants & API paths
│   ├── features/              # Frontend feature modules
│   ├── lib/                   # Same-origin Axios client, token store, utilities
│   ├── providers/             # App & auth session initializer providers
│   ├── redux/                 # Redux Toolkit store, slices & RTK Query base query
│   └── server/                # Modular server-side backend
│       ├── config/            # Lazy Zod-validated environment configuration
│       ├── lib/               # PrismaPg singleton client
│       ├── modules/           # auth, action, task, ai, weekly, wishlist (+ habits, career-roadmaps scaffolds)
│       ├── types/             # Shared server DTO/auth types
│       └── utils/             # AppError, JWT, password/cookie auth, rate limit, date, HTTP helpers
├── next.config.ts
├── prisma.config.ts
└── tsconfig.json
```

## API Endpoints

- `GET /api/health-check`
- **Auth**: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `POST /api/v1/auth/logout-all-devices`, `POST /api/v1/auth/refresh-token`, `GET|PATCH|DELETE /api/v1/auth/me`, `PATCH /api/v1/auth/profile`, `DELETE /api/v1/auth/delete-account`
- **Actions**: `GET|POST /api/v1/action`, `GET|PATCH|DELETE /api/v1/action/:id`
- **Tasks**: `GET|POST /api/v1/task`, `GET|PATCH|DELETE /api/v1/task/:id`, `PATCH /api/v1/task/:id/toggle`
- **AI & Journals**: `POST /api/v1/ai/journal`, `POST /api/v1/ai/save`, `GET /api/v1/ai/journals`
- **Weekly Planner**: `GET /api/v1/weekly?weekStart=YYYY-MM-DD`, `POST /api/v1/weekly/tasks`, `PATCH|DELETE /api/v1/weekly/tasks/:id`, `PATCH /api/v1/weekly/tasks/:id/toggle`
- **Wishlist**: `GET|POST /api/v1/wishlist`, `GET|PATCH|DELETE /api/v1/wishlist/:id`, `PATCH /api/v1/wishlist/:id/toggle`, `GET|POST /api/v1/wishlist/categories`, `DELETE /api/v1/wishlist/categories/:id`

## Getting Started

1. **Install dependencies** (also runs `prisma generate` via `postinstall`):

   ```bash
   npm install
   ```

2. **Configure environment**:

   Copy `.env.example` to `.env` and fill in your PostgreSQL `DATABASE_URL`, JWT secrets (32+ chars), and AI provider key (`GEMINI_API_KEY` or `GROQ_API_KEY`).

3. **Apply existing migrations** (do not reset your database):

   ```bash
   npm run prisma:migrate
   ```

4. **Run locally**:

   ```bash
   npm run dev
   ```

5. **Production build & verification**:

   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run start
   ```

## Adding Future Modules (Habits & Career Roadmaps)

Both `src/server/modules/habits` and `src/server/modules/career-roadmaps` follow the exact repository → service → container → Route Handler pattern used by existing modules. When ready:

1. Add the Prisma models and create a new migration (`npx prisma migrate dev`).
2. Implement `*.interface.ts`, `*.schema.ts`, `*.mapper.ts`, `*.response.ts`, `*.repository.ts`, `*.service.ts`, and `*.container.ts`.
3. Expose Next.js Route Handlers under `src/app/api/v1/<module>/**/route.ts` using `withApiHandler`, `requireAuth`, `parseJsonBody`/`parseQuery`, and `sendResponse`.
4. Add RTK Query services in `src/features/<module>/services/` and register them in `src/redux/store/index.ts`.
