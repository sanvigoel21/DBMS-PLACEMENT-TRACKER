# PlacementHub — Internship & Placement Tracking System

A full-stack admin portal for college placement officers to manage students, companies, job opportunities, and placement applications.

## Run & Operate

| Command | What it does |
|---|---|
| `pnpm --filter @workspace/db run push` | Apply schema changes to the database |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API client hooks from OpenAPI spec |
| After codegen: manually set `lib/api-zod/src/index.ts` to `export * from "./generated/api";` | Orval overwrites this file with stale exports |

**Required env vars:** `DATABASE_URL` (auto-provisioned by Replit)

## Stack

- **Frontend:** React 19 + Vite, TailwindCSS v4, shadcn/ui, wouter, React Query, React Hook Form + Zod
- **Backend:** Express 5, pnpm monorepo, Drizzle ORM
- **Database:** PostgreSQL (Replit-managed)
- **API Layer:** OpenAPI spec → Orval codegen → typed React Query hooks

## Where things live

```
artifacts/placement-tracker/   # React+Vite frontend (port from $PORT)
  src/pages/                   # dashboard, students, companies, opportunities, applications + detail pages
  src/components/layout.tsx    # sidebar nav
artifacts/api-server/          # Express 5 API (port 8080)
  src/routes/                  # students, companies, opportunities, applications, dashboard
lib/db/src/schema/             # Drizzle schema (source of truth for DB shape)
lib/api-spec/openapi.yaml      # OpenAPI spec (source of truth for API contracts)
lib/api-client-react/          # Generated React Query hooks
lib/api-zod/                   # Generated Zod validators
```

## Architecture decisions

- **Orval codegen** generates both React Query hooks (`@workspace/api-client-react`) and Zod validators (`@workspace/api-zod`) from the single OpenAPI spec — avoids manual type duplication
- `lib/api-zod/src/index.ts` must be manually set to `export * from "./generated/api"` after each codegen run — orval regenerates it with stale schema exports that conflict
- **Drizzle** is used without an ORM adapter layer — route files import directly from `@workspace/db` and build queries inline for transparency
- API routes validate all inputs using the generated Zod schemas before touching the database
- **Placement status** is an enum on the student: `placed | unplaced | in_progress`; application status is separate: `applied | shortlisted | interviewed | selected | rejected`

## Product

- **Dashboard** — summary stats (total students, placement rate, active opportunities, applications), application pipeline breakdown by status, recent applications feed
- **Students** — searchable list with placement status + department filters, create/edit/delete, individual detail page with application history
- **Companies** — directory with search, create/edit/delete, detail page with opportunities list
- **Opportunities** — list with type filter (internship/full-time), create/edit/delete, detail page
- **Applications** — full table with inline status update dropdown, filter by status, create/delete

## User preferences

_None recorded yet._

## Gotchas

- After running `pnpm --filter @workspace/api-spec run codegen`, manually restore `lib/api-zod/src/index.ts` to only export `./generated/api`
- API server builds before starting (`pnpm run build && pnpm run start`) — restart the workflow after route changes
- DB enums: `placement_status` (`placed/unplaced/in_progress`), `opportunity_type` (`internship/full_time`), `application_status` (`applied/shortlisted/interviewed/selected/rejected`)

## Pointers

- DB schema: `lib/db/src/schema/`
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Orval config: `lib/api-spec/orval.config.ts`
