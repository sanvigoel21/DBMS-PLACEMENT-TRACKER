# PlacementHub — Internship & Placement Tracking System

A full-stack placement management system with role-based portals for admins, students, and companies.

## Run & Operate

| Command | What it does |
|---|---|
| `pnpm --filter @workspace/db run push` | Apply schema changes to the database |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API client hooks from OpenAPI spec |
| After codegen: manually set `lib/api-zod/src/index.ts` to `export * from "./generated/api";` | Orval overwrites this file with stale exports |

**Required env vars:** `DATABASE_URL` (auto-provisioned by Replit)

**Default admin credentials:** `admin@placement.com` / `admin123`

## Stack

- **Frontend:** React 19 + Vite, TailwindCSS v4, shadcn/ui, wouter, React Query, React Hook Form + Zod
- **Backend:** Express 5, pnpm monorepo, Drizzle ORM, bcryptjs
- **Database:** PostgreSQL (Replit-managed)
- **API Layer:** OpenAPI spec → Orval codegen → typed React Query hooks

## Where things live

```
artifacts/placement-tracker/   # React+Vite frontend (port from $PORT)
  src/pages/                   # Admin, student, company portal pages
  src/pages/student/           # Student portal: dashboard, opportunities, applications, profile
  src/pages/company/           # Company portal: dashboard, opportunities, applicants
  src/pages/admin/             # Admin extras: users.tsx (portal user management)
  src/components/layout.tsx    # Role-aware sidebar nav with mobile hamburger
  src/contexts/auth.tsx        # Auth context (localStorage session)
artifacts/api-server/          # Express 5 API (port 8080)
  src/routes/                  # students, companies, opportunities, applications, dashboard, auth
lib/db/src/schema/             # Drizzle schema (source of truth for DB shape)
lib/api-spec/openapi.yaml      # OpenAPI spec (source of truth for API contracts)
lib/api-client-react/          # Generated React Query hooks
lib/api-zod/                   # Generated Zod validators
```

## Architecture decisions

- **Three portals** gated by role: admin sees full CRUD; student sees browse+apply+own progress; company sees their own opportunities and applicants
- **Auth** is localStorage-based (no JWT): POST /api/auth/login returns user+role object stored in localStorage; no server sessions needed for this scale
- **Orval codegen** generates both React Query hooks and Zod validators from the OpenAPI spec — new auth routes are manual (not in spec) since they're custom
- **Drizzle** imported directly in route files — no ORM adapter layer
- **Mobile sidebar** uses fixed positioning + z-index overlay on small screens; hamburger toggles it; desktop sidebar is always visible
- **Password hashing** uses bcryptjs (pure JS, no native bindings — compatible with esbuild bundling)

## Product

- **Login page** — single form routes to correct portal based on role
- **Admin portal** — full dashboard, students, companies, opportunities, applications CRUD + portal user management
- **Student portal** — browse opportunities, 1-click apply, track own applications, view profile
- **Company portal** — post/delete job openings, view and update applicant statuses
- **Portal Users** — admin creates accounts linking users to student/company records

## User preferences

_None recorded yet._

## Gotchas

- After running `pnpm --filter @workspace/api-spec run codegen`, manually restore `lib/api-zod/src/index.ts`
- API server builds before starting — restart the workflow after route changes
- `zod` is NOT available in api-server routes — use manual validation or import from `@workspace/api-zod`
- DB enums: `placement_status`, `opportunity_type`, `application_status`, `user_role` (admin/student/company)
- Auth routes (`/api/auth/*`) are NOT protected — rely on frontend role checks

## Pointers

- DB schema: `lib/db/src/schema/`
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Orval config: `lib/api-spec/orval.config.ts`
