# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript + Vite (Frontend) | Node.js + Express + TypeScript + Prisma + PostgreSQL (Backend) | Docker Compose (Local Environment) — defined by `SOFTWARE_ARCHITECTURE_v1.0.md`.

## Users

- **Primary (Public):** Recruiters, clients, collaborators, and visitors reviewing a Multimedia Communications student's creative portfolio (videos, photography, design, and project storytelling) to evaluate skills, role, and fit.
- **Secondary (Admin):** Single student Owner managing their portfolio content, media assets, section layout, and appearance without editing source code.

## Product Purpose

Provide a maintainable, media-first personal portfolio website paired with a private Owner Dashboard so a Multimedia Communications student can showcase creative projects (images, galleries, and validated external videos), maintain profile/career direction/skills/experience/education/workflow, and customize supported templates and themes independently of content.

## Positioning

Combines an art-directed, editorial media-first public portfolio with a structured single-owner personal CMS—avoiding both static hardcoded pages and generic SaaS/CV templates—while keeping content strictly separated from presentation (templates, themes, and section ordering).

## Operating Context

- Default content language: Vietnamese (`vi-VN`), with full Vietnamese diacritic fidelity required across all weights and sizes.
- Responsive across Mobile (`360–430px`), Tablet (`768–1024px`), Desktop (`1280–1440px`), and Wide Desktop (`1600px+`).
- Public visitors browse without login; Owner authenticates via hashed access code (server-managed `HttpOnly` session cookie) at `/admin/login`.
- Preview-before-publish workflow with strict Draft/Published isolation.

## Capabilities and Constraints

- **Single-owner MVP** (all business tables scoped by `user_id` for future extensibility; no public sign-up or multi-tenant UI in MVP).
- **Canonical `users.career_direction`:** Nullable free-text attribute on `users` (distinct from `headline`, `short_bio`/`about_content`, and `skills`), paired with opt-in public visibility `user_profiles.show_career_direction` (default `FALSE`).
- **Media:** Uploaded images via pluggable `MediaStorageProvider` (`local` in dev, `cloudinary` deployable option); videos strictly via server-parsed external embeds (YouTube, Vimeo, safe Google Drive handling) — no arbitrary iframe HTML and no direct large video hosting in MVP.
- **8 core database-backed sections:** `hero`, `about`, `skills`, `projects`, `experience`, `education`, `workflow`, `contact` (achievements rendered inside Experience & Education; standalone `awards` table deferred).
- **3 complete Templates** (`editorial-mint`, `cinematic-dark`, `creative-grid`) independent of **4 Theme Presets** (`editorial-mint`, `cinematic-dark`, `warm-neutral`, `bold-creative`) and customizable color tokens.
- **No fabricated personal content:** Demo data used only for local preview/seed and clearly labeled as demo.

## Evidence on Hand

- `Portfolio_SRS_v1.0.md` (v1.0.1) — functional, business-rule, and non-functional baseline.
- `Portfolio_DATABASE_DESIGN_v1.0.md` (v1.1) — 16-table relational schema.
- `SOFTWARE_ARCHITECTURE_v1.0.md` — modular monolith backend, feature-based frontend, API `/api/v1`, Docker Compose.
- `PORTFOLIO_UI_UX_DESIGN_SPEC.md` — art direction, section specs, templates/themes, scroll/nav motion.
- `docs/IMPLEMENTATION_PLAN.md` — traceability matrix and approved Phase A conflict resolutions.
- **Absences not to fabricate:** Real student name, biography, portrait, project history, clients, or awards are not yet provided; all prototype content must be clearly marked as replaceable demo data.

## Product Principles

1. **Media-first storytelling:** Project imagery, video thumbnails, and galleries lead over chrome.
2. **Content-presentation separation:** Changing templates, themes, or section order never alters or loses content.
3. **Truthful publication boundaries:** Drafts, disabled sections, and private fields (`show_career_direction = false`, hidden links) never leak to Public APIs.
4. **Accessible & calm usability:** Keyboard navigation, WCAG AA contrast, and `prefers-reduced-motion` are baseline requirements.

## Accessibility & Inclusion

- WCAG 2.1/2.2 AA contrast (`>= 4.5:1` normal text, `>= 3:1` large text & UI controls) with contrast warnings in the Appearance Editor.
- Full keyboard accessibility, visible focus (`scroll-padding-top` / `scroll-margin-top` so sticky nav never obscures focus or headings), semantic heading hierarchy, meaningful `alt` text, and `prefers-reduced-motion: reduce` support.
