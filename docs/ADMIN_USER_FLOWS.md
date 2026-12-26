# Admin User Flows — Creative Student Portfolio

**Version:** 1.0 (Phase D Preparation)  
**Purpose:** End-to-end interaction sequences for all critical Owner tasks, including error recovery and security gates.

---

## Flow 1 — Owner Login & Session Lifecycle
1. Owner opens `/admin` (or any `/admin/*` route).
2. `RequireAuth` calls `GET /api/v1/auth/me`. On `401`, redirects to `/admin/login` preserving `from` path.
3. Owner enters Access Code in `LoginForm` (paste & password-manager friendly) and submits.
4. Frontend sends `POST /api/v1/auth/login`.
   - **200 OK:** Backend sets `HttpOnly` session cookie; Frontend invalidates `auth` query and redirects to `/admin` (or original `from` route).
   - **401 Invalid Code:** Displays generic error *"Mã truy cập không đúng. Vui lòng thử lại."* (never leaks hash or hint).
   - **429 Too Many Requests:** Disables submit briefly and displays rate-limit cooldown message.
5. Clicking **Đăng xuất** calls `POST /api/v1/auth/logout` → revokes session in `auth_sessions` → clears cookie → redirects to `/admin/login`.

---

## Flow 2 — Update Profile & Canonical `users.career_direction`
1. Owner navigates to `/admin/profile`. Frontend fetches `GET /api/v1/admin/profile` (joined `users.career_direction` + `user_profiles` + `social_links`).
2. Owner updates `display_name`, `headline`, `about_content`, and clicks/selects Avatar & Hero images via `MediaPickerModal`.
3. In the **Định hướng nghề nghiệp** card:
   - Owner types a custom free-text direction (e.g., *"Đạo diễn hình ảnh TVC & Phim ngắn"*) or clicks a suggestion chip to prefill and customize.
   - Owner toggles **Hiển thị công khai (`show_career_direction`)** ON or OFF.
4. Owner clicks **Lưu thay đổi** → `PATCH /api/v1/admin/profile` (Backend executes a single Prisma transaction updating `users.career_direction` and `user_profiles.*`).
5. On `200 OK`, shows success toast. If `show_career_direction = false`, Public API (`GET /api/v1/public/portfolio`) omits `career_direction`; if `true` and `is_public = true`, it appears in Hero/About.

---

## Flow 3 — Create Project with Multi-Tag, Cover, External Video & Gallery
1. Owner clicks **+ Thêm dự án mới** (`/admin/projects/new`).
2. **Tab 1 (Thông tin chung):** Enters `title` (auto-generates unique `slug` preview), `short_description`, `description`, `role`, `participation_type`, `tools`, dates, `external_url`, leaves `publication_status = draft`.
3. **Tab 2 (Tags):** Selects 2+ existing tags in `ProjectTagSelector` and optionally creates a new tag inline (`POST /api/v1/admin/project-tags`).
4. **Tab 3 (Media & Gallery):**
   - Picks Cover Image via `MediaPickerModal` (or uploads new image directly).
   - Pastes a YouTube/Vimeo/Google Drive URL → clicks **Kiểm tra & Lưu video** → `POST /api/v1/admin/media/external` validates and normalizes URL server-side, returning safe `provider` + `embed_url` (or error if unsupported/malformed).
   - Adds 3 images to Gallery, enters captions, reorders via Up/Down controls.
5. Clicks **Lưu bản nháp** → `POST /api/v1/admin/projects` (Backend creates `projects` + `project_tag_relations` + `project_media` inside a Prisma transaction).
6. Clicks **Xem trước** to inspect the draft project in Desktop/Mobile Preview.
7. When satisfied, switches status to **Công khai (`published`)** → `PATCH /api/v1/admin/projects/:id` sets `publication_status = 'published'` and `published_at = NOW()`. Project immediately appears on Public Portfolio `/`.

---

## Flow 4 — Upload, Reuse & Guarded Delete in Media Library
1. Owner opens `/admin/media` and drops a `.webp` / `.jpg` / `.png` file into `MediaUploadDropzone`.
2. Client pre-checks MIME & size (`<= 10MB`), then uploads via `multipart/form-data` to `POST /api/v1/admin/media/upload`.
3. Backend validates real magic bytes + size + MIME, stores via `MediaStorageProvider`, writes `media_assets` row (auto-deletes uploaded file if DB write fails), and returns asset metadata.
4. Owner clicks an asset → edits `alt_text` → clicks **Đặt làm Ảnh Hero** (or reuses it across multiple projects).
5. If Owner clicks **Xóa ảnh**:
   - Backend checks references across `user_profiles`, `projects`, `project_media`, `skills`, `experiences`, `workflow_steps`.
   - If referenced: returns `409 MEDIA_IN_USE` with referencing titles → UI shows warning dialog listing where the asset is used and blocks unsafe deletion until unlinked.
   - If unreferenced: `ConfirmDialog` confirms → `DELETE /api/v1/admin/media/:id` removes DB record and physical file.

---

## Flow 5 — Customize Template, Theme, Colors & Sections with Preview
1. Owner opens `/admin/appearance`.
2. Switches `template_key` (e.g., `editorial-mint` → `cinematic-dark`) or `theme_key` (`warm-neutral`) or edits custom colors in `color_config`.
3. Live `LivePortfolioPreviewFrame` updates immediately (client-side preview) without affecting Public visitors yet.
4. If custom body/background contrast drops below `4.5:1`, `ContrastWarningBanner` alerts the Owner with the exact ratio.
5. Owner clicks **Lưu cấu hình giao diện** → `PATCH /api/v1/admin/settings`. Public Portfolio reflects the saved theme/template without modifying any content record.
6. In `/admin/sections`, Owner toggles `workflow` OFF or moves `projects` above `skills` → `PATCH /api/v1/admin/sections/reorder` → Public Portfolio updates order immediately while preserving all data inside disabled sections.
