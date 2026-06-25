# TaskFlow

A full-stack task management app, built as a learning/portfolio project.

## Stack

- **Frontend:** React + Vite + TypeScript, React Router, TanStack Query, Tailwind CSS
- **Backend:** Express + TypeScript, Prisma ORM, JWT auth, Zod validation
- **Database:** PostgreSQL (via Docker for local dev)

## Project structure

```
TaskFlow/
├── client/    # React + Vite frontend
├── server/    # Express API + Prisma
└── docker-compose.yml   # local Postgres
```

## Getting started

### 1. Start the database

```bash
docker compose up -d
```

### 2. Backend

```bash
cd server
cp .env.example .env        # adjust if needed
npm install
npm run prisma:migrate      # creates tables
npm run dev                 # http://localhost:4000
```

Verify: open http://localhost:4000/api/health → `{ "status": "ok", ... }`

### 3. Frontend

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

The home page calls `/api/health` and shows the API status, confirming the
frontend ↔ backend wiring works.

## Roadmap

- [x] **M1 — Scaffold:** client, server, Postgres, health route
- [x] **M2 — Auth:** register / login / me, bcrypt, JWT middleware
- [x] **M3 — Tasks API:** CRUD scoped to the user, Zod validation
- [x] **M4 — Frontend shell:** auth pages, protected routes, token storage
- [x] **M5 — Task UI:** list, create, toggle, edit, delete (TanStack Query)
- [x] **M6 — Polish:** optimistic updates, descriptions, filters, skeletons, error states
- [x] **M7 — Deploy:** deploy-ready (Vercel + Render + Neon) — see [DEPLOY.md](DEPLOY.md)

### Stretch features

- [x] **Due dates:** optional per-task due date, overdue highlighting
- [x] **Email verification:** verify link on signup, login blocked until verified, resend support
