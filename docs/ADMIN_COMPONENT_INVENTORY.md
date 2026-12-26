# Admin Component Inventory — Creative Student Portfolio

**Version:** 1.0 (Phase D Preparation)  
**Location:** `frontend/src/layouts/admin-layout/`, `frontend/src/components/ui/`, `frontend/src/components/forms/`, `frontend/src/features/*/components/`  

---

## 1. Admin Layout Shell (`src/layouts/admin-layout/*`)

| Component | Responsibility | Props / Behavior |
|---|---|---|
| `AdminLayout` | Isolated neutral Operate-mode wrapper (`data-surface="admin"`), never inherits Public Portfolio CSS theme variables | Renders `AdminSidebar`, `AdminHeader`, `<Outlet />`, and global `ToastViewport` |
| `AdminSidebar` | Persistent navigation for all 12 Owner sections (grouped: *Tổng quan*, *Nội dung*, *Tài nguyên & Giao diện*, *Hệ thống*) | Responsive drawer `< 1024px`, active route highlight with `aria-current="page"` |
| `AdminHeader` | Current page breadcrumb/title, Portfolio Live/Draft status pill, **"Xem trước"** button, and **Đăng xuất** action | Height `60px`, sticky top |
| `RequireAuth` | Route guard checking `GET /api/v1/auth/me` via TanStack Query | Shows loading skeleton while verifying; redirects unauthenticated visitors to `/admin/login` |

---

## 2. Shared Form & Feedback Primitives (`src/components/ui/*` & `src/components/forms/*`)

| Component | Purpose | Key Features |
|---|---|---|
| `FormField` | Standardized label + control + hint + inline error wrapper | `htmlFor`, `aria-describedby`, `aria-invalid`, required indicator |
| `TextInput` / `TextArea` | Controlled React Hook Form inputs | Character counter for bounded fields (`500`, `255`), clear error border |
| `SelectField` | Accessible dropdown | Supports grouped options (e.g., Skill Groups, Participation Type) |
| `SwitchField` | Accessible `role="switch"` toggle with title & helper text | Used for `is_public`, `show_career_direction`, `is_enabled`, `is_featured`, `is_visible` |
| `TagChipInput` | Free-text chip list editor | Used for `projects.tools` (`Premiere Pro`, `DaVinci Resolve`...) |
| `ColorPickerField` | Hex input + native color swatch + contrast badge | Validates `#RRGGBB` format |
| `ContrastWarningBanner` | Live WCAG 2.1 contrast calculator for `color_config` | Flags `< 4.5:1` body contrast or `< 3.0:1` UI contrast with exact ratios |
| `ConfirmDialog` | Destructive confirmation modal | Focus trap, `Escape` cancel, optional warning list (e.g., referencing projects) |
| `SortableList` | Accessible reorderable list | Keyboard `Move Up` / `Move Down` buttons + optional pointer drag handle |
| `StatusBadge` | Semantic status pill (`Bản nháp`, `Đã công khai`, `Đang ẩn`, `Nổi bật`) | Text + subtle icon/dot (never color-only) |
| `SaveBar` | Sticky bottom/top action bar when form `isDirty` | `Hủy thay đổi` + `Lưu` (with spinner & disabled state while mutating) |
| `EmptyState` / `ErrorState` / `TableSkeleton` | Standardized async states | Retry button on API error, primary CTA on empty list |

---

## 3. Feature-Specific Admin Components (`src/features/*/components/*`)

| Feature | Components |
|---|---|
| `auth` | `LoginForm` (access code input, show/hide toggle, rate-limit countdown/error banner) |
| `dashboard` | `OverviewStatCards`, `PortfolioStatusBanner`, `QuickActionGrid` |
| `profile` | `ProfileIdentityForm`, `CareerDirectionField` (free text + non-binding suggestion chips + `show_career_direction` switch), `SocialLinksTable`, `SocialLinkDialog` |
| `skills` | `SkillGroupAccordion`, `SkillGroupDialog`, `SkillFormDialog` |
| `projects` | `ProjectFilterBar`, `ProjectListTable`, `ProjectEditorTabs`, `ProjectBasicTab`, `ProjectTagsTab`, `ProjectMediaTab`, `ProjectGalleryManager`, `ExternalVideoInput` |
| `project-tags` | `ProjectTagSelector` (multi-select + inline create), `TagManagerDrawer` (CRUD all tags) |
| `media` | `MediaUploadDropzone`, `MediaGrid`, `MediaAssetCard`, `MediaDetailDrawer`, `MediaPickerModal` (reusable across Profile, Projects, Skills) |
| `experiences` | `ExperienceList`, `ExperienceFormDialog` |
| `educations` | `EducationList`, `EducationFormDialog` |
| `workflow` | `WorkflowStepList`, `WorkflowStepDialog` |
| `sections` | `SectionConfigRow`, `SectionOverrideDrawer` |
| `settings` | `TemplateCardGrid`, `ThemePresetSwatches`, `ColorTokenCustomizer`, `ComponentVariantForm`, `LivePortfolioPreviewFrame` (Desktop/Mobile toggle) |
