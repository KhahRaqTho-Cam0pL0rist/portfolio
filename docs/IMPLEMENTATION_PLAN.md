# Implementation Plan — Creative Student Portfolio

**Status:** Phase A Audit Complete — Ready for Phase B Approval  
**Workspace:** `d:\PROJECT\Khanh_profile`  
**Stack:** Node.js + Express + TypeScript + Prisma + PostgreSQL | React + TypeScript + Vite | Docker Compose  

---

## 1. Document Summaries

### 1.1 `Portfolio_SRS_v1.0.md` (Amended v1.0.1) — Source of Truth for Product Behavior
- Defines a single-owner MVP **Creative Student Portfolio + Personal Content Management System** for a Multimedia Communications student (default content language: Vietnamese, responsive web).
- Covers 2 subsystems: **Public Portfolio** (read-only published content, media-first project showcase, project detail/gallery) and **Owner Dashboard** (access-code login, CRUD for Profile, Social Links, Skills, Projects, Media Library, Experience, Education, Workflow, Section visibility/ordering, Template/Theme/Color/Variant customization, Preview & Draft/Publish workflow).
- Specifies 36 functional requirements (`FR-01`..`FR-36`), 19 business rules (`BR-01`..`BR-19`), 8 non-functional requirement groups (`NFR-01`..`NFR-08`), route structure, and 23 acceptance criteria (`AC-01`..`AC-23`).
- Explicitly excludes public sign-up, multi-tenant/multi-user in MVP, free-form drag-and-drop website builder, social comments/chat, and self-hosted large video streaming.

### 1.2 `Portfolio_DATABASE_DESIGN_v1.0.md` (Amended v1.1) — Source of Truth for Data Relationships
- Defines **16 core PostgreSQL tables** with UUID primary keys, `user_id` ownership scoping (for future multi-owner extensibility), UTC timestamps, `sort_order`, and `publication_status` (`draft` / `published`).
- Key relations: `users (1) — (0..1) user_profiles`, `users (1) — (0..1) user_settings`, `projects (N) — (N) project_tags` via `project_tag_relations`, centralized `media_assets` referenced by `user_profiles`, `projects`, `project_media`, `skills`, `experiences`, `workflow_steps`.
- **v1.1 Amendment:** Canonical `career_direction VARCHAR(255) NULL` (free text, distinct from `headline`, `short_bio`/`about_content`, and `skills`) moved onto `users`, paired with `user_profiles.show_career_direction BOOLEAN NOT NULL DEFAULT FALSE` for opt-in public visibility. Added `projects.tools TEXT[]` (matching SRS FR-13) and `media_assets` external video columns (`provider`, `provider_media_id`, `embed_url`) matching Architecture Section 7.5.

### 1.3 `SOFTWARE_ARCHITECTURE_v1.0.md` — Source of Truth for Code Organization & Tech Stack
- **Backend:** Modular Monolith, feature-based (`backend/src/features/<feature>/*` separating `routes`, `validation`, `controller`, `service`, `repository`, `types`), REST API under `/api/v1`, Zod validation, Prisma ORM, PostgreSQL, server-managed sessions via `HttpOnly` cookies, rate limiting, Helmet, CORS.
- **Frontend:** React + TypeScript + Vite, feature-based (`frontend/src/features/*`), React Router, TanStack Query, React Hook Form + Zod, reusable `components/ui/*`, strictly separated `PublicLayout` and `AdminLayout`.
- **Media:** Storage Adapter (`MediaStorageProvider`) with `LocalStorageProvider` (dev) and `CloudinaryStorageProvider` (deployable option). Images uploaded via backend multipart/form-data with MIME + magic-byte + size validation. Videos via external embed URLs (YouTube, Vimeo, and safe Google Drive handling) parsed/normalized server-side.
- **Environment:** Docker Compose (`postgres:16-alpine`, `backend`, `frontend`), `.env.example` only in Git (never commit `.env` or secrets, never put backend secrets in `VITE_*`).

### 1.4 `PORTFOLIO_UI_UX_DESIGN_SPEC.md` (v2.0) — Source of Truth for Visual & Interaction Behavior
- **Art Direction:** *Editorial Creative Portfolio + Soft Modern Minimalism + Cinematic Storytelling* — warm off-white/cream backgrounds (`#F6F7F3`), pale mint surfaces (`#E8F3ED`), deep charcoal text (`#202B28`), teal/emerald accent (`#278574`), expressive Vietnamese-safe display + body typography, framed portrait Hero, media-first 3/2/1-column project cards.
- **Templates & Themes:** 3 complete Templates (`Editorial Mint`, `Cinematic Dark`, `Creative Grid`) separated from 4 Theme Presets (`Editorial Mint`, `Cinematic Dark`, `Warm Neutral`, `Bold Creative`) and customizable color tokens with contrast warning.
- **Scroll & Navigation Motion (Section 8):** Subdued/transparent initial navigation over Hero; smooth reveal into compact sticky header after scrolling ~15–25% of Hero height (using `IntersectionObserver` sentinel + hysteresis to avoid flicker, no layout jump); active-section scroll spy with `scroll-margin-top` and `aria-current`; restrained one-time section reveals; strict `prefers-reduced-motion` support; no scroll-jacking, no autoplay video with sound.

### 1.5 `AGENT_UI_UX_SETUP_AND_BUILD_PROMPT.md` — Skill Setup & Workflow Guide
- Mandates installing and verifying **UI UX Pro Max** (`uipro init --ai antigravity`) and **Impeccable** (`npx impeccable install` for Antigravity, project scope), reading their `SKILL.md` files, and actively using them: UI UX Pro Max for design direction/tokens/components and Impeccable for live visual critique/audit/polish on rendered screenshots.
- Enforces phased execution: Audit → Design Proposal → Public Portfolio Prototype (with visual review) → Admin Dashboard → Backend/DB Integration → QA.

---

## 2. Requirements Traceability Matrix

| Requirement IDs | Capability | Backend Feature / Module | Frontend Feature / Route | DB Tables |
|---|---|---|---|---|
| `FR-01`, `FR-02`, `UIUX §4.1, §8.1` | Public Portfolio, scroll-revealed sticky nav, scroll spy, 404 | `features/portfolio` (`GET /api/v1/public/portfolio`) | `layouts/public-layout`, `pages/public/PortfolioPage`, `NotFoundPage` (`/`, `*`) | `user_profiles`, `portfolio_sections`, `user_settings` |
| `FR-03`..`FR-06`, `BR-01`..`BR-03`, `BR-18` | Owner access-code login, sessions, rate-limit, logout | `features/auth`, `middlewares/authenticate`, `rate-limit` (`/api/v1/auth/*`) | `features/auth`, `pages/admin/LoginPage` (`/admin/login`) | `users`, `auth_sessions` |
| `FR-07`, `FR-08`, `BR-15`, `BR-19`, `AC-23` | Profile CRUD & canonical `users.career_direction` + visibility | `features/profile` (`/api/v1/admin/profile`) | `features/profile`, `pages/admin/ProfilePage` (`/admin/profile`), Hero/About sections | `users`, `user_profiles`, `media_assets` |
| `FR-09`, `BR-16` | Contact & Social links CRUD + visibility | `features/social-links` (`/api/v1/admin/social-links`) | `features/profile` / Contact section | `social_links` |
| `FR-10`..`FR-12` | Skill Groups & Skills CRUD, ordering, visibility | `features/skill-groups`, `features/skills` (`/api/v1/admin/skill-groups`, `/api/v1/admin/skills`) | `features/skills`, `pages/admin/SkillsPage` (`/admin/skills`), Skills section | `skill_groups`, `skills`, `media_assets` |
| `FR-13`..`FR-17`, `BR-06`, `BR-08`, `BR-17` | Projects CRUD, multi-tag assignment, featured, public detail | `features/projects`, `features/project-tags` (`/api/v1/admin/projects`, `/api/v1/admin/project-tags`, `/api/v1/public/projects/:slug`) | `features/projects`, `features/project-tags`, `ProjectsPage`, `ProjectEditorPage`, `ProjectDetailPage` (`/projects/:slug`, `/admin/projects*`) | `projects`, `project_tags`, `project_tag_relations`, `project_media` |
| `FR-18`..`FR-21`, `BR-07`, `BR-09`, `BR-10` | Image upload (Storage Adapter), Media Library, safe video URL parsing & gallery | `features/media`, `integrations/media/*`, `integrations/video/*` (`/api/v1/admin/media*`) | `features/media`, `components/media/*`, `MediaLibraryPage` (`/admin/media`) | `media_assets`, `project_media` |
| `FR-22`..`FR-24` | Experience & Education CRUD, timeline display | `features/experiences`, `features/educations` (`/api/v1/admin/experiences`, `/api/v1/admin/educations`) | `features/experiences`, `features/educations`, `/admin/experience`, `/admin/education` | `experiences`, `educations` |
| `FR-25` | Creative Workflow Steps CRUD & ordering | `features/workflow-steps` (`/api/v1/admin/workflow-steps`) | `features/workflow`, `/admin/workflow` | `workflow_steps` |
| `FR-26`..`FR-28`, `BR-12`, `BR-14` | Section enable/disable, ordering, title/description overrides | `features/sections` (`/api/v1/admin/sections`) | `features/sections`, `/admin/sections` | `portfolio_sections` |
| `FR-29`..`FR-32`, `BR-11`, `BR-13` | 3 Templates, 4 Theme presets, custom color tokens, component variants | `features/settings` (`/api/v1/admin/settings`) | `features/settings`, `styles/tokens.css`, `styles/themes/*`, `/admin/appearance`, `/admin/settings` | `user_settings` |
| `FR-33`..`FR-35`, `BR-04`, `BR-05` | Preview (Desktop/Mobile) & Draft/Published isolation | `features/portfolio` (`GET /api/v1/admin/preview`), status filters in public queries | Admin Preview mode & Publish controls | `user_profiles`, `projects`, `skills`, `experiences`, `educations` |
| `FR-36` | Dashboard Overview real metrics & shortcuts | `features/dashboard` (`GET /api/v1/admin/dashboard`) | `pages/admin/DashboardPage` (`/admin`) | Aggregated counts across content tables |
| `NFR-01`..`NFR-08` | Performance, security, usability, responsive, a11y, reliability | Helmet, CORS, rate-limit, Zod, magic-byte check, transactions | Lazy media, responsive breakpoints, keyboard focus, contrast checks, `prefers-reduced-motion` | Constraints, indexes, foreign keys |

---

## 3. Conflicts, Ambiguities, Omissions & Proposed Resolutions

| # | Area | Conflict / Ambiguity / Omission | Resolution |
|---|---|---|---|
| **C-01** | `users.career_direction` placement & visibility | `Portfolio_DATABASE_DESIGN_v1.0.md` placed `career_direction` on `user_profiles` without per-field visibility. Goal §4 mandates canonical `users.career_direction` (`VARCHAR(255) NULL`), and UI/UX Spec AC-17 requires opt-in public display. | **Amended in DB Design v1.1 & SRS v1.0.1:** Canonical `career_direction VARCHAR(255) NULL` moved to `users`; removed duplicate from `user_profiles`; added `user_profiles.show_career_direction BOOLEAN NOT NULL DEFAULT FALSE`. Public API exposes `career_direction` only when `is_public && show_career_direction && career_direction`. |
| **C-02** | Video upload vs. external embed in MVP | DB Design §11 (DB-03) and Arch §6.1 mention limited video uploads (`MAX_VIDEO_SIZE_MB`), while SRS §2.3, Arch §7.1/7.4/15, UI/UX §5.4, and Goal §5/8 mandate **external embeds only** for MVP. | **Follow SRS + Arch §15 + Goal:** MVP uploads images only (JPEG/PNG/WebP via `MediaStorageProvider`). Videos use external URLs (YouTube, Vimeo, and Google Drive external/verified embed) parsed/normalized server-side; never render arbitrary iframe HTML. |
| **C-03** | External video columns on `media_assets` | DB Design §4.10 lacked `provider`, `provider_media_id`, `embed_url` recommended by Arch §7.5. | **Amended in DB Design v1.1:** Added nullable `provider`, `provider_media_id`, and `embed_url` to `media_assets` (keeping `external_url` as user-supplied URL). |
| **C-04** | API version prefix | DB Design §9 uses `/api/...`; Arch §3.5/15 and Goal §5 mandate `/api/v1/...`. | **Follow Arch & Goal:** All REST endpoints use `/api/v1` (`/api/v1/public/*`, `/api/v1/auth/*`, `/api/v1/admin/*`). |
| **C-05** | Admin routes completeness | Arch §4.2/12 omits Experience, Education, Workflow, Sections, and Appearance routes that SRS §5.3 & UI/UX §7 require. | **Follow SRS §5.3:** Implement all 13 Admin routes (`/admin`, `/admin/login`, `/admin/profile`, `/admin/skills`, `/admin/projects`, `/admin/projects/new`, `/admin/projects/:id/edit`, `/admin/experience`, `/admin/education`, `/admin/workflow`, `/admin/media`, `/admin/sections`, `/admin/appearance`, `/admin/settings`). |
| **C-06** | `projects.tools` omission | SRS FR-13 & UI/UX §4.5 include optional `Tools` used on a project, omitted from DB Design §4.7. | **Amended in DB Design v1.1:** Added `tools TEXT[] NOT NULL DEFAULT '{}'` to `projects`. |
| **C-07** | Optional `Awards / Certificates` section | SRS §2.2 & UI/UX §3 list optional `Awards / Certificates`, while DB Design §4.13 defines 8 core `section_key`s and stores achievements on `experiences.achievements` and `educations.achievement`. | Keep the 8 database-backed core sections for MVP (`hero`, `about`, `skills`, `projects`, `experience`, `education`, `workflow`, `contact`) and render achievements within Experience & Education. Defer a separate `awards` table unless explicitly requested. |
| **C-08** | Document file locations | Arch §9.2 & Agent Prompt §2 reference `docs/Portfolio_SRS_v1.0.md`, while the 5 source docs live in repo root. | Keep the 5 original docs in repo root without duplicating them; place all new generated docs (`IMPLEMENTATION_PLAN.md`, `DESIGN_*.md`, `COMPONENT_INVENTORY.md`, `MOTION_SPEC.md`) in `docs/`. |
| **C-09** | Windows sandbox execution | Local `exebox` sandbox fails on this machine with `CreateProcessSecurityEnvironment: The filename or extension is too long.` | Commands must run with user-approved elevated execution (`BypassSandbox: true`) when needed; noted transparently in progress reports. |

---

## 4. Proposed Implementation Phases

### Phase A — Document & Repository Audit *(Current Phase — Complete)*
- Inspect repo, Node/npm/Python, git status.
- Read all 5 mandatory documents in full.
- Install and verify **UI UX Pro Max** (`.agents/skills/ui-ux-pro-max/SKILL.md`) and **Impeccable** (`.agent/skills/impeccable/SKILL.md` + `.agents/hooks.json`).
- Amend `Portfolio_DATABASE_DESIGN_v1.0.md` and `Portfolio_SRS_v1.0.md` for `users.career_direction` and external video metadata.
- Author `docs/IMPLEMENTATION_PLAN.md`.

### Phase B — Design Foundation
- Use **UI UX Pro Max** (`search.py --design-system` + domain/stack queries) and `PORTFOLIO_UI_UX_DESIGN_SPEC.md` to establish the visual system.
- Produce:
  - `docs/DESIGN_DIRECTION.md`
  - `docs/DESIGN_TOKENS.md` (Editorial Mint default + Cinematic Dark, Warm Neutral, Bold Creative presets + 3 Templates)
  - `docs/COMPONENT_INVENTORY.md`
  - `docs/MOTION_SPEC.md` (Hero entrance, scroll-revealed sticky nav with sentinel/hysteresis, scroll spy, section reveals, reduced motion)

### Phase C — Public Portfolio Prototype
- Scaffold `frontend/` (React + TypeScript + Vite + Tailwind CSS + React Router + TanStack Query + React Hook Form + Zod + Phosphor Icons + Motion).
- Build Public Portfolio using clearly labeled demo data (Vietnamese Multimedia Communications student sample, marked `DEMO`):
  - Initial Hero + subdued nav → scroll-revealed compact sticky nav + active-section scroll spy + mobile drawer.
  - Hero, About + Career Direction, Skills, Featured Projects & Project Listing (with image/video thumbnail + play affordance + safe embed modal/detail `/projects/:slug` + gallery), Experience, Education, Workflow, Contact, Footer.
  - All 3 Templates & 4 Theme Presets wired to CSS variables.
  - Responsive (360–430px, 768–1024px, 1280–1440px, 1600px+) & `prefers-reduced-motion`.
- Capture real desktop, tablet, and mobile screenshots; run **Impeccable** critique & audit; fix visual/UX issues and re-verify before Phase D.

### Phase D — Admin Experience
- Build `AdminLayout` and all SRS §5.3 Admin routes:
  - Login (`/admin/login`), Overview (`/admin`), Profile (`/admin/profile` with `career_direction` + `show_career_direction` toggle + Social Links), Skills & Skill Groups (`/admin/skills`), Projects CRUD + Multi-tag selector + Gallery & Video URL manager (`/admin/projects*`), Experience (`/admin/experience`), Education (`/admin/education`), Workflow (`/admin/workflow`), Media Library (`/admin/media`), Sections (`/admin/sections`), Appearance (`/admin/appearance` — Templates, Themes, Custom colors with WCAG contrast warning, Component variants), Settings (`/admin/settings`), and Desktop/Mobile Preview + Publish controls.

### Phase E — Backend & Database Integration
- Scaffold `backend/` (Node.js + Express + TypeScript + Prisma + Zod + Multer/sharp/file-type + Argon2/bcrypt + Helmet + express-rate-limit).
- Create `backend/prisma/schema.prisma`, initial migration (including `users.career_direction` and `user_profiles.show_career_direction`), and clearly labeled demo `seed.ts`.
- Implement all feature modules under `/api/v1` with `routes → validation → controller → service → repository`:
  - `auth`, `profile`, `social-links`, `skill-groups`, `skills`, `projects`, `project-tags`, `media` (`LocalStorageProvider` + `CloudinaryStorageProvider` + safe `video-url.parser.ts`), `experiences`, `educations`, `workflow-steps`, `sections`, `settings`, `portfolio` (public & authenticated preview), `dashboard`.
- Connect Frontend API client & TanStack Query hooks to real Backend APIs (removing demo fallback from live mode while keeping demo seed clearly marked).
- Add `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `.env.example` files, and `.gitignore`.

### Phase F — QA & Delivery
- Run TypeScript typecheck, lint, unit & integration tests (backend & frontend), Prisma migration checks, production frontend build, Docker Compose startup.
- Verify all 12 Phase F acceptance checks, responsive layouts, scroll/nav animations, and reduced-motion mode.
- Write comprehensive `README.md`.

---

## 5. Acceptance Criteria Checklist

### Product & Data (SRS AC-01..AC-23 & Goal §4, §9)
- [ ] **AC-01 / AC-02 / AC-19:** Visitor accesses Public Portfolio without login; only Published/public data is shown; Drafts and private fields are hidden from Public API.
- [ ] **AC-03 / AC-04 / AC-05:** Owner signs in with hashed access code (no plain text, rate-limited, `HttpOnly` session cookie) and signs out (session revoked); unauthenticated requests to `/api/v1/admin/*` return `401`.
- [ ] **AC-06 / AC-23:** Owner edits Profile and `users.career_direction` (free text, nullable, canonical on `users`, preserved as `NULL` for existing records) with `show_career_direction` visibility toggle; exposed publicly only when entered and enabled.
- [ ] **AC-07:** Owner creates, edits, deletes, toggles, and reorders Skill Groups and Skills.
- [ ] **AC-08 / AC-09 / AC-10 / AC-11:** Owner creates/edits/deletes Projects with multi-tag many-to-many relations, cover image, gallery images, and validated external video URLs; Visitors open `/projects/:slug` for Published projects only.
- [ ] **AC-12 / AC-13:** Owner manages Experience, Education, and Workflow Steps.
- [ ] **AC-14:** Owner enables/disables and reorders Sections without losing data; disabled/empty sections are omitted from Public Portfolio and navigation.
- [ ] **AC-15 / AC-16 / AC-17:** Owner switches among 3 complete Templates (`Editorial Mint`, `Cinematic Dark`, `Creative Grid`), 4 Theme presets, custom color tokens (with contrast warning), and component variants without losing content.
- [ ] **AC-18:** Owner previews Desktop/Mobile changes before publishing.
- [ ] **AC-20 / AC-21 / AC-22:** Responsive across 360–430px, 768–1024px, 1280–1440px, 1600px+; server-side upload/URL validation & graceful fallbacks; no fabricated personal claims.

### UI/UX & Motion (UI/UX Spec §8, §14)
- [ ] **UX-01:** Editorial Creative Portfolio + Soft Modern Minimalism aesthetic with strong Vietnamese typography and media-first cards.
- [ ] **UX-02:** Initial Hero state has subdued/minimal navigation; scrolling past ~15–25% of Hero smoothly reveals compact sticky navigation without flicker or layout jump, and reverts at top.
- [ ] **UX-03:** Smooth section scrolling with `scroll-margin-top`, `IntersectionObserver` active-section scroll spy, keyboard focus, `aria-current`, and mobile touch menu.
- [ ] **UX-04:** One-time restrained section reveals; `prefers-reduced-motion` disables parallax/stagger/large transforms while keeping everything immediately visible and usable.
- [ ] **UX-05:** No scroll-jacking, no forced horizontal scroll, no autoplay video with sound, no arbitrary iframe HTML.
