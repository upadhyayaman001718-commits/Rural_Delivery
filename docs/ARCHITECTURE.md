# Architecture Document — Rural Delivery Intelligence Platform

## 1. Monorepo Structure
The project is structured as a modern monorepo using npm workspaces:
- `apps/web`: Next.js (App Router) frontend application.
- `apps/api`: Node.js, Express, TypeScript backend application (Modular Monolith).
- `packages/database`: Prisma ORM setup and shared PostgreSQL database client.
- `packages/types`: Reusable TypeScript interfaces and types shared across apps.
- `packages/config`: Shared configuration constants and helpers.

## 2. Communication Flow
- **Frontend (`apps/web`)** communicates with the **Backend (`apps/api`)** via RESTful APIs under the `/api/v1` namespace.
- **Backend (`apps/api`)** uses the database client from `packages/database` to interact with PostgreSQL.
- **Shared Types (`packages/types`)** ensure type safety across both frontend and backend boundaries.
