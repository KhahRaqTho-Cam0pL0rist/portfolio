# DATABASE DESIGN
## Creative Student Portfolio

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 1.1 (Amended for `users.career_direction` & external video metadata) |
| Cơ sở dữ liệu đề xuất | PostgreSQL |
| Mô hình | Relational Database |
| Phạm vi | Một Owner trong MVP, hỗ trợ mở rộng nhiều Owner |
| Nguồn yêu cầu | `Portfolio_SRS_v1.0.md` |

---

# 1. Mục tiêu thiết kế

Database phục vụ hệ thống Portfolio cá nhân cho sinh viên Truyền thông đa phương tiện, gồm Public Portfolio và Owner Dashboard.

Các nguyên tắc thiết kế:

1. Mỗi tài khoản sở hữu dữ liệu Portfolio riêng.
2. Dữ liệu nội dung được tách khỏi cấu hình giao diện.
3. Một Project có thể gắn nhiều tag; một tag có thể được sử dụng bởi nhiều Project.
4. Media được quản lý tập trung và được tham chiếu từ Profile, Skill, Project hoặc các nội dung khác.
5. Không lưu binary ảnh/video trực tiếp trong các bảng nghiệp vụ. File được lưu ở local storage hoặc object storage; Database chỉ lưu metadata và storage key/URL.
6. Nội dung có thể được lưu nháp hoặc công khai.
7. Dùng khóa ngoại, unique constraint, check constraint và index để bảo vệ tính toàn vẹn dữ liệu.
8. MVP có một Owner, nhưng các bảng nghiệp vụ vẫn có `user_id` để hỗ trợ mở rộng nhiều Owner về sau.

## 1.1. Phạm vi

Bao gồm:
- Tài khoản và phiên đăng nhập.
- Profile và liên kết mạng xã hội.
- Skills và nhóm kỹ năng.
- Projects và tags.
- Media assets và media của dự án.
- Template, theme, màu sắc và cấu hình Section.
- Experiences, Educations và Workflow Steps.

Không bao gồm trong thiết kế MVP:
- Nhiều vai trò quản trị.
- Bình luận, đánh giá và tương tác xã hội.
- Blog/CMS tổng quát.
- Phân tích lượt truy cập nâng cao.
- Thanh toán.

---

# 2. Tổng quan các thực thể

| Nhóm | Bảng | Mô tả |
|---|---|---|
| Authentication | `users` | Tài khoản Owner |
| Authentication | `auth_sessions` | Phiên đăng nhập |
| Profile | `user_profiles` | Thông tin cá nhân |
| Profile | `social_links` | Liên kết liên hệ/mạng xã hội |
| Skills | `skill_groups` | Nhóm kỹ năng |
| Skills | `skills` | Kỹ năng cụ thể |
| Projects | `projects` | Dự án |
| Projects | `project_tags` | Tag/danh mục có thể gắn vào dự án |
| Projects | `project_tag_relations` | Bảng liên kết Project và Tag |
| Media | `media_assets` | Metadata tài nguyên media |
| Media | `project_media` | Media thuộc một dự án |
| Settings | `user_settings` | Cấu hình giao diện cấp người dùng |
| Settings | `portfolio_sections` | Bật/tắt và sắp xếp Section |
| Content | `experiences` | Kinh nghiệm |
| Content | `educations` | Học vấn |
| Content | `workflow_steps` | Các bước quy trình làm việc |

Tổng cộng: **16 bảng cốt lõi**.

---

# 3. ERD – Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| USER_PROFILES : owns
    USERS ||--o| USER_SETTINGS : configures
    USERS ||--o{ AUTH_SESSIONS : has
    USERS ||--o{ SOCIAL_LINKS : has
    USERS ||--o{ SKILL_GROUPS : defines
    USERS ||--o{ SKILLS : owns
    SKILL_GROUPS o|--o{ SKILLS : groups
    USERS ||--o{ PROJECTS : owns
    USERS ||--o{ PROJECT_TAGS : defines
    PROJECTS ||--o{ PROJECT_TAG_RELATIONS : has
    PROJECT_TAGS ||--o{ PROJECT_TAG_RELATIONS : assigned
    USERS ||--o{ MEDIA_ASSETS : owns
    PROJECTS ||--o{ PROJECT_MEDIA : contains
    MEDIA_ASSETS ||--o{ PROJECT_MEDIA : referenced
    USERS ||--o{ PORTFOLIO_SECTIONS : configures
    USERS ||--o{ EXPERIENCES : has
    USERS ||--o{ EDUCATIONS : has
    USERS ||--o{ WORKFLOW_STEPS : defines
    MEDIA_ASSETS o|--o{ PROJECTS : cover
    MEDIA_ASSETS o|--o{ SKILLS : icon
    MEDIA_ASSETS o|--o| USER_PROFILES : avatar_or_hero
```

> ERD mô tả quan hệ logic. Một số quan hệ media được lưu bằng nullable foreign key. Backend cần kiểm tra media được tham chiếu thuộc cùng Owner với bản ghi sử dụng nó.

---

# 4. Chi tiết thiết kế bảng

Quy ước chung:
- Các bảng dùng `id UUID` làm khóa chính.
- Các bảng nội dung thuộc Owner có `user_id UUID NOT NULL`.
- `created_at`, `updated_at` lưu thời điểm tạo/cập nhật theo UTC.
- `sort_order` dùng để điều khiển thứ tự hiển thị.
- `publication_status` dùng hai giá trị `draft`, `published` ở các nội dung có xuất bản.
- Không dùng tên người dùng hoặc email làm khóa ngoại.

## 4.1. `users` – Tài khoản Owner

Lưu tài khoản dùng để đăng nhập vào Dashboard.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID tài khoản |
| `email` | VARCHAR(255) | UNIQUE, NULL | Email đăng nhập/liên hệ quản trị nếu sử dụng |
| `access_code_hash` | TEXT | NOT NULL | Hash của mã truy cập, không lưu mã gốc |
| `career_direction` | VARCHAR(255) | NULL | Định hướng nghề nghiệp mong muốn theo đuổi (free text, không dùng enum đóng; tách biệt với `headline`, `short_bio`, `about_content` và `skills`) |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT `active` | `active`, `disabled` |
| `last_login_at` | TIMESTAMPTZ | NULL | Lần đăng nhập gần nhất |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

**Ghi chú sửa đổi v1.1 (`users.career_direction`):** Thuộc tính định hướng nghề nghiệp (`career_direction`) được đặt chuẩn hóa (canonical) trực tiếp trên bảng `users` theo yêu cầu dữ liệu tường minh, cho phép nhập văn bản tự do (ví dụ: *Video Editor*, *Film Director*, *Cinematographer*, *Motion Graphics Designer*, *Multimedia Designer*, *Content Creator*, hoặc định hướng tùy chỉnh). Bản ghi `users` hiện có nhận giá trị `NULL`. Việc hiển thị công khai trên Public Portfolio được kiểm soát bởi `user_profiles.is_public` và `user_profiles.show_career_direction` (mặc định `FALSE`).

**Lưu ý bảo mật:** Mã truy cập phải được hash bằng thuật toán phù hợp cho secret/password; không dùng SHA-256 thuần. Không trả `access_code_hash` về Frontend. Giới hạn số lần thử đăng nhập nên được thực hiện ở Backend hoặc lớp rate limiter.

## 4.2. `auth_sessions` – Phiên đăng nhập

Lưu phiên đăng nhập đã được Backend cấp sau khi xác thực thành công.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID phiên |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ phiên |
| `token_hash` | TEXT | UNIQUE, NOT NULL | Hash token phiên |
| `expires_at` | TIMESTAMPTZ | NOT NULL | Thời điểm hết hạn |
| `revoked_at` | TIMESTAMPTZ | NULL | Thời điểm thu hồi |
| `created_at` | TIMESTAMPTZ | NOT NULL | Thời điểm tạo |
| `last_used_at` | TIMESTAMPTZ | NULL | Lần sử dụng gần nhất |

Không lưu raw session token trong Database. Khi đăng xuất, cập nhật `revoked_at` hoặc xóa phiên theo chính sách triển khai.

## 4.3. `user_profiles` – Thông tin cá nhân

Mỗi User có một Profile.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID Profile |
| `user_id` | UUID | FK → `users.id`, UNIQUE, NOT NULL | Chủ Profile |
| `display_name` | VARCHAR(150) | NOT NULL | Tên hiển thị |
| `full_name` | VARCHAR(150) | NULL | Họ tên đầy đủ |
| `headline` | VARCHAR(255) | NULL | Tiêu đề nghề nghiệp |
| `short_bio` | VARCHAR(500) | NULL | Giới thiệu ngắn |
| `about_content` | TEXT | NULL | Giới thiệu chi tiết |
| `university` | VARCHAR(255) | NULL | Trường học |
| `major` | VARCHAR(255) | NULL | Chuyên ngành |
| `academic_year` | VARCHAR(50) | NULL | Năm học |
| `show_career_direction` | BOOLEAN | NOT NULL, DEFAULT FALSE | Bật/tắt hiển thị công khai `users.career_direction` trên Public Portfolio |
| `location` | VARCHAR(255) | NULL | Địa điểm |
| `availability_label` | VARCHAR(100) | NULL | Trạng thái sẵn sàng kết nối |
| `avatar_media_id` | UUID | FK → `media_assets.id`, NULL | Ảnh đại diện |
| `hero_media_id` | UUID | FK → `media_assets.id`, NULL | Ảnh Hero |
| `is_public` | BOOLEAN | NOT NULL, DEFAULT FALSE | Cho phép công khai Portfolio |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

`avatar_media_id` và `hero_media_id` có thể NULL. Khi chưa có ảnh, Frontend hiển thị placeholder phù hợp.

**Ghi chú v1.1:** Cột `career_direction` đã được chuyển sang làm thuộc tính chuẩn hóa tại `users.career_direction` (không lưu trùng lặp ở `user_profiles`). API Profile đọc/cập nhật gộp thông tin từ `user_profiles` cùng `users.career_direction` và chỉ công khai `career_direction` khi `user_profiles.is_public = TRUE`, `user_profiles.show_career_direction = TRUE` và `users.career_direction` có nội dung.

## 4.4. `social_links` – Liên kết liên hệ

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `platform` | VARCHAR(50) | NOT NULL | `email`, `facebook`, `linkedin`, `behance`, `instagram`, `github`, `website`, `other` |
| `label` | VARCHAR(100) | NULL | Tên hiển thị |
| `url` | TEXT | NOT NULL | Địa chỉ liên kết |
| `is_visible` | BOOLEAN | NOT NULL, DEFAULT TRUE | Có công khai không |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Nếu là email, Backend/Frontend cần quy định cách chuyển thành liên kết `mailto:`. Không nên mặc định mọi loại liên kết đều là URL website thông thường.

## 4.5. `skill_groups` – Nhóm kỹ năng

Ví dụ: Video Editing, Filming, Photography, Graphic Design, Motion Graphics, Soft Skills.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID nhóm |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `name` | VARCHAR(120) | NOT NULL | Tên nhóm |
| `description` | VARCHAR(500) | NULL | Mô tả |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `is_visible` | BOOLEAN | NOT NULL, DEFAULT TRUE | Hiển thị |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Unique đề xuất: `(user_id, name)`.

## 4.6. `skills` – Kỹ năng

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID kỹ năng |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `group_id` | UUID | FK → `skill_groups.id`, NULL | Nhóm kỹ năng |
| `name` | VARCHAR(120) | NOT NULL | Tên kỹ năng |
| `description` | VARCHAR(500) | NULL | Mô tả |
| `proficiency_label` | VARCHAR(80) | NULL | Nhãn trình độ tự mô tả |
| `icon_media_id` | UUID | FK → `media_assets.id`, NULL | Icon/hình ảnh |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `is_visible` | BOOLEAN | NOT NULL, DEFAULT TRUE | Hiển thị |
| `publication_status` | VARCHAR(20) | NOT NULL, DEFAULT `published` | `draft`, `published` |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Không bắt buộc lưu điểm số kỹ năng từ 1–100. Nếu Owner muốn tự mô tả trình độ, `proficiency_label` linh hoạt hơn và tránh tạo cảm giác đo lường năng lực thiếu căn cứ.

## 4.7. `projects` – Dự án

Đây là bảng trung tâm của khu vực Portfolio dự án.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID dự án |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ dự án |
| `title` | VARCHAR(200) | NOT NULL | Tên dự án |
| `slug` | VARCHAR(220) | NOT NULL | Định danh URL |
| `short_description` | VARCHAR(500) | NULL | Mô tả ngắn |
| `description` | TEXT | NULL | Mô tả chi tiết |
| `participation_type` | VARCHAR(30) | NULL | `personal`, `team`, `commercial`, `academic`, `other` |
| `role` | VARCHAR(150) | NULL | Vai trò của sinh viên |
| `tools` | TEXT[] | NOT NULL, DEFAULT `{}` | Công cụ/phần mềm sử dụng (tùy chọn, đồng bộ SRS FR-13) |
| `cover_media_id` | UUID | FK → `media_assets.id`, NULL | Media đại diện |
| `start_date` | DATE | NULL | Ngày bắt đầu |
| `end_date` | DATE | NULL | Ngày kết thúc |
| `external_url` | TEXT | NULL | Liên kết sản phẩm ngoài |
| `is_featured` | BOOLEAN | NOT NULL, DEFAULT FALSE | Dự án nổi bật |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `publication_status` | VARCHAR(20) | NOT NULL, DEFAULT `draft` | `draft`, `published` |
| `published_at` | TIMESTAMPTZ | NULL | Ngày công khai |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Unique đề xuất: `(user_id, slug)`.

`participation_type` là loại hình tham gia, không phải tag. Tag mô tả chủ đề hoặc lĩnh vực của dự án và được quản lý riêng ở `project_tags`.

Ví dụ:
- Participation type: `team`
- Tags: `TVC`, `Branding`, `Video Editing`, `Commercial`

## 4.8. `project_tags` – Tag/danh mục dự án

Bảng này lưu danh sách tag do Owner tạo và quản lý.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID tag |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `name` | VARCHAR(100) | NOT NULL | Tên tag |
| `slug` | VARCHAR(120) | NOT NULL | Slug |
| `description` | VARCHAR(300) | NULL | Mô tả |
| `color` | VARCHAR(20) | NULL | Màu hiển thị tùy chọn |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Unique đề xuất:
- `(user_id, name)`
- `(user_id, slug)`

Không nên tạo cột `tag1`, `tag2`, `tag3` trong bảng `projects`.

## 4.9. `project_tag_relations` – Bảng liên kết Project và Tag

Bảng trung gian triển khai quan hệ nhiều-nhiều.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `project_id` | UUID | PK, FK → `projects.id` | Dự án |
| `tag_id` | UUID | PK, FK → `project_tags.id` | Tag |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày gắn tag |

Khóa chính kép: `(project_id, tag_id)` để ngăn gắn trùng một tag vào cùng một dự án.

### Ví dụ dữ liệu

**project_tags**

| id | name |
|---|---|
| tag-01 | TVC |
| tag-02 | Video Editing |
| tag-03 | Branding |
| tag-04 | Photography |

**projects**

| id | title |
|---|---|
| project-01 | Fight100 – Brand TVC |
| project-02 | Student Documentary |

**project_tag_relations**

| project_id | tag_id |
|---|---|
| project-01 | tag-01 |
| project-01 | tag-02 |
| project-01 | tag-03 |
| project-02 | tag-02 |
| project-02 | tag-04 |

Kết quả:
- Fight100 có 3 tag: TVC, Video Editing, Branding.
- Student Documentary có 2 tag: Video Editing, Photography.
- Tag Video Editing được dùng cho cả hai dự án.

## 4.10. `media_assets` – Kho tài nguyên media

Đây là bảng quan trọng để quản lý ảnh và video tập trung.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID media |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `media_type` | VARCHAR(20) | NOT NULL | `image`, `video`, `document`, `audio` |
| `source_type` | VARCHAR(20) | NOT NULL | `upload`, `external` |
| `original_name` | VARCHAR(255) | NULL | Tên file gốc |
| `storage_provider` | VARCHAR(50) | NULL | `local`, `s3`, hoặc provider khác |
| `storage_key` | TEXT | NULL | Đường dẫn/key lưu file |
| `external_url` | TEXT | NULL | URL media ngoài do người dùng nhập |
| `provider` | VARCHAR(30) | NULL | Nền tảng video ngoài đã nhận diện (`youtube`, `vimeo`, `google_drive`, `other`) |
| `provider_media_id` | VARCHAR(255) | NULL | ID video trên nền tảng ngoài |
| `embed_url` | TEXT | NULL | URL embed an toàn đã được Backend chuẩn hóa |
| `mime_type` | VARCHAR(150) | NULL | MIME type |
| `file_size_bytes` | BIGINT | NULL | Kích thước |
| `width` | INTEGER | NULL | Chiều rộng ảnh/video |
| `height` | INTEGER | NULL | Chiều cao ảnh/video |
| `duration_seconds` | NUMERIC(10,2) | NULL | Thời lượng video/audio |
| `thumbnail_url` | TEXT | NULL | Thumbnail URL nếu có |
| `alt_text` | VARCHAR(300) | NULL | Mô tả ảnh |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Quy tắc:
- Nếu `source_type = upload`, cần có `storage_provider` và `storage_key`.
- Nếu `source_type = external`, cần có `external_url`.
- Không lưu binary file trực tiếp trong bảng.
- Không giả định external URL có thể nhúng.
- `thumbnail_url` có thể là URL do provider cung cấp hoặc URL của thumbnail được lưu riêng, tùy kiến trúc triển khai.

## 4.11. `project_media` – Media thuộc dự án

Một dự án có thể có nhiều media. Bảng này còn cho phép một Media Asset được tái sử dụng ở nhiều vị trí nếu cần.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID liên kết |
| `project_id` | UUID | FK → `projects.id`, NOT NULL | Dự án |
| `media_asset_id` | UUID | FK → `media_assets.id`, NOT NULL | Media |
| `display_role` | VARCHAR(30) | NOT NULL | `gallery`, `trailer`, `supporting`, `thumbnail` |
| `caption` | VARCHAR(500) | NULL | Chú thích |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |

Unique đề xuất: `(project_id, media_asset_id, display_role)`.

Media cover chính của Project được tham chiếu qua `projects.cover_media_id`; Gallery và các media bổ sung được quản lý ở `project_media`.

## 4.12. `user_settings` – Cấu hình giao diện

Mỗi Owner có một bản ghi cấu hình giao diện.

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID cấu hình |
| `user_id` | UUID | FK → `users.id`, UNIQUE, NOT NULL | Chủ cấu hình |
| `template_key` | VARCHAR(100) | NOT NULL | Template đang chọn |
| `theme_key` | VARCHAR(100) | NOT NULL | Theme preset |
| `color_config` | JSONB | NOT NULL, DEFAULT `{}` | Màu tùy chỉnh |
| `component_config` | JSONB | NOT NULL, DEFAULT `{}` | Các biến thể component |
| `custom_config` | JSONB | NOT NULL, DEFAULT `{}` | Cấu hình mở rộng được cho phép |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Ví dụ `color_config`:

```json
{
  "background": "#F5F7F3",
  "surface": "#FFFFFF",
  "primary": "#238B78",
  "heading": "#202C29",
  "body": "#65736F",
  "muted": "#8A9691",
  "border": "#DCE5DF"
}
```

Ví dụ `component_config`:

```json
{
  "hero": "split-portrait",
  "projects": "media-grid",
  "skills": "grouped-grid",
  "experience": "timeline",
  "contact": "minimal"
}
```

Chỉ lưu key của Template/variant đã được ứng dụng hỗ trợ. Không cho phép lưu mã HTML/CSS tùy ý để render trực tiếp.

## 4.13. `portfolio_sections` – Cấu hình Section

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `section_key` | VARCHAR(80) | NOT NULL | `hero`, `about`, `skills`, `projects`, `experience`, `education`, `workflow`, `contact` |
| `title_override` | VARCHAR(200) | NULL | Tiêu đề tùy chỉnh |
| `description_override` | TEXT | NULL | Mô tả tùy chỉnh |
| `is_enabled` | BOOLEAN | NOT NULL, DEFAULT TRUE | Bật/tắt |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `section_config` | JSONB | NOT NULL, DEFAULT `{}` | Cấu hình riêng được hỗ trợ |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

Unique: `(user_id, section_key)`.

Không xóa dữ liệu Skills hoặc Projects khi tắt Section tương ứng.

## 4.14. `experiences` – Kinh nghiệm

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `position` | VARCHAR(200) | NOT NULL | Vai trò/vị trí |
| `organization` | VARCHAR(200) | NULL | Tổ chức |
| `description` | TEXT | NULL | Mô tả |
| `achievements` | TEXT | NULL | Thành tựu |
| `start_date` | DATE | NULL | Bắt đầu |
| `end_date` | DATE | NULL | Kết thúc |
| `is_current` | BOOLEAN | NOT NULL, DEFAULT FALSE | Đang tiếp tục |
| `logo_media_id` | UUID | FK → `media_assets.id`, NULL | Logo |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `publication_status` | VARCHAR(20) | NOT NULL, DEFAULT `draft` | Trạng thái |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

## 4.15. `educations` – Học vấn

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `institution` | VARCHAR(200) | NOT NULL | Trường |
| `major` | VARCHAR(200) | NULL | Chuyên ngành |
| `description` | TEXT | NULL | Mô tả |
| `start_date` | DATE | NULL | Bắt đầu |
| `end_date` | DATE | NULL | Kết thúc |
| `achievement` | TEXT | NULL | Thành tích |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `publication_status` | VARCHAR(20) | NOT NULL, DEFAULT `draft` | Trạng thái |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

## 4.16. `workflow_steps` – Quy trình làm việc

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | ID |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Chủ sở hữu |
| `title` | VARCHAR(150) | NOT NULL | Tên bước |
| `description` | TEXT | NULL | Mô tả |
| `icon_media_id` | UUID | FK → `media_assets.id`, NULL | Icon/hình ảnh |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Thứ tự |
| `is_visible` | BOOLEAN | NOT NULL, DEFAULT TRUE | Hiển thị |
| `created_at` | TIMESTAMPTZ | NOT NULL | Ngày tạo |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Ngày cập nhật |

---

# 5. Quan hệ quan trọng và cách vận hành

## 5.1. User – Profile

- Một User có tối đa một Profile.
- Một Profile chỉ thuộc một User.
- Khi xóa User, Profile có thể xóa theo cascade trong môi trường quản trị dữ liệu phù hợp.

Cardinality: `users (1) — (0..1) user_profiles`.

## 5.2. User – Skills

- Một User có nhiều Skill.
- Một Skill thuộc một User.
- Skill có thể thuộc một Skill Group.
- Skill Group có thể có nhiều Skill.
- Skill có thể có icon riêng thông qua Media Asset.

Cardinality:
- `users (1) — (N) skills`
- `skill_groups (1) — (N) skills`

## 5.3. Project – Tags

Đây là quan hệ nhiều-nhiều:

- Một Project có nhiều Tag.
- Một Tag được gắn vào nhiều Project.
- `project_tag_relations` là bảng trung gian.
- Tag thuộc về một User, không dùng chung giữa các tài khoản.

Cardinality:
`projects (N) — (N) project_tags`, thông qua `project_tag_relations`.

Khi hiển thị một dự án, Backend lấy danh sách tag qua join:

```sql
SELECT
    p.id,
    p.title,
    t.id AS tag_id,
    t.name AS tag_name,
    t.color AS tag_color
FROM projects p
LEFT JOIN project_tag_relations ptr
    ON ptr.project_id = p.id
LEFT JOIN project_tags t
    ON t.id = ptr.tag_id
WHERE p.id = :project_id
  AND p.user_id = :user_id;
```

Khi lọc dự án theo tag:

```sql
SELECT DISTINCT p.*
FROM projects p
JOIN project_tag_relations ptr
    ON ptr.project_id = p.id
WHERE p.user_id = :user_id
  AND ptr.tag_id = :tag_id
  AND p.publication_status = 'published'
ORDER BY p.sort_order ASC, p.created_at DESC;
```

## 5.4. Project – Media

- Một Project có một Media cover tùy chọn.
- Một Project có nhiều Media trong Gallery.
- Media Asset có thể được tái sử dụng nếu nghiệp vụ cho phép.
- Xóa liên kết khỏi Project không đồng nghĩa xóa file vật lý.
- Chỉ xóa file vật lý khi xác định không còn tham chiếu và đã qua quy trình kiểm tra.

## 5.5. User – Settings

- Mỗi User có một bản ghi `user_settings`.
- `template_key` và `theme_key` chỉ tham chiếu đến các lựa chọn đã được ứng dụng đăng ký.
- Màu tùy chỉnh lưu ở `color_config`.
- Cấu hình biến thể component lưu ở `component_config`.
- Cấu hình Section lưu riêng trong `portfolio_sections`.

---

# 6. SQL DDL tham khảo (PostgreSQL)

> DDL dưới đây là baseline triển khai. Coding Agent cần rà soát và chuyển thành migration có thứ tự trước khi áp dụng vào môi trường thật.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    access_code_hash TEXT NOT NULL,
    career_direction VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'disabled')),
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE auth_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_used_at TIMESTAMPTZ
);

CREATE INDEX idx_auth_sessions_user_id ON auth_sessions(user_id);
CREATE INDEX idx_auth_sessions_expires_at ON auth_sessions(expires_at);

CREATE TABLE media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(20) NOT NULL
        CHECK (media_type IN ('image', 'video', 'document', 'audio')),
    source_type VARCHAR(20) NOT NULL
        CHECK (source_type IN ('upload', 'external')),
    original_name VARCHAR(255),
    storage_provider VARCHAR(50),
    storage_key TEXT,
    external_url TEXT,
    provider VARCHAR(30)
        CHECK (provider IS NULL OR provider IN ('youtube', 'vimeo', 'google_drive', 'other')),
    provider_media_id VARCHAR(255),
    embed_url TEXT,
    mime_type VARCHAR(150),
    file_size_bytes BIGINT CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
    width INTEGER CHECK (width IS NULL OR width > 0),
    height INTEGER CHECK (height IS NULL OR height > 0),
    duration_seconds NUMERIC(10,2)
        CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
    thumbnail_url TEXT,
    alt_text VARCHAR(300),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        (source_type = 'upload'
            AND storage_provider IS NOT NULL
            AND storage_key IS NOT NULL)
        OR
        (source_type = 'external'
            AND external_url IS NOT NULL)
    )
);

CREATE INDEX idx_media_assets_user_id ON media_assets(user_id);

CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(150) NOT NULL,
    full_name VARCHAR(150),
    headline VARCHAR(255),
    short_bio VARCHAR(500),
    about_content TEXT,
    university VARCHAR(255),
    major VARCHAR(255),
    academic_year VARCHAR(50),
    show_career_direction BOOLEAN NOT NULL DEFAULT FALSE,
    location VARCHAR(255),
    availability_label VARCHAR(100),
    avatar_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
    hero_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE social_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    label VARCHAR(100),
    url TEXT NOT NULL,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_social_links_user_order
    ON social_links(user_id, sort_order);

CREATE TABLE skill_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, name),
    UNIQUE(user_id, id)
);

CREATE TABLE skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    proficiency_label VARCHAR(80),
    icon_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    publication_status VARCHAR(20) NOT NULL DEFAULT 'published'
        CHECK (publication_status IN ('draft', 'published')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (user_id, group_id)
        REFERENCES skill_groups(user_id, id)
        ON DELETE SET NULL (group_id)
);

CREATE INDEX idx_skills_user_order ON skills(user_id, sort_order);
CREATE INDEX idx_skills_group_id ON skills(group_id);

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL,
    short_description VARCHAR(500),
    description TEXT,
    participation_type VARCHAR(30)
        CHECK (participation_type IS NULL OR participation_type IN
            ('personal', 'team', 'commercial', 'academic', 'other')),
    role VARCHAR(150),
    tools TEXT[] NOT NULL DEFAULT '{}',
    cover_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
    start_date DATE,
    end_date DATE,
    external_url TEXT,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    publication_status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (publication_status IN ('draft', 'published')),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, slug),
    UNIQUE(user_id, id),
    CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX idx_projects_user_status_order
    ON projects(user_id, publication_status, sort_order);
CREATE INDEX idx_projects_featured
    ON projects(user_id, is_featured)
    WHERE is_featured = TRUE;

CREATE TABLE project_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description VARCHAR(300),
    color VARCHAR(20),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, name),
    UNIQUE(user_id, slug),
    UNIQUE(user_id, id)
);

CREATE TABLE project_tag_relations (
    project_id UUID NOT NULL,
    tag_id UUID NOT NULL,
    user_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY(project_id, tag_id),
    FOREIGN KEY (user_id, project_id)
        REFERENCES projects(user_id, id) ON DELETE CASCADE,
    FOREIGN KEY (user_id, tag_id)
        REFERENCES project_tags(user_id, id) ON DELETE CASCADE
);

CREATE INDEX idx_project_tag_relations_tag
    ON project_tag_relations(tag_id);

CREATE TABLE project_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    media_asset_id UUID NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
    display_role VARCHAR(30) NOT NULL DEFAULT 'gallery'
        CHECK (display_role IN ('gallery', 'trailer', 'supporting', 'thumbnail')),
    caption VARCHAR(500),
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(project_id, media_asset_id, display_role)
);

CREATE INDEX idx_project_media_project_order
    ON project_media(project_id, sort_order);

CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    template_key VARCHAR(100) NOT NULL DEFAULT 'editorial-mint',
    theme_key VARCHAR(100) NOT NULL DEFAULT 'mint',
    color_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    component_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    custom_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE portfolio_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    section_key VARCHAR(80) NOT NULL,
    title_override VARCHAR(200),
    description_override TEXT,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    section_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, section_key)
);

CREATE TABLE experiences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    position VARCHAR(200) NOT NULL,
    organization VARCHAR(200),
    description TEXT,
    achievements TEXT,
    start_date DATE,
    end_date DATE,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    logo_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    publication_status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (publication_status IN ('draft', 'published')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date)
);

CREATE TABLE educations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    institution VARCHAR(200) NOT NULL,
    major VARCHAR(200),
    description TEXT,
    start_date DATE,
    end_date DATE,
    achievement TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    publication_status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (publication_status IN ('draft', 'published')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date)
);

CREATE TABLE workflow_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    icon_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_experiences_user_order
    ON experiences(user_id, sort_order);
CREATE INDEX idx_educations_user_order
    ON educations(user_id, sort_order);
CREATE INDEX idx_workflow_steps_user_order
    ON workflow_steps(user_id, sort_order);
```

### 6.1. Lưu ý về ràng buộc sở hữu Media

DDL cơ bản ở trên chưa bảo đảm mọi `media_assets.user_id` phải trùng với Owner của `projects`, `skills`, `user_profiles`, `experiences` hoặc `workflow_steps` đang tham chiếu đến media.

Backend bắt buộc kiểm tra điều này trong mọi thao tác gắn media. Nếu muốn Database cưỡng chế chặt hơn, có thể bổ sung composite foreign key gồm `(user_id, media_asset_id)` cho các bảng tham chiếu sau khi chuẩn hóa các cột tương ứng.

Với `project_media`, có thể bổ sung `user_id` và composite foreign key tương tự để bảo đảm Project và Media cùng Owner. Không được dựa vào UUID khó đoán để thay thế kiểm tra quyền sở hữu.

---

# 7. Chính sách xóa và tính toàn vẹn dữ liệu

| Dữ liệu bị xóa | Hành vi đề xuất |
|---|---|
| User | Xóa dữ liệu phụ thuộc theo chính sách xóa tài khoản |
| Auth Session | Xóa theo User |
| Skill Group | Skill được chuyển về không thuộc nhóm hoặc xử lý theo lựa chọn Owner |
| Skill | Xóa Skill, không xóa Media dùng chung |
| Project | Xóa quan hệ tag và project_media; không xóa Media Asset dùng chung |
| Project Tag | Xóa các liên kết trong `project_tag_relations` |
| Media Asset đang được tham chiếu | Chặn xóa vật lý hoặc yêu cầu gỡ tham chiếu trước |
| Section | Không xóa nội dung thuộc Section |
| Template/Theme | Không xóa nội dung Portfolio |

Khuyến nghị:
- Dùng soft delete chỉ khi có nhu cầu khôi phục hoặc audit rõ ràng.
- Với MVP, có thể dùng xóa vật lý cho các bản ghi nội dung sau khi xác nhận.
- Media file cần có quy trình garbage collection riêng: chỉ xóa file vật lý khi không còn bất kỳ tham chiếu hợp lệ nào.

---

# 8. Index và truy vấn cần tối ưu

Các truy vấn thường xuyên:
1. Lấy Portfolio công khai theo User/slug.
2. Lấy Project Published theo thứ tự.
3. Lấy Project Featured.
4. Lọc Project theo Tag.
5. Lấy Gallery theo Project.
6. Lấy Skill theo nhóm.
7. Lấy cấu hình Theme và Section.
8. Lấy Media Library theo User.

Index quan trọng:
- `projects(user_id, publication_status, sort_order)`
- `projects(user_id, is_featured)` với partial index cho Featured.
- `project_tag_relations(tag_id)`
- `project_media(project_id, sort_order)`
- `skills(user_id, sort_order)`
- `social_links(user_id, sort_order)`
- `experiences(user_id, sort_order)`
- `educations(user_id, sort_order)`
- `workflow_steps(user_id, sort_order)`
- `media_assets(user_id)`

Không nên tạo index cho mọi cột. Chỉ bổ sung index dựa trên truy vấn thực tế và kết quả kiểm thử.

---

# 9. API nghiệp vụ gợi ý theo Database

Đây là nhóm API định hướng, không phải API Specification cuối cùng.

## 9.1. Public API

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | `/api/public/portfolio` | Lấy toàn bộ dữ liệu Portfolio công khai |
| GET | `/api/public/projects` | Danh sách Project Published |
| GET | `/api/public/projects/:slug` | Chi tiết Project |
| GET | `/api/public/tags` | Danh sách tag đang được dùng công khai |

## 9.2. Authentication API

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/api/auth/login` | Đăng nhập bằng mã truy cập |
| POST | `/api/auth/logout` | Đăng xuất |
| GET | `/api/auth/me` | Kiểm tra phiên hiện tại |

## 9.3. Admin API

| Nhóm | Endpoint gợi ý |
|---|---|
| Profile | `/api/admin/profile` |
| Social Links | `/api/admin/social-links` |
| Skills | `/api/admin/skills` |
| Skill Groups | `/api/admin/skill-groups` |
| Projects | `/api/admin/projects` |
| Project Tags | `/api/admin/project-tags` |
| Project Media | `/api/admin/projects/:id/media` |
| Media Library | `/api/admin/media` |
| Settings | `/api/admin/settings` |
| Sections | `/api/admin/sections` |
| Experiences | `/api/admin/experiences` |
| Educations | `/api/admin/educations` |
| Workflow | `/api/admin/workflow-steps` |

Các endpoint quản trị phải xác thực Owner ở Backend và kiểm tra `user_id` của dữ liệu. Không nhận `user_id` tùy ý từ Client để quyết định quyền sở hữu.

---

# 10. Các quyết định thiết kế cần giữ

1. **Project Tag là many-to-many:** dùng `project_tags` và `project_tag_relations`.
2. **Media tập trung:** dùng `media_assets`; các bảng nội dung chỉ tham chiếu ID.
3. **Media file không nằm trong PostgreSQL:** lưu file ở storage, DB lưu metadata.
4. **Settings tách khỏi Content:** `user_settings` và `portfolio_sections` không trộn vào Profile.
5. **Template và Theme độc lập:** Template quyết định layout; Theme quyết định màu và token.
6. **Một Owner ở MVP, nhiều Owner về sau:** mọi dữ liệu nghiệp vụ đều có `user_id`.
7. **Draft và Published:** dữ liệu nháp không được xuất hiện qua Public API.
8. **Không hardcode nội dung cá nhân:** dữ liệu Portfolio phải được quản lý qua Dashboard.

---

# 11. Các điểm cần xác nhận trước khi triển khai

| Mã | Câu hỏi | Đề xuất mặc định |
|---|---|---|
| DB-01 | Dùng PostgreSQL hay DB khác? | PostgreSQL |
| DB-02 | Ảnh/video lưu ở đâu? | Local trong giai đoạn phát triển; object storage khi triển khai |
| DB-03 | Video upload trực tiếp hay chỉ URL ngoài? | MVP hỗ trợ cả upload có giới hạn và URL ngoài; cần chốt storage |
| DB-04 | Tag có phân cấp cha/con không? | Không; tag phẳng trong MVP |
| DB-05 | Một Project có nhiều cover không? | Một cover chính và nhiều media bổ sung |
| DB-06 | Có cần xóa mềm? | Không bắt buộc trong MVP |
| DB-07 | Theme tùy chỉnh đến mức nào? | Chỉ các color token được hỗ trợ |
| DB-08 | Có cần lưu lịch sử phiên bản nội dung? | Chưa cần trong MVP |

---

# 12. Chỉ thị cho Coding Agent

1. Đọc `Portfolio_SRS_v1.0.md` và tài liệu Database Design này trước khi tạo migration.
2. Kiểm tra repository hiện có để tránh tạo bảng hoặc migration trùng lặp.
3. Không tự ý đổi quan hệ Project–Tag thành một chuỗi text hoặc JSON array.
4. Không lưu ảnh/video binary trong bảng nghiệp vụ.
5. Không lưu access code hoặc session token dạng plain text.
6. Mọi truy vấn quản trị phải giới hạn theo Owner đã xác thực.
7. Phải kiểm tra media và các bản ghi được liên kết thuộc cùng Owner.
8. Tạo migration theo thứ tự phụ thuộc khóa ngoại.
9. Tạo seed data demo có thể thay thế, không dùng thông tin giả làm dữ liệu công khai thật.
10. Kiểm thử CRUD, many-to-many Project–Tag, upload media, xóa media đang được tham chiếu, Draft/Published và phân tách dữ liệu Owner.
11. Cập nhật DDL, ERD và tài liệu khi có thay đổi được xác nhận.
12. Không triển khai các bảng hoặc nghiệp vụ ngoài phạm vi SRS nếu chưa được phê duyệt.

**Kết thúc Database Design v1.0.**
