# AnchorDock — Mimari

## Genel Bakis

```
[Next.js Frontend :3542] → [NestJS API :4542] → [PostgreSQL 16]
                                    ↓
                          [Railway Production :8080]
[Next.js Vercel] ──────────────────→ [Railway Backend]
```

## Backend

- **Framework**: NestJS 10
- **ORM**: Prisma 5
- **Auth**: JWT (Passport), marinaId scope
- **Moduller**: auth, health, marina, owners, berths, vessels, mooring-contracts, maintenance-tasks, fuel-logs, dashboard

## Frontend

- **Framework**: Next.js 14 App Router
- **Styling**: Tailwind CSS + shadcn/ui pattern
- **State**: React Context (auth, theme)
- **API Client**: fetch wrapper in `src/lib/api.ts`

## Veritabani

PostgreSQL 16 — 8 domain modeli:
Marina, User, Owner, Berth, Vessel, MooringContract, MaintenanceTask, FuelLog

## Deploy

- **Frontend**: Vercel (rootDirectory: frontend)
- **Backend + DB**: Railway (Procfile: `web: npm run deploy`)
- **CI**: GitHub Actions (backend → frontend → provision)
