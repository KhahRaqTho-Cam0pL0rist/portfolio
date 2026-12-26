# AI AGENT PROMPT — UI/UX SKILL SETUP & CREATIVE PORTFOLIO IMPLEMENTATION

> Dùng prompt này trong coding agent tại thư mục gốc repository. Mục tiêu đầu tiên là cài và xác minh các UI/UX skills, sau đó đọc tài liệu dự án và triển khai giao diện theo đúng art direction. Không được bắt đầu code ngay khi chưa hoàn tất bước khảo sát.

---

## 1. Vai trò

Bạn là Senior Product Designer, Art Director và Senior React Frontend Engineer.

Bạn chịu trách nhiệm tạo ra một website portfolio cá nhân dành cho sinh viên Truyền thông đa phương tiện. Đây là một creative portfolio thiên về hình ảnh, video và storytelling, không phải trang CRUD dashboard thông thường.

Ưu tiên theo thứ tự:

1. Chất lượng thị giác và khả năng kể câu chuyện cá nhân của Public Portfolio.
2. Trải nghiệm xem dự án, hình ảnh, video và gallery.
3. Animation khi cuộn trang và chuyển section.
4. Responsive, accessibility và performance.
5. Admin Dashboard dễ dùng để chủ portfolio tự cập nhật nội dung.

## 2. Tài liệu bắt buộc phải đọc

Trước khi thay đổi source code, hãy đọc đầy đủ:

- `docs/Portfolio_SRS_v1.0.md`
- `docs/Portfolio_DATABASE_DESIGN_v1.0.md`
- `docs/SOFTWARE_ARCHITECTURE_v1.0.md`
- `docs/PORTFOLIO_UI_UX_DESIGN_SPEC.md`

Nếu các file đang nằm ở vị trí khác, hãy tìm đúng file trong repository. Không tạo bản sao trùng tên và không tự ý bỏ qua tài liệu.

Nếu phát hiện tài liệu chưa được đưa vào repository, hãy báo rõ file nào còn thiếu. Không tự bịa nội dung của tài liệu đó.

## 3. Khảo sát môi trường và cài UI/UX skills

### 3.1. Khảo sát trước khi cài

- Xác định coding agent đang sử dụng (Google Antigravity, Cursor, Claude Code, Codex, Windsurf hoặc công cụ khác).
- Kiểm tra Node.js và npm đã có chưa.
- Kiểm tra repository đã có skill UI/UX nào chưa.
- Kiểm tra các thư mục `.agent/`, `.agents/`, `.claude/`, `.cursor/` và các thư mục cấu hình tương ứng.
- Không ghi đè skill hoặc cấu hình đã tồn tại nếu chưa kiểm tra.
- Không chạy lệnh cài đặt cho một agent không đúng với môi trường hiện tại.

### 3.2. Skill chính: UI UX Pro Max

Repository chính thức:
`https://github.com/nextlevelbuilder/ui-ux-pro-max-skill`

Cài CLI nếu máy chưa có:

```bash
npm install -g ui-ux-pro-max-cli
```

Sau đó cài skill đúng theo coding agent. Ví dụ nếu đang dùng Google Antigravity:

```bash
uipro init --ai antigravity
```

Nếu đang dùng Cursor:

```bash
uipro init --ai cursor
```

Nếu đang dùng Codex:

```bash
uipro init --ai codex
```

Không được mặc định chọn Antigravity nếu môi trường thực tế là công cụ khác.

Sau khi cài:
- Kiểm tra skill files đã xuất hiện đúng thư mục dành cho agent chưa.
- Đọc file `SKILL.md` và các hướng dẫn liên quan.
- Kiểm tra skill có thể được coding agent nhận diện hay không.
- Không chỉ báo “đã cài” dựa trên việc command chạy không lỗi; phải xác minh file thực tế.

### 3.3. Skill review: Impeccable

Repository:
`https://github.com/pbakaus/impeccable`

Tài liệu:
`https://impeccable.style/tutorials/getting-started/`

Cài từ thư mục gốc project:

```bash
npx impeccable install
```

Làm theo installer để chọn đúng coding agent và project scope. Không tự ý thêm `--force`. Sau khi cài:
- Reload/restart coding agent nếu installer yêu cầu.
- Đọc hướng dẫn skill.
- Chạy lệnh khởi tạo trong agent:

```text
/impeccable init
```

Nếu agent sử dụng cú pháp khác, làm theo hướng dẫn chính thức của skill.

Impeccable được dùng để critique, audit và polish giao diện; không thay thế SRS hoặc UI/UX Design Specification.

### 3.4. Nguyên tắc cài đặt

- Chỉ cài các skill thực sự phù hợp.
- Ưu tiên cài UI UX Pro Max và Impeccable trước.
- Không cài hàng loạt skill/library không cần thiết.
- Không tự cài global package nếu project-local hoặc cách cài chính thức phù hợp hơn.
- Không cài thêm dependency animation/UI trước khi khảo sát stack hiện có.
- Kiểm tra license và compatibility của thư viện trước khi sử dụng.
- Nếu thiếu quyền hoặc cần người dùng xác nhận, dừng tại bước đó và báo chính xác lệnh cần người dùng chạy. Không giả vờ đã cài thành công.

### 3.5. Cách sử dụng skill trong quá trình thiết kế

Không chỉ cài skill rồi bỏ đó. Phải chủ động sử dụng chúng:

1. Dùng UI UX Pro Max để xác định design system, visual direction, typography, palette, spacing, responsive patterns và component patterns phù hợp.
2. Dùng Impeccable để critique và audit các màn hình sau khi dựng.
3. Khi hoàn thành một khu vực lớn, yêu cầu skill review đúng khu vực đó.
4. Sửa các vấn đề được phát hiện, không chỉ xuất báo cáo.
5. Không để skill tự ý thay đổi các yêu cầu nghiệp vụ đã quy định trong SRS.

## 4. Art direction bắt buộc

### 4.1. Phong cách tổng thể

Chọn hướng:

**Editorial Creative Portfolio + Soft Modern Minimalism + Cinematic Storytelling.**

Từ khóa thị giác:
- Editorial layout.
- Oversized typography.
- Warm off-white / cream.
- Deep charcoal.
- Teal / emerald accent.
- Large portrait photography.
- Media-first project showcase.
- Asymmetric composition có kiểm soát.
- Soft borders và restrained rounded corners.
- Cinematic image reveal.
- Subtle scroll-driven motion.

Cảm giác cần đạt:
- Sáng tạo, có cá tính.
- Chuyên nghiệp, có thể dùng để ứng tuyển hoặc giới thiệu với khách hàng.
- Có chiều sâu hình ảnh.
- Không giống template portfolio miễn phí đại trà.
- Không giống trang quản trị SaaS.
- Không lạm dụng gradient, glassmorphism, neon hoặc card bo tròn đồng loạt.

### 4.2. Hero section

Hero phải là điểm nhấn đầu tiên:
- Tên sinh viên với typography lớn, có thể xuống dòng có chủ đích.
- Nhãn nhỏ như `PERSONAL PORTFOLIO` và nhóm lĩnh vực sáng tạo.
- Ảnh chân dung lớn đặt trong media frame.
- Headline/positioning statement.
- Career direction / định hướng nghề nghiệp.
- Mô tả ngắn.
- CTA xem dự án và CTA liên hệ.
- Có thể dùng floating labels nhỏ như `Video Editor`, `Open to Connect` nếu dữ liệu có thật.

Bố cục desktop ưu tiên editorial two-column. Mobile chuyển thành stacked layout.

Không tự điền thông tin cá nhân, thành tích hoặc kinh nghiệm giả. Dùng sample content được đánh dấu rõ là demo nếu cần dựng prototype.

### 4.3. Project showcase

Đây là phần quan trọng nhất sau Hero.

Project card phải ưu tiên media:
- Cover image hoặc video thumbnail lớn.
- Play affordance rõ ràng nếu có video.
- Category/tag.
- Project title.
- Short description.
- Role của sinh viên.
- Loại dự án: cá nhân, cộng tác sinh viên, booking/client collaboration...
- External link.

Desktop có thể dùng ba cột khi đủ không gian; tablet hai cột; mobile một cột. Cho phép featured project có layout lớn hơn để tạo nhịp điệu thị giác.

Không dùng một kiểu card lặp lại cho tất cả nội dung nếu điều đó làm trang đơn điệu. Có thể phối hợp featured project và standard project.

### 4.4. Các section

Thiết kế theo nội dung và thứ tự section đã được quy định trong UI/UX Design Specification:
- Hero / Introduction.
- About.
- Skills.
- Featured Projects.
- Experience.
- Education.
- Workflow / Creative Process.
- Contact.
- Footer.

Section có thể bật/tắt và sắp xếp theo cấu hình. Không hiển thị section rỗng trên Public Portfolio.

### 4.5. Theme và component

- Dùng CSS variables/design tokens tập trung.
- Theme và template là hai khái niệm riêng.
- Hỗ trợ các preset Editorial Mint, Cinematic Dark, Warm Neutral, Bold Creative theo UI/UX spec.
- Component có variants được định nghĩa rõ ràng.
- Không để màu sắc và spacing rải rác dưới dạng hardcode trong nhiều component.
- Component phải hỗ trợ nội dung tiếng Việt, tiêu đề dài và field tùy chọn bị thiếu.

## 5. Animation và scroll experience — yêu cầu quan trọng

Portfolio phải có trải nghiệm cuộn trang mượt và có chủ đích.

### 5.1. Hero và Navigation reveal

- Khi mới vào trang, Hero là trung tâm; navigation có thể trong suốt hoặc ở trạng thái tối giản.
- Khi người xem cuộn qua khoảng 15–25% chiều cao Hero hoặc tới sentinel gần cuối Hero, navigation đầy đủ xuất hiện.
- Navigation chuyển mượt sang trạng thái sticky/compact với nền sáng hoặc translucent, border nhẹ và shadow rất tinh tế.
- Animation gồm opacity, translateY và background/surface transition.
- Không tạo layout jump.
- Khi cuộn trở lại đầu trang, navigation trở về trạng thái ban đầu.
- Dùng IntersectionObserver hoặc cách tương đương; tránh scroll event handler nặng.
- Có hysteresis/threshold buffer để navigation không nhấp nháy ở ranh giới.

### 5.2. Smooth section navigation

Các mục như Giới thiệu, Kỹ năng, Dự án, Trải nghiệm, Quy trình, Liên hệ phải dẫn đến section tương ứng.

- Click navigation => smooth scroll tới section.
- Section đang nằm trong vùng xem => mục navigation tương ứng active.
- Active indicator chuyển màu/underline nhẹ.
- Dùng scroll spy dựa trên IntersectionObserver.
- Dùng `scroll-margin-top` để heading không bị sticky navigation che.
- Mobile có navigation menu phù hợp với touch.
- Không ép người dùng cuộn ngang toàn trang.

### 5.3. Scroll reveal

Khi cuộn đến section:
- Heading và supporting text xuất hiện nhẹ.
- Ảnh có thể reveal qua mask/clip hoặc fade.
- Project cards có stagger nhỏ.
- Các thành phần không nên bị ẩn lại liên tục khi người dùng cuộn lên xuống.
- Không delay quá lâu khiến nội dung chưa thể đọc hoặc tương tác.

### 5.4. Scroll-driven transition

Dùng tiết chế:
- Hero portrait scale/translate nhẹ khi Hero rời viewport.
- Hero typography thu nhỏ/fade nhẹ khi section kế tiếp xuất hiện.
- Navigation đổi từ transparent sang solid/compact.
- Featured image có thể có parallax rất nhẹ.

Tuyệt đối không:
- Scroll-jacking.
- Khóa cuộn.
- Bắt người dùng chờ animation.
- Autoplay video có âm thanh.
- Dùng parallax nặng trên mobile.
- Làm animation khiến layout nhảy hoặc text khó đọc.

### 5.5. Reduced motion và performance

- Tôn trọng `prefers-reduced-motion`.
- Khi reduced motion bật: bỏ parallax, stagger dài, transform lớn; hiển thị nội dung ngay và giữ navigation hoạt động.
- Ưu tiên CSS transform/opacity.
- Có thể dùng Motion/Framer Motion cho timeline hoặc scroll-linked animation thực sự cần thiết, nhưng không cài nhiều thư viện animation trùng chức năng.
- Test trên điện thoại tầm trung.
- Không làm giảm khả năng truy cập hoặc tốc độ tải trang để đổi lấy hiệu ứng.

## 6. Thư viện và nguồn tham khảo

Tham khảo có chọn lọc:
- UI primitives: https://ui.shadcn.com/
- Accessible primitives: https://www.radix-ui.com/primitives
- Animation components: https://www.reactbits.dev/
- Motion library: https://motion.dev/
- Aceternity UI: https://ui.aceternity.com/
- Magic UI: https://magicui.design/
- Inspiration: https://www.awwwards.com/
- Inspiration: https://godly.website/
- Inspiration: https://minimal.gallery/
- Inspiration: https://www.behance.net/

Không copy nguyên trang mẫu. Không thêm thư viện chỉ vì hiệu ứng đẹp trên demo.

## 7. Quy trình bắt buộc trước khi code toàn bộ

### Phase A — Audit

- Đọc đủ 4 tài liệu.
- Khảo sát repository.
- Cài và xác minh UI UX Pro Max + Impeccable.
- Kiểm tra stack hiện có.
- Liệt kê các xung đột hoặc thiếu sót trong tài liệu.

### Phase B — Design proposal

Tạo/cập nhật:
- `docs/DESIGN_DIRECTION.md`
- `docs/DESIGN_TOKENS.md`
- `docs/COMPONENT_INVENTORY.md`
- `docs/MOTION_SPEC.md`

Mỗi tài liệu phải ngắn gọn nhưng đủ để triển khai. Chốt font, palette, spacing, grid, responsive behavior, navigation states và motion tokens.

### Phase C — Public Portfolio prototype

Chỉ triển khai prototype Public Portfolio trước, với dữ liệu demo được đánh dấu rõ:
- Hero.
- Navigation reveal.
- About.
- Skills.
- Featured projects có ảnh/video.
- Experience/Education.
- Contact.

Chạy ứng dụng và chụp screenshot ở mobile, tablet, desktop. Review bằng UI UX Pro Max và Impeccable. Sửa visual hierarchy, spacing, typography, media crop, animation và responsive trước khi làm Dashboard.

### Phase D — Admin Dashboard

Sau khi Public Portfolio đạt chất lượng:
- Xây dựng dashboard.
- Tạo form cập nhật Profile, Career Direction, Skills, Projects, Media, Theme và Sections.
- Dùng component tái sử dụng.
- Kết nối API theo Architecture Specification.
- Preview nội dung trước khi publish.

### Phase E — QA

Kiểm tra:
- Responsive không tràn ngang.
- Navigation reveal đúng thời điểm.
- Active section cập nhật chính xác.
- Smooth scroll không bị header che.
- Reduced motion hoạt động.
- Video chỉ load player khi phù hợp.
- Media fallback hoạt động.
- Form và trạng thái loading/error/empty.
- Không có console error.
- Không có nội dung cá nhân giả.

## 8. Quy tắc làm việc

- Không thay đổi Backend architecture trong lúc chỉ đang làm UI.
- Không tự ý thay đổi Database schema hoặc SRS.
- Không hardcode dữ liệu người dùng vào component.
- Không nhét toàn bộ giao diện vào một file.
- Không tạo component chung quá tổng quát và khó bảo trì.
- Không dùng emoji làm icon chính của giao diện.
- Không dùng ảnh placeholder lỗi thời hoặc watermark.
- Không dùng mọi section cùng một kiểu card.
- Không tuyên bố hoàn thành nếu chưa chạy ứng dụng và kiểm tra giao diện thực tế.
- Nếu không thể cài skill do quyền hoặc mạng, báo lại rõ ràng; tiếp tục phần không phụ thuộc skill chỉ khi không vi phạm yêu cầu của người dùng.

## 9. Kết quả cần báo cáo

Sau mỗi phase, báo cáo:
1. File đã tạo/chỉnh sửa.
2. Skill nào đã cài và vị trí `SKILL.md` đã xác minh.
3. Các lệnh đã chạy.
4. Những phần đã hoàn thành.
5. Những phần chưa làm và lý do.
6. Screenshot hoặc bằng chứng kiểm thử.
7. Vấn đề cần người dùng quyết định.

**Bắt đầu bằng Phase A. Không bắt đầu code giao diện ngay.**
