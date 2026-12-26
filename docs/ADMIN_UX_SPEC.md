# Admin Dashboard UX Specification — Creative Student Portfolio

**Version:** 1.0 (Phase D Preparation)  
**Target User:** Single student Owner (non-technical Multimedia Communications student)  
**Surface Mode:** *Operate* (calm, high-clarity, scannable content workspace — strictly isolated from Public Portfolio themes)  
**Sources:** `Portfolio_SRS_v1.0.md` (v1.0.1), `Portfolio_DATABASE_DESIGN_v1.0.md` (v1.1), `SOFTWARE_ARCHITECTURE_v1.0.md`, `PORTFOLIO_UI_UX_DESIGN_SPEC.md`  

---

## 1. Design Philosophy for Single-Owner CMS

The Owner Dashboard is a **personal creative studio desk**, not an enterprise multi-tenant ERP:
1. **Zero-code confidence:** Plain Vietnamese labels, helper hints, and live visual previews so the student never worries about breaking layout or losing data.
2. **Theme Isolation (Hard Rule):** The Admin Dashboard always renders in a dedicated neutral light Operate palette (`#F8F9FA` canvas, `#FFFFFF` panels, `#18201E` ink, `#1E7A69` primary action). Changing the Public Portfolio to `Cinematic Dark` or custom colors **never** alters Admin chrome, inputs, or contrast.
3. **Truthful Publication Model:** Every editable resource clearly distinguishes **Bản nháp (`draft`)** vs **Đã công khai (`published`)**, and never shows a success toast until the Backend confirms persistence (`NFR-08`).
4. **Safe Destructive Actions:** Every delete action opens a `ConfirmDialog`; deleting a `MediaAsset` referenced by a published Profile/Project displays the exact referencing records and requires unlinking or explicit confirmation (`BR-07`).

---

## 2. Information Architecture & Route Map (14 Routes)

| Route | Module | Primary Purpose |
|---|---|---|
| `/admin/login` | Authentication | Minimal access-code login screen (rate-limit feedback, no public sign-up) |
| `/admin` | 1. Dashboard Overview | Real-time counts (Projects, Skills, Draft vs Published), Portfolio live status, quick actions |
| `/admin/profile` | 2 & 3. Profile & Career Direction | Display/Full name, Headline, **Career Direction (`users.career_direction`)** + `show_career_direction`, Bio, Avatar/Hero, University/Major/Year, Contact & Social Links |
| `/admin/skills` | 4. Skills Management | Skill Groups + Skills CRUD, optional `proficiency_label`, visibility, ordering |
| `/admin/projects` | 5 & 6. Projects & Tags | Filterable Project list (Draft/Published/Featured/Tag) + Tags manager drawer/tab |
| `/admin/projects/new` | 5. Create Project | Tabbed Project Editor (Basic → Tags → Media & Video → Publish) |
| `/admin/projects/:id/edit` | 5. Edit Project | Edit existing project with live Gallery manager & Preview button |
| `/admin/experience` | Experience | CRUD work/club/production experience, `is_current`, achievements, ordering |
| `/admin/education` | Education | CRUD university/courses, achievements, ordering |
| `/admin/workflow` | Workflow | CRUD creative process steps, visibility, ordering |
| `/admin/media` | 7. Media Library | Drag-and-drop image upload, media filter, alt-text edit, external video URLs, usage inspection & guarded delete |
| `/admin/sections` | 9. Portfolio Sections | Enable/disable 8 core sections, reorder, edit `title_override` & `description_override` |
| `/admin/appearance` | 8. Theme & Template | 3 Templates, 4 Theme Presets, 7 Custom Colors + WCAG contrast checker, Component Variants, Reset defaults |
| `/admin/settings` | 10. Account Settings | Master `is_public` switch, account email display, session status & Sign Out |

> **Preview & Publish (Module 11):** Accessible from the persistent top `AdminHeader` ("Xem trước Portfolio") and directly inside Profile, Projects, Sections, and Appearance editors via a Desktop (`1280px`) / Mobile (`390px`) split preview modal/page backed by `GET /api/v1/admin/preview`.

---

## 3. Module UX Specifications

### 3.1 Dashboard Overview (`/admin`)
- **Top Status Banner:** Shows whether Public Portfolio (`user_profiles.is_public`) is **Đang công khai** or **Đang ẩn (Chế độ nháp)** with 1-click Preview & View Live links.
- **4 Metric Cards (Real DB counts only):** Tổng dự án (`Published / Draft`), Tổng kỹ năng (`Published`), Tài nguyên Media (`Ảnh / Video`), Số Section đang bật (`X / 8`).
- **Quick Shortcuts:** `+ Thêm dự án mới`, `Cập nhật Profile & Định hướng`, `Tải ảnh lên Media Library`, `Tùy chỉnh Giao diện`.

### 3.2 Profile & Career Direction (`/admin/profile`)
- **Section A — Identity & Media:** Avatar picker & Hero/Cover image picker (opens `MediaPickerModal` or inline upload), `display_name` (required), `full_name`, `headline` (short positioning statement).
- **Section B — Career Direction (`users.career_direction`):**
  - Dedicated card clearly labeled **Định hướng nghề nghiệp** with helper text: *"Tách biệt với Headline và Kỹ năng — nhập tự do định hướng bạn muốn theo đuổi."*
  - Free-text `<Input>` (`max 255 chars`) with non-binding clickable suggestion chips (*Video Editor*, *Film Director*, *Cinematographer*, *Motion Graphics Designer*, *Multimedia Designer*, *Content Creator*) that populate the input without restricting custom text.
  - Explicit `Switch` bound to `user_profiles.show_career_direction`: *"Hiển thị định hướng nghề nghiệp trên Public Portfolio"* (default `OFF`, never exposes private input unless enabled).
- **Section C — Biography & Study Info:** `short_bio` (500-char counter), `about_content`, `university`, `major`, `academic_year`, `location`, `availability_label`.
- **Section D — Contact & Social Links:** Inline CRUD table for Email, Phone, Behance, LinkedIn, Instagram, Facebook, GitHub, Website with per-link `is_visible` switch and keyboard-accessible reorder.
- **Cross-links:** Quick navigation pills at top to **Kinh nghiệm (`/admin/experience`)** and **Học vấn (`/admin/education`)** so all personal background data feels unified while keeping forms focused.

### 3.3 Projects & Tags Management (`/admin/projects*`)
- **List View:** Search by title, filter by `All | Published | Draft | Featured` and Tag. Shows thumbnail, title, tags, role, status badge, Featured toggle, quick Edit/Delete actions.
- **Tabbed Project Editor (`/new`, `/:id/edit`):**
  - **Tab 1 — Thông tin chung:** `title` (required), auto-generated editable `slug`, `short_description`, `description`, `participation_type` (`personal | team | commercial | academic | other`), `role`, `tools` (tag-chip input), `start_date`, `end_date`, `external_url`, `is_featured`, `publication_status` (`draft | published`).
  - **Tab 2 — Thể loại / Tags:** Multi-select `ProjectTagSelector` (many-to-many via `project_tag_relations`) with inline "+ Tạo tag mới" without leaving the editor.
  - **Tab 3 — Media & Gallery:** Cover image picker, External Video URL input (validates YouTube/Vimeo/Google Drive server-side and shows normalized embed/fallback preview), and Gallery Manager (add multiple images from Media Library, edit captions, reorder with Up/Down buttons + drag-and-drop).
- **Sticky Save Bar:** `Lưu bản nháp`, `Công khai dự án`, `Xem trước`, and unsaved-changes guard.

### 3.4 Media Library (`/admin/media`)
- Drag-and-drop upload zone (JPEG, PNG, WebP; max `10MB` configurable) with live upload progress and clear server error messages.
- Filter tabs: `Tất cả | Hình ảnh | Video ngoài`.
- Clicking an asset opens `MediaDetailDrawer`: full preview, dimensions/size/MIME metadata, editable `alt_text`, **"Đặt làm Avatar" / "Đặt làm Ảnh Hero"** shortcuts, list of referencing records, and guarded Delete button.

### 3.5 Theme & Template Customization (`/admin/appearance`)
- **Left Control Column (Tabbed):**
  1. **Template (Bố cục):** Visual thumbnail cards for `Editorial Mint`, `Cinematic Dark`, `Creative Grid`. Note clarifying *"Đổi Template không làm mất dữ liệu."*
  2. **Theme & Màu sắc:** 4 Theme Preset swatches + 7 color pickers (`background`, `surface`, `primary`, `heading`, `body`, `muted`, `border`). Live WCAG 2.1 contrast checker flags any pair below `4.5:1` (body) or `3.0:1` (heading/UI) with exact ratio.
  3. **Biến thể Section:** Dropdowns for supported variants (`Hero`, `Projects`, `Skills`, `Experience`, `Contact`) + *"Khôi phục mặc định"* button.
- **Right Live Preview Pane:** Interactive Desktop (`1280px`) / Mobile (`390px`) scaled preview reflecting unsaved edits before clicking **Lưu thay đổi**.

### 3.6 Portfolio Sections (`/admin/sections`)
- Ordered list of the 8 core sections (`hero`, `about`, `skills`, `projects`, `experience`, `education`, `workflow`, `contact`).
- Each row: Enable/Disable `Switch` (`hero` locked enabled or warned), Up/Down reorder buttons (keyboard-accessible + drag handle), expandable `title_override` and `description_override` fields, and content count badge (e.g., `"4 dự án công khai"` — warns if enabled with 0 published items).

---

## 4. Responsive & Accessibility Standards for Admin
- **Desktop (`>=1024px`):** Fixed `248px` left `AdminSidebar` + `60px` top `AdminHeader` + scrollable main workspace (`max-w-[1120px]`).
- **Tablet & Mobile (`<1024px`):** Collapsible sidebar drawer, single-column stacked forms, `>=44px` touch targets, sticky bottom Save bar.
- **Form A11y:** Every input paired with `<label>`, Zod inline validation errors linked via `aria-describedby`, multi-error summary focused on submit, keyboard-accessible alternatives for every drag-and-drop reorder list.
