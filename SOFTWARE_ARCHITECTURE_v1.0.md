# SOFTWARE ARCHITECTURE & TECHNICAL CONVENTIONS
## Creative Student Portfolio

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 1.0 |
| Trạng thái | Đề xuất kiến trúc cho MVP |
| Backend | Node.js + TypeScript |
| Backend framework | Express.js |
| Frontend | React.js + TypeScript |
| Database | PostgreSQL |
| ORM | Prisma (đề xuất) |
| Local environment | Docker Compose |
| Media | Cloudinary cho ảnh; video qua URL nhúng trong MVP |

---

# 1. Mục tiêu và nguyên tắc kiến trúc

Tài liệu này quy định kiến trúc kỹ thuật, cấu trúc thư mục, quy ước code, cấu hình môi trường, lưu trữ media và cách triển khai cho hệ thống Portfolio cá nhân dành cho sinh viên Truyền thông đa phương tiện.

## 1.1. Mục tiêu

- Có cấu trúc dự án rõ ràng, dễ đọc, dễ bảo trì.
- Backend tổ chức theo feature/nghiệp vụ, không gom toàn bộ controller hoặc service vào một nơi.
- Frontend tách Public Portfolio và Admin Dashboard.
- Tái sử dụng component giao diện, hook, service và logic dùng chung.
- Dùng TypeScript ở cả Backend và Frontend.
- Chạy local bằng Docker Compose; có thể triển khai lên máy chủ/cloud sau này.
- Không hardcode secret, API key, database password hoặc URL môi trường.
- Có thể thay đổi nhà cung cấp lưu trữ media mà không phải viết lại toàn bộ nghiệp vụ.
- MVP phục vụ một Owner nhưng cấu trúc dữ liệu và API không khóa cứng vào một tài khoản.

## 1.2. Nguyên tắc kiến trúc

**Modular Monolith** được chọn cho Backend:
- Một ứng dụng Backend duy nhất.
- Các feature được chia module độc lập theo nghiệp vụ.
- Các module giao tiếp qua service/interface rõ ràng.
- Không tách microservices trong MVP.

**Feature-based Architecture** được áp dụng cho cả Backend và Frontend:
- Mã nguồn được nhóm theo chức năng/nghiệp vụ.
- File liên quan đến một feature nằm gần nhau.
- Thành phần dùng chung được đặt trong khu vực shared.

**Separation of Concerns**:
- Route không chứa business logic.
- Controller không trực tiếp viết truy vấn Database phức tạp.
- Service chịu trách nhiệm nghiệp vụ.
- Repository chịu trách nhiệm truy cập dữ liệu.
- Validation được tách riêng.
- UI component không tự quản lý logic gọi API xuyên suốt ứng dụng.

---

# 2. Tổng quan hệ thống

```mermaid
flowchart TB
    Visitor[Visitor / Recruiter]
    Owner[Portfolio Owner]
    Web[React.js Web Application]
    Public[Public Portfolio]
    Admin[Admin Dashboard]
    API[Node.js Express API]
    Auth[Authentication Middleware]
    Features[Feature Modules]
    DB[(PostgreSQL)]
    Media[Media Storage Adapter]
    Cloud[Cloudinary - Images]
    External[YouTube / Vimeo / Google Drive]

    Visitor --> Web
    Owner --> Web
    Web --> Public
    Web --> Admin
    Public --> API
    Admin --> API
    API --> Auth
    Auth --> Features
    Features --> DB
    Features --> Media
    Media --> Cloud
    Public -. embed video .-> External
```

## 2.1. Thành phần

| Thành phần | Công nghệ đề xuất | Trách nhiệm |
|---|---|---|
| Frontend | React + TypeScript + Vite | Public Portfolio và Admin |
| Routing Frontend | React Router | Điều hướng trang |
| Server state | TanStack Query | Fetch, cache và mutation API |
| Form | React Hook Form | Quản lý form |
| Validation Frontend | Zod | Kiểm tra form |
| Backend | Node.js + Express + TypeScript | REST API |
| Backend validation | Zod | Kiểm tra request |
| ORM | Prisma | Truy vấn Database và migration |
| Database | PostgreSQL | Lưu dữ liệu nghiệp vụ |
| Media ảnh | Cloudinary adapter | Upload và phân phối ảnh |
| Video MVP | External embed URL | Nhúng video từ nền tảng ngoài |
| Local environment | Docker Compose | Chạy các service local |

Các thư viện là lựa chọn kiến trúc đề xuất, không phải yêu cầu bắt buộc nếu repository hiện tại đã có công nghệ tương đương. Agent phải kiểm tra repository trước khi cài đặt hoặc thay đổi stack.

---

# 3. Backend Architecture

## 3.1. Quy định chung

Backend sử dụng:
- Node.js.
- TypeScript.
- Express.js.
- Prisma ORM.
- PostgreSQL.
- Zod để validation.
- REST API.

Backend phải được tổ chức theo feature. Mỗi feature có thể có:
- `*.routes.ts`
- `*.controller.ts`
- `*.service.ts`
- `*.repository.ts`
- `*.validation.ts`
- `*.types.ts` nếu cần.

Không bắt buộc tạo file rỗng nếu feature quá nhỏ. Tuy nhiên, khi logic phát triển, phải tách đúng trách nhiệm thay vì để một file controller hoặc service quá lớn.

## 3.2. Cấu trúc thư mục Backend

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── src/
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   ├── env.ts
│   │   ├── database.ts
│   │   ├── cors.ts
│   │   └── logger.ts
│   │
│   ├── routes/
│   │   └── index.ts
│   │
│   ├── middlewares/
│   │   ├── authenticate.middleware.ts
│   │   ├── error-handler.middleware.ts
│   │   ├── not-found.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   └── validate-request.middleware.ts
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.validation.ts
│   │   │   └── auth.types.ts
│   │   │
│   │   ├── profile/
│   │   ├── social-links/
│   │   ├── skills/
│   │   ├── skill-groups/
│   │   ├── projects/
│   │   ├── project-tags/
│   │   ├── media/
│   │   ├── settings/
│   │   ├── sections/
│   │   ├── experiences/
│   │   ├── educations/
│   │   └── workflow-steps/
│   │
│   ├── integrations/
│   │   ├── media/
│   │   │   ├── media-storage.interface.ts
│   │   │   ├── cloudinary-storage.provider.ts
│   │   │   └── local-storage.provider.ts
│   │   └── video/
│   │       ├── video-provider.interface.ts
│   │       └── video-url.parser.ts
│   │
│   ├── shared/
│   │   ├── constants/
│   │   ├── errors/
│   │   ├── types/
│   │   ├── utils/
│   │   └── validators/
│   │
│   └── tests/
│       ├── integration/
│       └── fixtures/
│
├── docs/
├── .env.example
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json
└── tsconfig.json
```

Các thư mục feature có thể bổ sung `index.ts` khi cần public interface. Không tạo các tầng abstraction dư thừa chỉ để đủ số file.

## 3.3. Trách nhiệm các tầng

### Routes

- Khai báo HTTP method và endpoint.
- Gắn authentication middleware cho route Admin.
- Gắn validation middleware.
- Chuyển request đến controller.
- Không xử lý nghiệp vụ.

### Validation

- Định nghĩa schema cho params, query, body.
- Kiểm tra kiểu dữ liệu, độ dài, định dạng, enum.
- Chuẩn hóa dữ liệu đầu vào nếu cần.
- Trả lỗi validation thống nhất.
- Không truy vấn Database để xử lý business rule phức tạp.

### Controller

- Nhận request.
- Lấy dữ liệu đã được validate.
- Gọi service tương ứng.
- Trả HTTP status và response.
- Không chứa truy vấn Prisma trực tiếp.
- Không chứa business logic phức tạp.

### Service

- Xử lý nghiệp vụ.
- Kiểm tra quyền sở hữu dữ liệu.
- Điều phối nhiều repository/integration khi cần.
- Quản lý transaction ở các nghiệp vụ nhiều bước.
- Không phụ thuộc trực tiếp vào Express Request/Response.

### Repository

- Chịu trách nhiệm truy cập Database thông qua Prisma.
- Đóng gói các truy vấn dữ liệu.
- Không xử lý HTTP.
- Không quyết định quyền truy cập thay cho Service.

### Integrations

- Đóng gói kết nối dịch vụ bên ngoài như Cloudinary.
- Không để logic Cloudinary rải rác trong Project Service hoặc Profile Service.
- Cho phép thay provider mà không sửa nghiệp vụ cốt lõi.

## 3.4. Luồng xử lý request

```mermaid
flowchart TD
    A[HTTP Request] --> B[Express Route]
    B --> C[Authentication Middleware]
    C --> D[Validation Middleware]
    D --> E[Controller]
    E --> F[Service]
    F --> G[Repository]
    G --> H[(PostgreSQL)]
    F --> I[External Integration]
    H --> J[Return Result]
    I --> J
    J --> K[Controller Response]
    K --> L[HTTP Response]
```

Luồng có thể bỏ qua một số bước với endpoint đơn giản, nhưng không được đưa business logic hoặc truy vấn Database phức tạp vào Route.

## 3.5. Quy ước API

- Prefix: `/api/v1`.
- Sử dụng danh từ số nhiều cho collection.
- Sử dụng HTTP method đúng ngữ nghĩa.
- Dùng status code phù hợp.
- Dữ liệu trả về có cấu trúc nhất quán.
- Không trả stack trace hoặc thông tin nội bộ cho Client trong Production.

Ví dụ endpoint:

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/api/v1/auth/login` | Đăng nhập bằng mã truy cập |
| POST | `/api/v1/auth/logout` | Đăng xuất |
| GET | `/api/v1/auth/me` | Thông tin phiên hiện tại |
| GET | `/api/v1/public/portfolio` | Portfolio công khai |
| GET | `/api/v1/public/projects` | Danh sách dự án |
| GET | `/api/v1/admin/projects` | Danh sách dự án quản trị |
| POST | `/api/v1/admin/projects` | Tạo dự án |
| PATCH | `/api/v1/admin/projects/:id` | Cập nhật dự án |
| DELETE | `/api/v1/admin/projects/:id` | Xóa dự án |
| POST | `/api/v1/admin/media/upload` | Upload ảnh |
| GET | `/api/v1/admin/media` | Danh sách Media Library |
| PATCH | `/api/v1/admin/settings` | Cập nhật cài đặt |

Không sử dụng endpoint Admin cho Public. Public API chỉ trả dữ liệu đã được phép công khai.

## 3.6. Response format

Thành công:

```json
{
  "success": true,
  "message": "Project retrieved successfully",
  "data": {
    "id": "uuid",
    "title": "Fight100 - Brand TVC"
  }
}
```

Lỗi validation:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

Lỗi nghiệp vụ:

```json
{
  "success": false,
  "message": "Project not found",
  "code": "PROJECT_NOT_FOUND"
}
```

Không để mỗi feature tự định nghĩa response format khác nhau.

---

# 4. Frontend Architecture

## 4.1. Quy định chung

Frontend sử dụng:
- React.js.
- TypeScript.
- Vite.
- React Router.
- TanStack Query cho server state.
- React Hook Form cho form.
- Zod cho validation.
- Một hệ thống UI component dùng chung.

Public Portfolio và Admin Dashboard phải là hai khu vực giao diện riêng biệt, nhưng có thể tái sử dụng UI primitives, API client, types và utilities.

## 4.2. Cấu trúc thư mục Frontend

```text
frontend/
├── public/
│
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   │
│   ├── app/
│   │   ├── router.tsx
│   │   ├── providers.tsx
│   │   └── query-client.ts
│   │
│   ├── layouts/
│   │   ├── public-layout/
│   │   └── admin-layout/
│   │
│   ├── pages/
│   │   ├── public/
│   │   │   └── PortfolioPage.tsx
│   │   ├── admin/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── ProjectsPage.tsx
│   │   │   ├── SkillsPage.tsx
│   │   │   ├── MediaLibraryPage.tsx
│   │   │   └── SettingsPage.tsx
│   │   └── NotFoundPage.tsx
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── schemas/
│   │   │   └── types/
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── project-tags/
│   │   ├── skills/
│   │   ├── media/
│   │   ├── settings/
│   │   ├── sections/
│   │   ├── experiences/
│   │   ├── educations/
│   │   └── workflow/
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Textarea/
│   │   │   ├── Select/
│   │   │   ├── Dialog/
│   │   │   ├── Dropdown/
│   │   │   ├── Badge/
│   │   │   ├── Tabs/
│   │   │   ├── Tooltip/
│   │   │   ├── Switch/
│   │   │   ├── Skeleton/
│   │   │   └── EmptyState/
│   │   ├── forms/
│   │   ├── feedback/
│   │   └── media/
│   │
│   ├── hooks/
│   ├── services/
│   │   ├── api-client.ts
│   │   └── query-keys.ts
│   ├── types/
│   ├── utils/
│   ├── constants/
│   ├── styles/
│   │   ├── globals.css
│   │   ├── tokens.css
│   │   └── themes/
│   └── assets/
│
├── .env.example
├── .gitignore
├── Dockerfile
├── index.html
├── package.json
├── package-lock.json
└── tsconfig.json
```

## 4.3. Quy định component

### UI primitives

Các component cơ bản phải tái sử dụng được:
- Button
- Input
- Textarea
- Select
- Checkbox
- Switch
- Dialog/Modal
- Dropdown
- Badge
- Tabs
- Tooltip
- Skeleton
- Empty State
- Loading Indicator

Component cần có props và variants rõ ràng. Tránh tạo một component quá tổng quát với hàng chục props không liên quan.

### Feature components

Component chỉ phục vụ một nghiệp vụ nên nằm trong feature tương ứng.

Ví dụ:

```text
features/projects/components/
├── ProjectCard.tsx
├── ProjectForm.tsx
├── ProjectList.tsx
├── ProjectTagSelector.tsx
├── ProjectMediaGallery.tsx
└── ProjectPreview.tsx
```

### Layout components

```text
layouts/
├── public-layout/
│   ├── PublicHeader.tsx
│   ├── PublicFooter.tsx
│   └── PublicLayout.tsx
└── admin-layout/
    ├── AdminSidebar.tsx
    ├── AdminHeader.tsx
    └── AdminLayout.tsx
```

Không dùng Admin Layout cho Public Portfolio.

## 4.4. Quy định quản lý state

Phân biệt rõ:

- Server state: TanStack Query.
- Form state: React Hook Form.
- Local UI state: `useState` / `useReducer`.
- Authentication state: Auth Provider hoặc cơ chế tương đương.
- Theme state: lấy từ cấu hình Portfolio và áp dụng qua CSS variables.

Không đưa toàn bộ dữ liệu API vào một global state store nếu không có nhu cầu thực tế.

## 4.5. Quy định giao tiếp API

- Tất cả request đi qua API client dùng chung.
- Không gọi `fetch` rải rác trong component.
- Tách API function theo feature.
- Có xử lý lỗi chung.
- Có kiểu dữ liệu TypeScript cho request/response.
- Có xử lý loading, error, empty và success.
- Không hardcode API base URL.

Ví dụ:

```text
features/projects/api/
├── project.api.ts
├── project.queries.ts
└── project.mutations.ts
```

---

# 5. Authentication và bảo mật

## 5.1. Đăng nhập tối giản

MVP chỉ có một Owner nhưng vẫn phải xác thực ở Backend.

Luồng đề xuất:
1. Owner nhập mã truy cập.
2. Frontend gửi request đăng nhập qua HTTPS.
3. Backend kiểm tra mã với hash đã lưu.
4. Nếu hợp lệ, Backend tạo session.
5. Client lưu session bằng cookie `HttpOnly`, `Secure` khi chạy HTTPS và `SameSite` phù hợp.
6. Các API Admin yêu cầu session hợp lệ.
7. Đăng xuất thu hồi session.

Không lưu mã truy cập hoặc session token dạng plain text trong Database.

## 5.2. Quy tắc bảo mật

- Không commit `.env`.
- Không đưa secret Backend vào biến môi trường có prefix `VITE_`.
- Frontend chỉ được phép chứa biến cấu hình công khai.
- Validate mọi dữ liệu từ Client ở Backend.
- Kiểm tra quyền sở hữu mọi bản ghi.
- Rate limit login và các endpoint nhạy cảm.
- Cấu hình CORS theo domain được phép.
- Dùng Helmet hoặc cấu hình security headers tương đương.
- Giới hạn kích thước request và upload.
- Kiểm tra MIME type, kích thước file và nội dung file khi upload.
- Không tin tưởng extension file do người dùng cung cấp.
- Không trả secret hoặc stack trace cho Client.
- Không cho phép Client truyền `user_id` tùy ý để truy cập dữ liệu Owner khác.
- Dùng HTTPS trong môi trường triển khai.

---

# 6. Environment Variables và quản lý Secrets

## 6.1. Backend `.env.example`

```env
NODE_ENV=development
PORT=5000
API_PREFIX=/api/v1

DATABASE_URL=postgresql://portfolio:portfolio_dev@postgres:5432/portfolio_db

FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173

SESSION_SECRET=replace_with_a_long_random_secret
SESSION_TTL_HOURS=24

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

MEDIA_STORAGE_PROVIDER=local
LOCAL_MEDIA_DIR=uploads

MAX_IMAGE_SIZE_MB=10
MAX_VIDEO_SIZE_MB=100
```

Giá trị ví dụ chỉ dành cho local development. Không sử dụng các giá trị này ở Production.

## 6.2. Frontend `.env.example`

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Không đặt `CLOUDINARY_API_SECRET`, `SESSION_SECRET`, Database password hoặc bất kỳ secret nào trong Frontend env.

Cloudinary upload nên được thực hiện qua Backend hoặc signed upload flow do Backend cấp chữ ký. Không đưa API Secret vào trình duyệt.

## 6.3. Quy định

- `.env` nằm trong `.gitignore`.
- Commit `.env.example` với giá trị placeholder.
- Production secrets được cấu hình qua nền tảng triển khai hoặc secret manager.
- Validate biến môi trường khi Backend khởi động.
- Nếu thiếu biến bắt buộc, ứng dụng phải báo lỗi rõ ràng và dừng khởi động.
- Không log giá trị secret.

---

# 7. Media Storage Architecture

## 7.1. Quyết định cho MVP

| Loại media | Cách xử lý | Lý do |
|---|---|---|
| Avatar | Upload ảnh | Cần hiển thị ổn định |
| Hero image | Upload ảnh | Cần tối ưu kích thước và chất lượng |
| Project cover | Upload ảnh | Dùng làm thumbnail |
| Project gallery | Upload ảnh | Có thể resize/crop |
| Project video | Dán URL ngoài | Giảm chi phí lưu trữ và băng thông |
| Video thumbnail | Upload ảnh hoặc lấy thumbnail hợp lệ | Chủ động kiểm soát giao diện |
| PDF/Document | Chưa bắt buộc trong MVP | Có thể bổ sung khi có yêu cầu |

## 7.2. Có bắt buộc dùng Cloudinary không?

Không bắt buộc. Cloudinary là lựa chọn tiện lợi cho ảnh, đặc biệt khi cần:
- Upload.
- Resize/crop.
- Chuyển định dạng tối ưu.
- Tạo thumbnail.
- CDN phân phối ảnh.
- Quản lý media.

Đổi lại:
- Có giới hạn theo gói.
- Có thể phát sinh chi phí khi vượt quota.
- Phụ thuộc nhà cung cấp.
- Cần quản lý secret và quy trình upload an toàn.

Khuyến nghị:
- Development: Local storage qua Docker volume.
- MVP deploy: Cloudinary cho ảnh nếu quota phù hợp.
- Khi hệ thống tăng trưởng: cân nhắc object storage tương thích S3 hoặc dịch vụ khác.

Không nên buộc nghiệp vụ Profile/Project phụ thuộc trực tiếp vào SDK Cloudinary.

## 7.3. Storage Adapter

Backend cần có interface trừu tượng:

```ts
export interface MediaStorageProvider {
  uploadImage(
    file: UploadedFile,
    options?: ImageUploadOptions
  ): Promise<StoredMedia>;

  delete(
    storageKey: string
  ): Promise<void>;

  getPublicUrl(
    storageKey: string
  ): string;
}
```

Các provider triển khai interface:
- `LocalStorageProvider`
- `CloudinaryStorageProvider`

Service nghiệp vụ chỉ gọi interface, không gọi SDK Cloudinary trực tiếp.

## 7.4. Video – khuyến nghị

MVP nên ưu tiên video nhúng từ nền tảng bên ngoài thay vì upload video trực tiếp lên Backend.

Thứ tự hỗ trợ:
1. YouTube.
2. Vimeo.
3. Google Drive share link nếu có thể nhúng và người dùng đã cấp quyền xem.

Lưu ý Google Drive:
- Link chia sẻ không đồng nghĩa video có thể nhúng.
- Người dùng cần cấp quyền xem phù hợp.
- File có thể bị xóa, đổi quyền hoặc giới hạn truy cập.
- Không dùng URL trang Drive làm `video src` trực tiếp.
- Backend chỉ nhận diện và chuẩn hóa link theo provider được hỗ trợ; Frontend render bằng embed URL hợp lệ.
- Không cố vượt qua quyền riêng tư hoặc quyền truy cập của file.

Với YouTube/Vimeo, chỉ cho phép các domain/provider đã được hỗ trợ. Không render iframe từ URL tùy ý.

## 7.5. Schema media cho video ngoài

Có thể mở rộng bảng `media_assets` bằng các trường:

| Cột | Kiểu | Ý nghĩa |
|---|---|---|
| `provider` | VARCHAR(30) | `youtube`, `vimeo`, `google_drive`, `other` |
| `provider_media_id` | VARCHAR(255) | ID video trên nền tảng |
| `embed_url` | TEXT | URL embed đã chuẩn hóa |
| `source_url` | TEXT | URL người dùng cung cấp |

Không lưu API key của dịch vụ video vào record media.

Nếu muốn phân biệt file upload và external embed rõ hơn, có thể dùng `media_assets` làm metadata chung và bổ sung bảng `external_media_sources` ở phiên bản sau. Không cần thêm bảng nếu MVP chưa có nhiều provider hoặc metadata riêng.

## 7.6. Upload flow

```mermaid
sequenceDiagram
    participant U as Admin User
    participant F as React Frontend
    participant B as Node.js Backend
    participant S as Media Storage
    participant D as PostgreSQL

    U->>F: Chọn ảnh
    F->>B: Upload multipart/form-data
    B->>B: Authenticate + validate file
    B->>S: Upload file
    S-->>B: storage key + URL + metadata
    B->>D: Save media_assets
    D-->>B: Media record
    B-->>F: Upload success + media data
    F-->>U: Hiển thị ảnh
```

Nếu upload thành công nhưng lưu Database thất bại, Backend cần có cơ chế xóa file vừa upload hoặc ghi nhận để xử lý dọn dẹp. Không để file mồ côi không kiểm soát.

---

# 8. Database và ORM

- Database: PostgreSQL.
- ORM: Prisma.
- Schema Prisma đặt tại `backend/prisma/schema.prisma`.
- Migration được quản lý bằng Prisma Migrate.
- Không sửa Database Production thủ công ngoài quy trình migration.
- Seed data chỉ phục vụ môi trường phát triển/demo.
- Dùng transaction cho các nghiệp vụ nhiều bước như tạo Project và gắn Tags.
- Foreign key và unique constraint phải được khai báo trong Database.
- Kiểm tra quyền sở hữu ở Backend, không chỉ dựa vào UUID.

Agent phải đối chiếu `Portfolio_DATABASE_DESIGN_v1.0.md` trước khi tạo Prisma schema. Nếu có điểm chưa tương thích, ghi rõ và đề xuất điều chỉnh; không âm thầm bỏ constraint hoặc đổi quan hệ.

---

# 9. Docker và môi trường chạy local

## 9.1. Mục tiêu

Docker Compose dùng để dựng môi trường local nhất quán:
- PostgreSQL.
- Backend.
- Frontend.

Có thể bổ sung service khác khi thực sự cần. Không bắt buộc chạy Cloudinary trong Docker vì đây là dịch vụ cloud bên ngoài.

## 9.2. Cấu trúc

```text
portfolio/
├── backend/
├── frontend/
├── docs/
│   ├── Portfolio_SRS_v1.0.md
│   ├── Portfolio_DATABASE_DESIGN_v1.0.md
│   └── SOFTWARE_ARCHITECTURE_v1.0.md
├── docker-compose.yml
├── .env.example
└── .gitignore
```

## 9.3. Docker Compose mẫu

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: portfolio-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-portfolio_db}
      POSTGRES_USER: ${POSTGRES_USER:-portfolio}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-portfolio} -d ${POSTGRES_DB:-portfolio_db}"]
      interval: 5s
      timeout: 5s
      retries: 10

  backend:
    build:
      context: ./backend
    container_name: portfolio-backend
    restart: unless-stopped
    env_file:
      - ./backend/.env
    ports:
      - "5000:5000"
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - media_uploads:/app/uploads

  frontend:
    build:
      context: ./frontend
    container_name: portfolio-frontend
    restart: unless-stopped
    ports:
      - "5173:5173"
    depends_on:
      - backend

volumes:
  postgres_data:
  media_uploads:
```

Đây là cấu hình định hướng. Agent cần tạo Dockerfile phù hợp cho từng ứng dụng và điều chỉnh network, healthcheck, command, build mode theo package scripts thực tế.

## 9.4. Quy định Docker

- Không đưa secret vào Dockerfile.
- Không copy `.env` vào image.
- Database data phải nằm trong named volume.
- Local uploaded files phải nằm trong volume nếu dùng local storage.
- Không dùng `localhost` để Backend truy cập PostgreSQL từ container; dùng service name `postgres`.
- Production không nên dùng Vite dev server để phục vụ Frontend.
- Production nên build React thành static assets và phục vụ qua web server/CDN hoặc nền tảng hosting phù hợp.
- Có thể dùng multi-stage build để giảm kích thước image.

---

# 10. Quy ước code và chất lượng

## 10.1. TypeScript

- Bật strict mode.
- Tránh dùng `any`.
- Định nghĩa request/response types.
- Không dùng type của ORM làm API contract trực tiếp nếu cần che giấu field nội bộ.
- Tách DTO/response mapping khi cần.

## 10.2. Naming convention

| Thành phần | Quy ước | Ví dụ |
|---|---|---|
| File React component | PascalCase | `ProjectCard.tsx` |
| Component | PascalCase | `ProjectCard` |
| Hook | camelCase, prefix `use` | `useProjects` |
| Function | camelCase | `getProjectById` |
| Constant | UPPER_SNAKE_CASE | `MAX_IMAGE_SIZE` |
| Backend file | feature-name + role | `project.service.ts` |
| Database table | snake_case | `project_tags` |
| Database column | snake_case | `created_at` |
| API path | kebab-case | `/project-tags` |

## 10.3. Error handling

- Dùng custom application errors.
- Có global error handler.
- Không dùng `try/catch` lặp lại vô ích nếu đã có async error middleware phù hợp.
- Log lỗi nội bộ có request context.
- Response Client không tiết lộ stack trace, SQL, secret hoặc file system path.

## 10.4. Logging

- Dùng logger tập trung.
- Có mức `debug`, `info`, `warn`, `error`.
- Không log access code, password, session token, API secret.
- Không log nội dung file nhạy cảm.
- Production log cần có timestamp và context.

---

# 11. Testing

## 11.1. Backend

Tối thiểu cần:
- Unit test cho Service nghiệp vụ quan trọng.
- Integration test cho Repository/API.
- Test authentication và authorization.
- Test validation.
- Test Project–Tag many-to-many.
- Test upload media.
- Test quyền sở hữu Media.
- Test Draft/Published.

## 11.2. Frontend

Tối thiểu cần:
- Test component UI quan trọng.
- Test form validation.
- Test trạng thái loading/error/empty.
- Test Admin route protection.
- Test thao tác CRUD Project và Skill.
- Test Theme/Section settings.
- Test hiển thị video embed với provider được hỗ trợ.

## 11.3. End-to-end

Các luồng ưu tiên:
1. Owner đăng nhập.
2. Cập nhật Profile.
3. Thêm Skill và nhóm Skill.
4. Tạo Project.
5. Tạo Tag và gắn nhiều Tag vào một Project.
6. Upload ảnh cover và Gallery.
7. Thêm video URL ngoài.
8. Preview Portfolio.
9. Publish Project.
10. Kiểm tra Public Portfolio chỉ hiển thị nội dung Published.

---

# 12. Các route Frontend đề xuất

| Route | Khu vực | Quyền |
|---|---|---|
| `/` | Public Portfolio | Public |
| `/projects/:slug` | Project detail nếu có trang riêng | Public |
| `/admin/login` | Đăng nhập | Public |
| `/admin` | Dashboard | Owner |
| `/admin/profile` | Profile | Owner |
| `/admin/projects` | Quản lý dự án | Owner |
| `/admin/projects/new` | Tạo dự án | Owner |
| `/admin/projects/:id/edit` | Sửa dự án | Owner |
| `/admin/skills` | Quản lý kỹ năng | Owner |
| `/admin/media` | Media Library | Owner |
| `/admin/settings` | Giao diện và Theme | Owner |

Admin route phải được bảo vệ ở Frontend để cải thiện trải nghiệm và bắt buộc được bảo vệ ở Backend để bảo đảm an toàn.

---

# 13. Quy trình phát triển

1. Kiểm tra repository và tài liệu SRS/Database.
2. Khởi tạo Backend và Frontend.
3. Thiết lập TypeScript, lint, format và env validation.
4. Dựng PostgreSQL bằng Docker Compose.
5. Tạo Prisma schema và migration.
6. Xây dựng Authentication.
7. Xây dựng Profile và Media.
8. Xây dựng Skills, Projects, Tags.
9. Xây dựng Settings và Sections.
10. Xây dựng Public Portfolio.
11. Xây dựng Admin Dashboard.
12. Bổ sung test và seed data.
13. Hoàn thiện Docker build và hướng dẫn chạy local.

Mỗi giai đoạn phải chạy được và kiểm thử được trước khi chuyển sang giai đoạn tiếp theo. Không tạo toàn bộ code trong một lần mà không xác minh từng phần.

---

# 14. Chỉ thị bắt buộc cho Coding Agent

1. Đọc toàn bộ SRS, Database Design và Architecture Specification trước khi code.
2. Kiểm tra cấu trúc repository hiện có trước khi tạo hoặc ghi đè file.
3. Giữ đúng stack đã thống nhất: Node.js + Express + TypeScript, React + TypeScript, PostgreSQL, Prisma và Docker.
4. Backend tổ chức theo feature; mỗi feature tách validation, routes, controller, service và repository khi phù hợp.
5. Frontend tổ chức theo feature; component dùng chung nằm trong `components/ui`, layout dùng chung nằm trong `layouts`.
6. Public Portfolio và Admin Dashboard phải tách biệt.
7. Không đặt business logic trong React component hoặc Express route/controller.
8. Không hardcode secret, API key, Database URL hoặc môi trường triển khai.
9. Không đưa Backend secret vào biến `VITE_*`.
10. Tạo `.env.example`, Dockerfile và Docker Compose; không commit `.env`.
11. Dùng Storage Adapter để không phụ thuộc trực tiếp vào Cloudinary.
12. MVP upload ảnh; video ưu tiên external embed từ provider được hỗ trợ.
13. Không render iframe từ URL tùy ý.
14. Mọi API Admin phải xác thực và kiểm tra quyền sở hữu.
15. Không tự ý thay đổi Database Design hoặc quan hệ many-to-many.
16. Có migration, seed data và test.
17. Cập nhật README hướng dẫn cài đặt, cấu hình env, chạy Docker, migration và test.
18. Không tự ý bổ sung microservices, Redis, message broker hoặc hạ tầng phức tạp khi chưa có nhu cầu.
19. Không tự ý thêm tính năng ngoài SRS.
20. Nếu phát hiện xung đột giữa tài liệu, phải báo cáo điểm xung đột và đề xuất phương án trước khi triển khai phần bị ảnh hưởng.

---

# 15. Các quyết định kỹ thuật đã chốt cho MVP

| Hạng mục | Quyết định |
|---|---|
| Backend runtime | Node.js |
| Backend language | TypeScript |
| Backend framework | Express.js |
| Backend architecture | Modular Monolith + Feature-based |
| Frontend | React.js + TypeScript |
| Frontend build tool | Vite |
| Frontend architecture | Feature-based |
| Database | PostgreSQL |
| ORM | Prisma |
| API style | REST `/api/v1` |
| Validation | Zod |
| Server state | TanStack Query |
| Form | React Hook Form |
| Local environment | Docker Compose |
| Image storage | Local adapter khi dev; Cloudinary là provider đề xuất khi deploy |
| Video | External embed URL trong MVP |
| Authentication | Owner access code + server-managed session |
| Deployment | Chưa khóa nhà cung cấp |

**Kết thúc Software Architecture & Technical Conventions v1.0.**
