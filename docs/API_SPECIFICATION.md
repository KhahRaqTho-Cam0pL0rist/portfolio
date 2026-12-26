# REST API Specification (`/api/v1`) — Creative Student Portfolio

**Version:** 1.0 (Phase E Preparation)  
**Base URL:** `/api/v1`  
**Content-Type:** `application/json` (except `POST /api/v1/admin/media/upload` which uses `multipart/form-data`)  

---

## 1. Unified Response & Error Envelopes

**Success (`200`, `201`):**
```json
{
  "success": true,
  "message": "Operation succeeded",
  "data": {}
}
```

**Validation Error (`400`):**
```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [{ "field": "career_direction", "message": "Must be at most 255 characters" }]
}
```

**Business / Auth Error (`401`, `403`, `404`, `409`, `429`, `500`):**
```json
{
  "success": false,
  "message": "Media asset is currently referenced by published content",
  "code": "MEDIA_IN_USE"
}
```

---

## 2. Authentication Endpoints (`/api/v1/auth`)

| Method | Endpoint | Auth | Rate Limit | Request / Response |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public | 5 req / 15 min per IP | Body: `{ access_code: string (min 6, max 128) }`. Sets `HttpOnly`, `SameSite=Lax`, `Secure` (prod) cookie `portfolio_session`. Returns `{ user: { id, email, career_direction } }`. Errors: `401 INVALID_CREDENTIALS`, `429 RATE_LIMITED`. |
| `POST` | `/api/v1/auth/logout` | Owner | Standard | Revokes current session (`revoked_at = NOW()`), clears cookie. Returns `{ logged_out: true }`. |
| `GET` | `/api/v1/auth/me` | Owner | Standard | Returns `{ id, email, career_direction, last_login_at }`. Never returns `access_code_hash`. Error: `401 UNAUTHORIZED`. |

---

## 3. Public Portfolio Endpoints (`/api/v1/public`) — Read-Only, No Login

> **Hard Privacy Contract:** Only returns data when `user_profiles.is_public = TRUE`. Filters out all `draft` records, `is_visible = FALSE` items, disabled sections, `access_code_hash`, and private `users.career_direction` (included **only** when `user_profiles.show_career_direction = TRUE` and non-empty).

| Method | Endpoint | Response DTO Summary |
|---|---|---|
| `GET` | `/api/v1/public/portfolio` | Full public payload: `profile` (with conditional `career_direction`), visible `social_links`, visible `skill_groups` + published visible `skills`, published `projects` (with `tags`, `cover_media`, `media_items`), published `experiences`, published `educations`, visible `workflow_steps`, enabled `sections` (ordered), and `settings`. Returns `404 PORTFOLIO_NOT_PUBLIC` if `is_public = false`. |
| `GET` | `/api/v1/public/projects` | Query: `?tag=<slug>&featured=true`. Returns published `ProjectPublicDTO[]`. |
| `GET` | `/api/v1/public/projects/:slug` | Single published project detail with full `description`, `tools`, `tags`, `cover_media`, ordered `media_items`. Returns `404 PROJECT_NOT_FOUND` for missing or `draft` slugs. |
| `GET` | `/api/v1/public/tags` | Tags attached to at least one published project. |

---

## 4. Owner Admin Endpoints (`/api/v1/admin`) — Auth + Ownership Required

All endpoints below require `authenticateMiddleware`. Ownership is strictly enforced by scoping every query and mutation to `req.user.id` (ignoring any client-provided `user_id`).

### 4.1 Dashboard & Preview
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/admin/dashboard` | Real counts: `projects_published`, `projects_draft`, `skills_published`, `media_count`, `sections_enabled`, `is_public`. |
| `GET` | `/api/v1/admin/preview` | Full Portfolio payload including `draft` items, disabled sections, and private `career_direction` (flagged with `is_preview: true`) for Desktop/Mobile Owner Preview. |

### 4.2 Profile & Canonical `users.career_direction`
| Method | Endpoint | Request / Response & Validation |
|---|---|---|
| `GET` | `/api/v1/admin/profile` | Returns combined `ProfileAdminDTO`: `user_profiles.*` + `career_direction` (from `users.career_direction`) + `show_career_direction` + resolved `avatar_media` & `hero_media`. |
| `PATCH` | `/api/v1/admin/profile` | Body (all optional): `display_name` (1–150), `full_name` (0–150 \| null), `headline` (0–255 \| null), **`career_direction` (0–255 \| null, free text, trimmed; empty string normalized to `null`)**, **`show_career_direction` (boolean)**, `short_bio` (0–500 \| null), `about_content` (text \| null), `university`, `major`, `academic_year`, `location`, `availability_label`, `avatar_media_id` (UUID \| null), `hero_media_id` (UUID \| null), `is_public` (boolean). Runs in `$transaction` updating `users` + `user_profiles`. |

### 4.3 Social Links
| Method | Endpoint | Notes |
|---|---|---|
| `GET` / `POST` | `/api/v1/admin/social-links` | `platform` enum (`email`, `phone`, `facebook`, `linkedin`, `behance`, `instagram`, `github`, `website`, `other`), `label`, `url`, `is_visible`, `sort_order`. |
| `PATCH` / `DELETE` | `/api/v1/admin/social-links/:id` | Ownership-checked update/delete. |

### 4.4 Skill Groups & Skills
| Method | Endpoint | Notes |
|---|---|---|
| `GET` / `POST` | `/api/v1/admin/skill-groups` | Unique `(user_id, name)` → `409 SKILL_GROUP_EXISTS`. |
| `PATCH` / `DELETE` | `/api/v1/admin/skill-groups/:id` | Deleting sets `skills.group_id = NULL`. |
| `GET` / `POST` | `/api/v1/admin/skills` | `name`, `group_id`, `description`, `proficiency_label`, `icon_media_id`, `sort_order`, `is_visible`, `publication_status`. |
| `PATCH` / `DELETE` | `/api/v1/admin/skills/:id` | Ownership-checked update/delete. |
| `PATCH` | `/api/v1/admin/skills/reorder` | Body: `{ items: [{ id, sort_order }] }` in `$transaction`. |

### 4.5 Projects & Project Tags
| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/api/v1/admin/projects` | Query: `?status=draft\|published&featured=true&tag=<id>&q=<search>`. |
| `POST` | `/api/v1/admin/projects` | Body: `title` (required), `slug` (optional, auto-generated unique per user), `short_description`, `description`, `participation_type`, `role`, `tools: string[]`, `cover_media_id`, `start_date`, `end_date` (`>= start_date`), `external_url`, `is_featured`, `sort_order`, `publication_status`, `tag_ids: UUID[]`, `media_items: [{ media_asset_id, display_role, caption, sort_order }]`. Transactional. |
| `GET` / `PATCH` / `DELETE` | `/api/v1/admin/projects/:id` | `PATCH` updates project + syncs `tag_ids` and `media_items` transactionally. `DELETE` cascades `project_tag_relations` & `project_media` without deleting shared `media_assets`. |
| `GET` / `POST` | `/api/v1/admin/project-tags` | Unique `(user_id, name)` and `(user_id, slug)`. |
| `PATCH` / `DELETE` | `/api/v1/admin/project-tags/:id` | Ownership-checked update/delete. |

### 4.6 Media Library
| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/api/v1/admin/media` | Query: `?media_type=image\|video&source_type=upload\|external`. Includes `reference_count`. |
| `POST` | `/api/v1/admin/media/upload` | `multipart/form-data` (`file`, optional `alt_text`). Validates MIME + magic bytes + `MAX_IMAGE_SIZE_MB`. Returns created `MediaAssetDTO` (`201`). |
| `POST` | `/api/v1/admin/media/external` | Body: `{ url: string, thumbnail_url?: string, alt_text?: string }`. Parses & normalizes YouTube/Vimeo/Google Drive server-side (`400 UNSUPPORTED_VIDEO_URL` on invalid/unsafe URL). |
| `PATCH` | `/api/v1/admin/media/:id` | Update `alt_text` or `thumbnail_url`. |
| `DELETE` | `/api/v1/admin/media/:id` | Checks all referencing tables; returns `409 MEDIA_IN_USE` with reference list if in use; otherwise deletes DB record + physical file via `MediaStorageProvider`. |

### 4.7 Experience, Education, Workflow, Sections & Settings
| Resource | Endpoints | Key Validation |
|---|---|---|
| Experiences | `GET/POST /api/v1/admin/experiences`, `PATCH/DELETE /:id` | `end_date >= start_date`, `publication_status` |
| Educations | `GET/POST /api/v1/admin/educations`, `PATCH/DELETE /:id` | `end_date >= start_date`, `publication_status` |
| Workflow | `GET/POST /api/v1/admin/workflow-steps`, `PATCH/DELETE /:id`, `PATCH /reorder` | `title`, `description`, `sort_order`, `is_visible` |
| Sections | `GET /api/v1/admin/sections`, `PATCH /:sectionKey`, `PATCH /reorder` | `section_key` in 8 supported keys; disabling preserves underlying data |
| Settings | `GET /api/v1/admin/settings`, `PATCH /api/v1/admin/settings` | Validates `template_key`, `theme_key`, hex colors in `color_config`, supported keys in `component_config`; rejects arbitrary HTML/CSS |
