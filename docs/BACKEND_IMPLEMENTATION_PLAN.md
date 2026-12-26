# Backend Implementation Plan — Creative Student Portfolio

**Version:** 1.0 (Phase E Preparation)  
**Architecture:** Feature-Based Modular Monolith (`Node.js + TypeScript + Express.js + Prisma + PostgreSQL + Zod + Docker Compose`)  
**Sources:** `SOFTWARE_ARCHITECTURE_v1.0.md`, `Portfolio_DATABASE_DESIGN_v1.0.md` (v1.1), `Portfolio_SRS_v1.0.md` (v1.0.1)  

---

## 1. Folder & Layer Structure (`backend/`)

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts                  # Clearly marked DEMO seed + hashed owner access code
├── src/
│   ├── app.ts                   # Express app factory (Helmet, CORS, cookie-parser, routes, error handler)
│   ├── server.ts                # Startup env validation, graceful shutdown
│   ├── config/
│   │   ├── env.ts               # Zod-validated env schema (fail-fast on missing required vars)
│   │   ├── database.ts          # PrismaClient singleton
│   │   ├── cors.ts              # Allowlist from CORS_ORIGINS
│   │   └── logger.ts            # Structured logger (redacts secrets/tokens/cookies)
│   ├── middlewares/
│   │   ├── authenticate.middleware.ts
│   │   ├── validate-request.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   ├── not-found.middleware.ts
│   │   └── error-handler.middleware.ts
│   ├── routes/
│   │   └── index.ts             # Mounts /api/v1/auth, /api/v1/public, /api/v1/admin
│   ├── features/
│   │   ├── auth/                # login, logout, me (routes, validation, controller, service, repository, types)
│   │   ├── profile/             # reads/updates users.career_direction + user_profiles in transaction
│   │   ├── social-links/
│   │   ├── skill-groups/
│   │   ├── skills/
│   │   ├── projects/            # CRUD + multi-tag assignment + project_media in transactions
│   │   ├── project-tags/
│   │   ├── media/               # upload, list, alt_text update, external video register, reference-checked delete
│   │   ├── settings/            # template_key, theme_key, color_config, component_config
│   │   ├── sections/            # enable/disable, reorder, title/description overrides
│   │   ├── experiences/
│   │   ├── educations/
│   │   ├── workflow-steps/
│   │   ├── portfolio/           # public aggregated portfolio + authenticated preview payload
│   │   └── dashboard/           # real-time owner overview metrics
│   ├── integrations/
│   │   ├── media/
│   │   │   ├── media-storage.interface.ts
│   │   │   ├── media-storage.factory.ts
│   │   │   ├── local-storage.provider.ts
│   │   │   └── cloudinary-storage.provider.ts
│   │   └── video/
│   │       ├── video-provider.interface.ts
│   │       └── video-url.parser.ts
│   ├── shared/
│   │   ├── errors/              # AppError, UnauthorizedError, ForbiddenError, NotFoundError, ConflictError
│   │   ├── utils/               # slugify, hash (argon2/scrypt), response-envelope, async-handler
│   │   └── constants/           # SUPPORTED_TEMPLATES, SUPPORTED_THEMES, SUPPORTED_VARIANTS
│   └── tests/
│       ├── unit/
│       └── integration/
├── .env.example
├── Dockerfile
├── package.json
└── tsconfig.json
```

---

## 2. Strict Layer Boundaries
- **Routes:** HTTP verbs, paths, `authenticateMiddleware` (for `/admin/*`), `rateLimitMiddleware`, `validateRequestMiddleware`, controller handler. Zero business logic.
- **Validation:** Zod schemas for `body`, `params`, `query`. Normalizes trimmed strings and enforces max lengths.
- **Controller:** Extracts `req.user.id` (from session middleware — never from `req.body.user_id`) and validated payload, calls Service, formats unified `{ success, message, data }` envelope. Zero Prisma queries.
- **Service:** Business rules, cross-entity ownership verification (e.g., verifying `media_asset.user_id === req.user.id` before linking), Prisma `$transaction` orchestration, and Storage Adapter coordination. Zero Express `req`/`res` dependency.
- **Repository:** Encapsulated Prisma queries scoped by `user_id`.

---

## 3. Transaction Boundaries
Prisma `$transaction` is mandatory for:
1. **Profile Update (`PATCH /api/v1/admin/profile`):** Atomically updates `users.career_direction` and upserts `user_profiles.*` (including `show_career_direction`), after verifying `avatar_media_id` and `hero_media_id` belong to `userId`.
2. **Project Create/Update (`POST/PATCH /api/v1/admin/projects`):** Atomically writes `projects`, syncs `project_tag_relations` (after verifying all `tag_ids` belong to `userId`), and syncs `project_media` (after verifying all `media_asset_ids` belong to `userId`).
3. **Section / Skill / Gallery Reorder:** Atomically updates `sort_order` across all affected rows belonging to `userId`.
4. **Media Upload Compensating Action:** Upload to `MediaStorageProvider` → insert `media_assets` row → if DB insert fails, immediately call `storage.delete(storageKey)` in `catch` so no orphan file remains.

---

## 4. Phased Backend Build Sequence (Phase E)
1. **E1 — Foundation:** `backend/` scaffold, strict TypeScript, `env.ts` Zod validation, Prisma schema + initial migration + Docker Compose (`postgres:16-alpine`).
2. **E2 — Auth & Security:** Argon2/scrypt access-code hashing, `auth_sessions` (`HttpOnly` cookie), login rate-limiter, `authenticateMiddleware`, Helmet/CORS, global error handler.
3. **E3 — Profile & Media:** `profile` (with `users.career_direction` & `show_career_direction`), `social-links`, `LocalStorageProvider` + `CloudinaryStorageProvider`, `video-url.parser.ts`, reference-checked media delete.
4. **E4 — Core Content Modules:** `skill-groups`, `skills`, `project-tags`, `projects` (many-to-many + gallery), `experiences`, `educations`, `workflow-steps`.
5. **E5 — Presentation & Public/Preview APIs:** `sections`, `settings`, `dashboard`, `portfolio` (strict Published/Public filter vs authenticated Preview).
6. **E6 — Automated Tests & Frontend Wiring:** Unit tests (services, video URL parser, contrast/validation), Integration tests (auth, ownership isolation, `users.career_direction`, Project–Tag many-to-many, media upload/delete, Draft/Published isolation), and TanStack Query integration in `frontend/`.
