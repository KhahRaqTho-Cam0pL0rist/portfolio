# Creative Student Portfolio & Personal CMS

A full-stack **Creative Portfolio + Single-Owner Personal CMS** built for a Multimedia Communications student. Features an art-directed **Cinema Monograph & Screening Room** public portfolio with 3 distinct templates, 4 WCAG AA theme presets, scroll-led navigation/animations, and an isolated neutral Operate-mode Owner Dashboard backed by Node.js, Express, TypeScript, Prisma, and PostgreSQL.

---

## Architecture & Stack

- **Frontend (`frontend/`):** React 19 + TypeScript + Vite + Tailwind CSS v4 (CSS Variable Design Tokens) + React Router + TanStack Query + Motion (`motion/react`) + Phosphor Icons (`@phosphor-icons/react`).
- **Backend (`backend/`):** Node.js + TypeScript + Express.js (Feature-based Modular Monolith: `routes → validation → controller → service → repository`) + Zod + Helmet + `express-rate-limit` + `HttpOnly` session cookies.
- **Database:** PostgreSQL 16 + Prisma ORM (`16` core relational tables, including canonical `users.career_direction VARCHAR(255) NULL` + `user_profiles.show_career_direction BOOLEAN DEFAULT FALSE`, and many-to-many `projects` ↔ `project_tags`).
- **Media:** Pluggable `MediaStorageProvider` (`LocalStorageProvider` for development, `CloudinaryStorageProvider` for deployment) with server-side magic-byte validation (`JPEG`/`PNG`/`WebP`) and safe server-parsed external video embeds (YouTube, Vimeo, Google Drive).

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js `>= 20` & npm `>= 10`
- Docker & Docker Compose

### 2. Environment Variables
Copy the example environment files (never commit real `.env` files):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Key Backend variables (`backend/.env`):
- `DATABASE_URL` — PostgreSQL connection string (default Docker host port `5439`: `postgresql://portfolio:portfolio_dev_secret@localhost:5439/portfolio_db`)
- `SESSION_SECRET` — random string (`>= 16` chars)
- `OWNER_EMAIL` & `OWNER_ACCESS_CODE` — initial owner account credentials used by `prisma/seed.ts` (stored hashed with `scrypt`, never plain text)
- `SEED_DEMO_DATA=true` — seeds clearly marked `[DEMO]` sample records for local preview
- `MEDIA_STORAGE_PROVIDER=local` (`local` or `cloudinary`; if `cloudinary`, also set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)

Key Frontend variables (`frontend/.env`):
- `VITE_API_BASE_URL=http://localhost:5000/api/v1` (never put backend secrets in `VITE_*`)

### 3. Start PostgreSQL & Run Migrations + Seed

```bash
docker compose up -d postgres
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
```

### 4. Run Backend & Frontend

```bash
# Terminal 1 — Backend API (http://localhost:5050/api/v1)
cd backend
npm run dev

# Terminal 2 — Frontend App (http://localhost:5173)
cd frontend
npm install
npm run dev
```

- **Public Portfolio:** `http://localhost:5173`
- **Owner Dashboard Login:** `http://localhost:5173/admin/login` (use `OWNER_ACCESS_CODE` from `backend/.env`, default local dev seed: `khanh-demo-2026`)

### 5. Full Docker Compose Stack

```bash
docker compose up --build
```

---

## Testing & Verification

```bash
# Backend typecheck, build, unit & integration tests (Vitest + Supertest)
cd backend
npm run typecheck
npm run build
npm test

# Frontend typecheck & production build
cd frontend
npm run typecheck
npm run build
```

---

## Project Documentation
- `Portfolio_SRS_v1.0.md` (v1.0.1) — Functional & Non-Functional Requirements
- `Portfolio_DATABASE_DESIGN_v1.0.md` (v1.1) — 16-Table Relational Schema & `users.career_direction` Amendment
- `SOFTWARE_ARCHITECTURE_v1.0.md` — Technical Architecture & Conventions
- `PORTFOLIO_UI_UX_DESIGN_SPEC.md` — UI/UX & Motion Specification
- `docs/IMPLEMENTATION_PLAN.md` — Master Traceability & Conflict Resolutions
- `docs/CREATIVE_REDESIGN_PROPOSAL.md`, `docs/DESIGN_DIRECTION.md`, `docs/DESIGN_TOKENS.md`, `docs/COMPONENT_INVENTORY.md`, `docs/MOTION_SPEC.md`
- `docs/ADMIN_UX_SPEC.md`, `docs/ADMIN_COMPONENT_INVENTORY.md`, `docs/ADMIN_USER_FLOWS.md`, `docs/ADMIN_MOCKUP_PLAN.md`
- `docs/BACKEND_IMPLEMENTATION_PLAN.md`, `docs/API_SPECIFICATION.md`, `docs/DATABASE_IMPLEMENTATION_PLAN.md`, `docs/MEDIA_STORAGE_SPEC.md`, `docs/SECURITY_CHECKLIST.md`
