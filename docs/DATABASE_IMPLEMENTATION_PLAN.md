# Database Implementation Plan — Creative Student Portfolio

**Version:** 1.0 (Phase E Preparation)  
**Engine:** PostgreSQL 16 (`postgres:16-alpine` via Docker Compose)  
**ORM & Migrations:** Prisma Migrate (`backend/prisma/schema.prisma`)  
**Source of Truth:** `Portfolio_DATABASE_DESIGN_v1.0.md` (v1.1 Amended)  

---

## 1. Schema Verification Checklist (16 Core Tables)

All 16 tables from `Portfolio_DATABASE_DESIGN_v1.0.md` (v1.1) are preserved with **zero unnecessary extra tables**:

| # | Table | Key Columns & Constraints Verified |
|---|---|---|
| 1 | `users` | `id UUID PK`, `email VARCHAR(255) UNIQUE NULL`, `access_code_hash TEXT NOT NULL`, **`career_direction VARCHAR(255) NULL`** *(canonical free text, non-enum)*, `status` (`active\|disabled`), `last_login_at`, timestamps |
| 2 | `auth_sessions` | `id UUID PK`, `user_id FK -> users(id) CASCADE`, `token_hash TEXT UNIQUE NOT NULL`, `expires_at`, `revoked_at`, `last_used_at` |
| 3 | `user_profiles` | `id UUID PK`, `user_id UNIQUE FK -> users(id) CASCADE`, `display_name`, `full_name`, `headline`, `short_bio`, `about_content`, `university`, `major`, `academic_year`, **`show_career_direction BOOLEAN NOT NULL DEFAULT FALSE`**, `location`, `availability_label`, `avatar_media_id FK SET NULL`, `hero_media_id FK SET NULL`, `is_public BOOLEAN DEFAULT FALSE` |
| 4 | `social_links` | `user_id FK CASCADE`, `platform`, `label`, `url`, `is_visible`, `sort_order` |
| 5 | `skill_groups` | `user_id FK CASCADE`, `name`, `description`, `sort_order`, `is_visible`, `UNIQUE(user_id, name)` |
| 6 | `skills` | `user_id FK CASCADE`, `group_id FK -> skill_groups SET NULL`, `name`, `description`, `proficiency_label`, `icon_media_id FK SET NULL`, `sort_order`, `is_visible`, `publication_status` (`draft\|published`) |
| 7 | `projects` | `user_id FK CASCADE`, `title`, `slug`, `short_description`, `description`, `participation_type`, `role`, **`tools TEXT[] DEFAULT '{}'`** *(SRS FR-13)*, `cover_media_id FK SET NULL`, `start_date`, `end_date`, `external_url`, `is_featured`, `sort_order`, `publication_status`, `published_at`, `UNIQUE(user_id, slug)` |
| 8 | `project_tags` | `user_id FK CASCADE`, `name`, `slug`, `description`, `color`, `UNIQUE(user_id, name)`, `UNIQUE(user_id, slug)` |
| 9 | `project_tag_relations` | Composite PK `(project_id, tag_id)`, `user_id`, FKs to `projects` & `project_tags` `CASCADE` (true many-to-many) |
| 10 | `media_assets` | `user_id FK CASCADE`, `media_type`, `source_type`, `original_name`, `storage_provider`, `storage_key`, `external_url`, **`provider`, `provider_media_id`, `embed_url`**, `mime_type`, `file_size_bytes`, `width`, `height`, `duration_seconds`, `thumbnail_url`, `alt_text` |
| 11 | `project_media` | `project_id FK CASCADE`, `media_asset_id FK RESTRICT`, `display_role`, `caption`, `sort_order`, `UNIQUE(project_id, media_asset_id, display_role)` |
| 12 | `user_settings` | `user_id UNIQUE FK CASCADE`, `template_key DEFAULT 'editorial-mint'`, `theme_key DEFAULT 'editorial-mint'`, `color_config JSONB`, `component_config JSONB`, `custom_config JSONB` |
| 13 | `portfolio_sections` | `user_id FK CASCADE`, `section_key`, `title_override`, `description_override`, `is_enabled`, `sort_order`, `section_config JSONB`, `UNIQUE(user_id, section_key)` |
| 14 | `experiences` | `user_id FK CASCADE`, `position`, `organization`, `description`, `achievements`, `start_date`, `end_date`, `is_current`, `logo_media_id FK SET NULL`, `sort_order`, `publication_status` |
| 15 | `educations` | `user_id FK CASCADE`, `institution`, `major`, `description`, `start_date`, `end_date`, `achievement`, `sort_order`, `publication_status` |
| 16 | `workflow_steps` | `user_id FK CASCADE`, `title`, `description`, `icon_media_id FK SET NULL`, `sort_order`, `is_visible` |

---

## 2. Migration & Preservation Strategy
1. **Initial Migration (`0001_init_portfolio_schema`):** Generated via `prisma migrate dev` plus SQL `CHECK` constraints (`end_date >= start_date`, `source_type` upload/external invariant, valid `publication_status` values) added in the migration SQL.
2. **Existing Data Safety:** `users.career_direction` is nullable (`DEFAULT NULL`) and `user_profiles.show_career_direction` defaults to `FALSE`, guaranteeing existing user rows never receive fabricated values or accidental public exposure.
3. **Indexes:** Apply all indexes defined in `Portfolio_DATABASE_DESIGN_v1.0.md` §8 (`projects(user_id, publication_status, sort_order)`, partial index on `projects(user_id, is_featured) WHERE is_featured = TRUE`, `project_tag_relations(tag_id)`, `project_media(project_id, sort_order)`, `skills(user_id, sort_order)`, `media_assets(user_id)`, etc.).

---

## 3. Development Seed Plan (`backend/prisma/seed.ts`)
- Idempotent seed script for local development ONLY (never auto-runs in production).
- Creates 1 Owner account using `OWNER_ACCESS_CODE` from `.env` (hashed with `argon2` or `scrypt`, never stored plain text).
- Initializes `user_settings` (`editorial-mint` template & theme) and all 8 `portfolio_sections`.
- Optionally seeds clearly labeled `[DEMO]` records (`Minh Khánh — [DEMO]`, demo projects/tags/skills) gated behind `SEED_DEMO_DATA=true` so production deployments can bootstrap a clean Owner account with zero fake personal claims (`BR-15`).
