# Component Inventory — Creative Student Portfolio

**Version:** 1.0 (Phase B Design Foundation)  
**Architecture:** Feature-based React + TypeScript (`frontend/src/components/ui`, `components/media`, `components/motion`, `layouts`, `features/*`) per `SOFTWARE_ARCHITECTURE_v1.0.md` §4.  

> Every component consumes structured props (never hardcoded owner content), supports Vietnamese diacritics and long copy, handles missing optional fields gracefully, and provides accessible keyboard focus and ARIA semantics.

---

## 1. Shared UI Primitives (`src/components/ui/*`)

| Component | Variants / Props | Key Accessibility & State Rules |
|---|---|---|
| `Button` | `variant`: `primary` \| `secondary` \| `ghost` \| `danger` · `size`: `sm` \| `md` \| `lg` · `isLoading`, `leftIcon`, `rightIcon` | Native `<button>` or `<a>`, `min-h-[44px]` touch target on mobile, visible `:focus-visible` ring, `disabled` + `aria-busy` |
| `Input` | `label`, `hint`, `error`, `required`, `id` | Paired `<label htmlFor>`, `aria-invalid`, `aria-describedby` pointing to error/hint |
| `Textarea` | `label`, `hint`, `error`, `maxLength`, `showCount` | Character counter (`aria-live="polite"` near limit) for `short_bio` (500) / `short_description` (500) |
| `Select` | `label`, `options`, `error`, `placeholder` | Accessible native or Radix-based select with full keyboard navigation |
| `Checkbox` | `label`, `checked`, `onChange`, `description` | `44x44px` hit area, visible focus ring |
| `Switch` | `label`, `checked`, `onChange`, `description` | `role="switch"`, `aria-checked`, used for `is_public`, `show_career_direction`, `is_enabled`, `is_featured` |
| `Badge` | `variant`: `neutral` \| `accent` \| `draft` \| `published` \| `outline` | Never relies on color alone (always carries clear text label like `Bản nháp` / `Đã công khai`) |
| `Dialog` | `open`, `onClose`, `title`, `description`, `size` (`sm` \| `md` \| `lg`) | Focus trap, `Escape` closes, restores trigger focus on close, backdrop scrim verified for contrast |
| `ConfirmDialog` | Extends `Dialog` with `confirmLabel`, `danger`, `warningNote` | Mandatory for all destructive deletes (SRS FR-11, FR-15, FR-19) including media-in-use warnings |
| `Dropdown` | `trigger`, `items`, `align` | Keyboard arrow navigation, `Escape` closes |
| `Tabs` | `tabs`, `activeTab`, `onChange` | `role="tablist"`, `role="tab"`, `aria-selected`, arrow-key traversal (used in Project Editor & Appearance Editor) |
| `Tooltip` | `content`, `children` | Accessible on both hover and keyboard focus (`aria-describedby`) |
| `Skeleton` | `variant`: `text` \| `media` \| `card` \| `avatar` | Explicit aspect ratio to prevent CLS; static pulse disabled under `prefers-reduced-motion` |
| `EmptyState` | `icon`, `title`, `description`, `action` | Used in Admin lists and Authenticated Preview (never shown as awkward empty sections on Public Portfolio) |
| `Toast` | `variant`: `success` \| `error` \| `warning` \| `info` | `role="status"` / `role="alert"`, never reports false success before API confirmation (SRS NFR-08) |

---

## 2. Shared Media Components (`src/components/media/*`)

| Component | Responsibility | States & Safeguards |
|---|---|---|
| `MediaImage` | Renders uploaded/resolved image with explicit `aspectRatio`, `objectPosition` (focal point), `alt`, and `priority` (`eager` for Hero, `lazy` below fold) | Loading skeleton, `onError` graceful fallback frame with Phosphor `Image` icon, never stretches aspect ratio |
| `VideoEmbedCard` | Displays video poster/thumbnail + centered Phosphor `Play` button (`min 56x56px`). Mounts `<iframe>` **only on click** for server-verified `youtube` or `vimeo` `embed_url`. | Never autoplays with sound; renders safe external link card (`ArrowSquareOut`) for `google_drive` or non-embeddable URLs; never accepts raw iframe HTML |
| `MediaLightbox` | Fullscreen keyboard/touch gallery viewer for `project_media` | `ArrowLeft` / `ArrowRight` / `Escape`, focus trap, slide counter (`1 / 5`), caption display, `alt_text` |

---

## 3. Public Portfolio Components (`src/layouts/public-layout/*` & `src/features/*`)

| Component | Supported Variants (Mapped to `component_config`) | Data Source | Empty / Optional Handling |
|---|---|---|---|
| `PublicLayout` | Applies active `data-template` & `data-theme` + `color_config` CSS variables | `user_settings` | Falls back safely to `editorial-mint` |
| `PublicHeader` | Top subdued state ↔ Scrolled compact sticky state + Mobile Drawer | `portfolio_sections` (enabled & non-empty only), `user_profiles.display_name` | Omits disabled/empty sections; hides Contact CTA if `contact` section disabled |
| `PublicFooter` | Single-row editorial footer + back-to-top + discreet `/admin/login` link | `user_profiles.display_name`, `social_links` | Always renders cleanly |
| `SectionHeading` | `left-aligned` \| `split-intro` | `portfolio_sections.title_override` / default title, `description_override` | Omits description if blank |
| `HeroSection` | `split` *(default)* \| `centered` \| `editorial` | `user_profiles`, `users.career_direction` (opt-in only), `media_assets` (`hero_media` / `avatar_media`) | Hides `career_direction` unless `show_career_direction === true`; uses clean framed fallback if portrait missing |
| `AboutSection` | `text-portrait` \| `editorial-block` \| `split-facts` | `user_profiles` (`about_content`, `university`, `major`, `academic_year`, `location`), `users.career_direction` (opt-in) | Hidden on public page if no bio/facts/career direction |
| `SkillsSection` | `categorized` *(default)* \| `icon-grid` \| `list` | `skill_groups`, `skills` (`published` & `is_visible`) | Hidden if 0 published visible skills; ungrouped skills render cleanly |
| `ProjectsSection` | `featured-plus-grid` *(default)* \| `three-column` \| `two-column` \| `horizontal` | `projects` (`published`), `project_tags`, `media_assets` | Interactive tag filter shown only when tags exist; section hidden if 0 published projects |
| `ProjectCard` | `featured` \| `standard` \| `compact` | Single `Project` + `tags` + `cover_media` / trailer | Fallback media frame if no cover; omits optional role/external link if null; long Vietnamese titles wrap cleanly |
| `ProjectDetailPage` | Dedicated `/projects/:slug` editorial case study | `GET /api/v1/public/projects/:slug` | 404 state if slug missing or `draft`; renders only populated fields (overview, role, participation, dates, tools, video, gallery, external CTA) |
| `ExperienceSection` | `timeline` *(default)* \| `cards` | `experiences` (`published`) | Hidden if 0 published entries; `is_current` renders `Hiện tại` |
| `EducationSection` | Editorial timeline list | `educations` (`published`) | Hidden if 0 published entries |
| `WorkflowSection` | Horizontal numbered steps (3–5 cols desktop, stacked mobile) | `workflow_steps` (`is_visible`) | Hidden if 0 visible steps; never injects hardcoded steps |
| `ContactSection` | `split` *(default)* \| `centered` | `social_links` (`is_visible`), section heading/intro | Email formatted as `mailto:`; phone as `tel:`; hidden if no visible links & no contact copy |

---

## 4. Motion Primitives & Hooks (`src/components/motion/*`, `src/hooks/*`)

- `useReducedMotion()`: subscribes to `(prefers-reduced-motion: reduce)` media query.
- `useScrolledHeader(sentinelRef)`: `IntersectionObserver`-driven state machine with hysteresis returning `{ isScrolled: boolean }`.
- `useActiveSection(sectionIds)`: `IntersectionObserver`-driven scroll spy returning `activeSectionId`.
- `ScrollReveal`: reusable wrapper revealing headings, media, or short-staggered card groups once on viewport entry (`once: true`), instantly visible when reduced motion is enabled.

---

## 5. Admin Dashboard Components (`src/layouts/admin-layout/*` & `src/features/*`)

All Admin views run in calm **Operate Mode** inside `AdminLayout` (`AdminSidebar` + `AdminHeader` + responsive mobile drawer):

- **Auth:** `LoginForm` (access code input with show/hide toggle, rate-limit error display, paste/password-manager friendly), `RequireAuth` route guard.
- **Dashboard Overview (`/admin`):** `StatsSummaryRow` (real counts: Projects, Skills, Draft vs. Published, Public status), `QuickActionsGrid`.
- **Profile (`/admin/profile`):** `ProfileForm` (Display name, Full name, Headline, **Career Direction** free-text input with non-binding suggestions datalist + **`show_career_direction` public visibility switch**, Short bio, About content, University/Major/Year, Location, Availability, Avatar & Hero pickers, Portfolio `is_public` switch) + `SocialLinksManager`.
- **Skills (`/admin/skills`):** `SkillGroupList` + `SkillFormDialog` + reorder buttons (keyboard-accessible up/down + optional drag).
- **Projects (`/admin/projects`, `/new`, `/:id/edit`):** `ProjectTable` (Draft/Published & Featured filters) + tabbed `ProjectForm` (Tab 1: Basic Info, Role, Participation Type, Tools, Dates, External URL, Status; Tab 2: Tags via `ProjectTagSelector`; Tab 3: Cover, External Video URL with server validation preview, and `ProjectGalleryManager` with reorder/caption).
- **Experience / Education / Workflow (`/admin/experience`, `/admin/education`, `/admin/workflow`):** Consistent CRUD lists + `FormDialog` + reorder & status toggles.
- **Media Library (`/admin/media`):** `MediaUploadDropzone` (drag-drop + file picker, client-side MIME/size pre-check, upload progress, server validation errors), `MediaGrid`, `MediaDetailDrawer` (edit `alt_text`, view references, guarded delete with in-use warning).
- **Sections (`/admin/sections`):** `SectionConfigList` (enable/disable switch, keyboard-accessible reorder, edit `title_override` / `description_override`).
- **Appearance (`/admin/appearance`):** `TemplateSelector` (3 visual cards), `ThemePresetSelector` (4 swatches), `ColorTokenEditor` (7 `color_config` inputs + live WCAG contrast warning badge + Reset button), `ComponentVariantSelector`, and `PreviewPanel` (Desktop / Mobile viewport toggle calling authenticated Preview API).
- **Settings (`/admin/settings`):** Portfolio publication status, account metadata, session sign-out.
