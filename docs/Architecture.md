# System Architecture - FarmERP

FarmERP is structured as a monorepo workspace managed via `pnpm`/`npm` and built using **Turborepo** for optimal pipeline execution (caching, dependency-aware building).

## Repository Layout

```
FarmERP/
├── apps/
│   ├── web/                        # Next.js Frontend (React, CSS Modules)
│   └── server/                     # NestJS Backend (TypeScript, Prisma)
├── packages/
│   ├── ui/                         # Shared React design components
│   ├── types/                      # Shared TS types and domain interfaces
│   ├── config/                     # Shared base configurations
│   ├── utils/                      # Shared helper functions
│   └── eslint-config/              # Shared linter configurations
└── docs/                           # Architecture, API, and DB documentation
```

## System Workflow

```mermaid
graph TD
    A[Next.js Client] -->|HTTP Request| B[NestJS Gateway /api/*]
    B -->|Route Protection| C[JWT Auth Guard]
    C -->|Database Client| D[Prisma Client]
    D -->|SQL queries| E[PostgreSQL DB]
```

### Components

1. **Shared Workspace Layer (`packages/`)**:
   - `@farmerp/types`: Keeps API response contracts, user credentials, and Prisma model structures uniform between server and browser.
   - `@farmerp/ui`: Exposes modular UI items (Buttons, Card layout templates, Input boxes) styled with vanilla CSS modules.
   - `@farmerp/utils`: Houses shared validation methods and measurement converters (Hectares to Acres, kg to tons, formatting currencies).

2. **Backend Engine (`apps/server`)**:
   - Built on NestJS to handle auth verification, resource scheduling, inventory metrics, and database access.
   - Employs **Prisma ORM** as a connection client targeting local PostgreSQL or serverless databases like Neon.

3. **Frontend Presentation (`apps/web`)**:
   - Leverages Next.js App Router for server-rendered page frames, middleware route checks, and interactive operational dashboard views.
