# Admin Dashboard Mockup & Screen Layout Plan

**Version:** 1.0 (Phase D Preparation)  
**Purpose:** Wireframe blueprint and implementation checklist before coding Phase D screens.

---

## 1. Global Admin Shell Wireframe (Desktop `>= 1024px`)

```text
+-----------------------+---------------------------------------------------------------+
|  [MK] Portfolio CMS   |  Page Title / Breadcrumb    [● Công khai] [Xem trước] [Thoát] |
+-----------------------+---------------------------------------------------------------+
|  TỔNG QUAN            |                                                               |
|  • Dashboard          |  [ Main Workspace Container — max-w: 1120px ]                 |
|                       |                                                               |
|  NỘI DUNG             |  Clean white cards (#FFFFFF) on calm #F8F9FA canvas           |
|  • Hồ sơ & Định hướng |  1px #E2E8F0 borders, 10px radius, generous 24px padding      |
|  • Kỹ năng            |                                                               |
|  • Dự án & Tags       |  Sticky SaveBar appears at bottom only when form is dirty     |
|  • Kinh nghiệm        |                                                               |
|  • Học vấn            |                                                               |
|  • Quy trình          |                                                               |
|                       |                                                               |
|  TÀI NGUYÊN & HIỂN THỊ|                                                               |
|  • Media Library      |                                                               |
|  • Quản lý Section    |                                                               |
|  • Giao diện & Theme  |                                                               |
|                       |                                                               |
|  HỆ THỐNG             |                                                               |
|  • Cài đặt            |                                                               |
+-----------------------+---------------------------------------------------------------+
```

---

## 2. Key Screen Blueprints

### Screen A — Login (`/admin/login`)
- Centered single card (`max-w-[400px]`) on neutral `#F8F9FA` background.
- Monogram mark, title *"Đăng nhập Quản trị Portfolio"*, single password/access-code input with visibility toggle, primary CTA *"Đăng nhập"*, inline error/rate-limit banner, subtle *"← Quay lại Public Portfolio"* link.

### Screen B — Profile & Career Direction (`/admin/profile`)
- **2-column form layout (Desktop):**
  - Left (8 cols): Identity fields (`display_name`, `full_name`, `headline`), highlighted **Career Direction** card (`users.career_direction` input + clickable non-binding suggestions + `show_career_direction` switch), Biography (`short_bio`, `about_content`), Study details (`university`, `major`, `academic_year`, `location`, `availability_label`), Social Links table.
  - Right (4 cols): Sticky Media card (Avatar 1:1 preview + Change button, Hero 4:5 preview + Change button) and Public Visibility card (`user_profiles.is_public` switch + direct link to `/admin/experience` & `/admin/education`).

### Screen C — Project Editor (`/admin/projects/:id/edit`)
- Top bar: Back to Projects, Project Title, Status pill (`Bản nháp` / `Đã công khai`), Preview button, Save button.
- 3 horizontal Tabs: **1. Thông tin & Vai trò** | **2. Tags & Phân loại** | **3. Ảnh bìa, Video & Gallery**.
- Gallery Manager displays a 3-column sortable thumbnail grid with inline caption inputs and Up/Down/Remove controls.

### Screen D — Media Library (`/admin/media`)
- Top full-width `MediaUploadDropzone` + "+ Thêm Video URL ngoài" button.
- Filter row (`Tất cả`, `Hình ảnh`, `Video ngoài`) + search by filename/alt text.
- 4-column responsive asset grid (2 cols mobile, 3 cols tablet, 4 cols desktop). Clicking any tile opens a `400px` right-hand `MediaDetailDrawer`.

### Screen E — Appearance Editor (`/admin/appearance`)
- **Split 45% Controls / 55% Live Preview (Desktop):**
  - Left: Tabs for `Template` (3 visual cards), `Theme & Màu sắc` (4 presets + 7 color inputs + live `ContrastWarningBanner`), and `Biến thể Section` (variant selectors + Reset).
  - Right: Scaled live preview iframe/container with Desktop (`1280px`) / Mobile (`390px`) toggle buttons.

---

## 3. Phase D Implementation Order (Once Approved)
1. `AdminLayout`, `AdminSidebar`, `AdminHeader`, `RequireAuth`, `LoginPage`, and shared Admin form/dialog primitives.
2. `DashboardPage` + `ProfilePage` (with `users.career_direction`, `show_career_direction`, and `SocialLinks`).
3. `SkillsPage` + `ExperiencePage` + `EducationPage` + `WorkflowPage`.
4. `MediaLibraryPage` + reusable `MediaPickerModal`.
5. `ProjectsPage` + `ProjectEditorPage` (multi-tag, cover, external video, gallery).
6. `SectionsPage` + `AppearancePage` (with contrast checker & Desktop/Mobile Preview) + `SettingsPage`.
