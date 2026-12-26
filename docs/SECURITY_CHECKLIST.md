# Security Checklist — Creative Student Portfolio

**Version:** 1.0 (Phase E & Phase F Gate)  
**Sources:** `Portfolio_SRS_v1.0.md` NFR-02, `SOFTWARE_ARCHITECTURE_v1.0.md` §5–§6  

---

## 1. Authentication & Session Security
- [ ] **Access Code Hashing:** Owner access code hashed with `argon2id` (or Node `crypto.scrypt` with random per-user salt); never stored or logged in plain text; never SHA-256 alone.
- [ ] **Session Token Hashing:** Raw random 32-byte session token sent only in `Set-Cookie`; only its SHA-256 hash is stored in `auth_sessions.token_hash`.
- [ ] **Cookie Flags:** `HttpOnly: true`, `SameSite: 'lax'`, `Secure: NODE_ENV === 'production'`, explicit `maxAge` matching `SESSION_TTL_HOURS`.
- [ ] **Session Expiration & Revocation:** `authenticateMiddleware` rejects expired (`expires_at <= NOW()`) or revoked (`revoked_at IS NOT NULL`) sessions; `POST /api/v1/auth/logout` sets `revoked_at = NOW()`.
- [ ] **Brute-Force Protection:** `express-rate-limit` on `POST /api/v1/auth/login` (e.g., max 5 attempts per 15 minutes per IP) returning `429` without leaking credential hints.

## 2. Authorization & Data Isolation
- [ ] **Backend-Enforced Protection:** Every `/api/v1/admin/*` route protected by `authenticateMiddleware` independent of Frontend route guards.
- [ ] **Strict Record Ownership:** Every Admin query/update/delete scopes by `user_id = req.user.id` from the verified session. Client-supplied `user_id` is never accepted.
- [ ] **Cross-Entity Media Ownership:** Before attaching `avatar_media_id`, `hero_media_id`, `cover_media_id`, `icon_media_id`, `logo_media_id`, or `project_media.media_asset_id`, Service verifies `media_asset.user_id === req.user.id`.
- [ ] **Public API Data Minimization:** `/api/v1/public/*` never returns `access_code_hash`, `auth_sessions`, `draft` records, disabled sections, hidden `social_links`, or `users.career_direction` when `show_career_direction = false` or `is_public = false`.

## 3. Input Validation, XSS & Media Hardening
- [ ] **Zod Validation:** All `body`, `params`, and `query` validated before hitting controllers.
- [ ] **No Arbitrary HTML/CSS/Iframe:** `user_settings` only accepts allowlisted `template_key`, `theme_key`, hex color strings (`^#[0-9A-Fa-f]{6}$`), and supported component variant keys; video embeds only allow server-normalized YouTube/Vimeo embed URLs.
- [ ] **Upload Validation:** Server validates file size (`MAX_IMAGE_SIZE_MB`), MIME type, and actual binary magic bytes (`JPEG`/`PNG`/`WebP`); generates UUID filenames; sets `X-Content-Type-Options: nosniff`.
- [ ] **Safe Error Handling:** Production error responses never include stack traces, SQL queries, file system paths, or internal secrets.

## 4. Infrastructure, Secrets & Docker
- [ ] **Secrets Hygiene:** `.env` listed in `.gitignore`; only `.env.example` with placeholder values committed; fail-fast Zod env check at startup.
- [ ] **Frontend Env Isolation:** Zero backend secrets (`CLOUDINARY_API_SECRET`, `SESSION_SECRET`, `DATABASE_URL`) in `VITE_*` variables.
- [ ] **HTTP Security Headers & CORS:** `helmet()` enabled; CORS restricted to explicit `CORS_ORIGINS` allowlist with `credentials: true`.
- [ ] **Docker Hygiene:** Never `COPY .env` into Docker images; PostgreSQL & local uploads persisted in named Docker volumes; Backend connects to `postgres` service hostname (never `localhost`).
