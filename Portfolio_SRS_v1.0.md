# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## Hệ thống Portfolio cá nhân cho sinh viên Truyền thông đa phương tiện

| Thuộc tính | Giá trị |
|---|---|
| Tên dự án | Creative Student Portfolio |
| Phiên bản tài liệu | 1.0 (Amended v1.0.1 — `users.career_direction` traceability) |
| Trạng thái | Baseline yêu cầu cho MVP |
| Loại hệ thống | Public Portfolio Website + Personal Content Management |
| Người dùng sở hữu | Một sinh viên |
| Ngôn ngữ nội dung mặc định | Tiếng Việt |
| Nền tảng | Web Responsive |

---

# 1. GIỚI THIỆU

## 1.1. Mục đích tài liệu

Tài liệu này mô tả các yêu cầu chức năng, phi chức năng, dữ liệu và quy tắc nghiệp vụ của hệ thống Portfolio cá nhân dành cho một sinh viên ngành Truyền thông đa phương tiện.

Tài liệu được sử dụng làm cơ sở để:
- Phân tích và thiết kế hệ thống.
- Thiết kế UI/UX.
- Thiết kế kiến trúc Frontend, Backend và Database.
- Triển khai bởi Coding Agent hoặc nhóm phát triển.
- Xây dựng kế hoạch và test case kiểm thử.
- Đánh giá mức độ hoàn thành sản phẩm.

Tài liệu SRS tập trung vào **hệ thống cần làm gì và phải đáp ứng điều kiện nào**. Quy chuẩn hình ảnh, typography, màu sắc, animation và bố cục chi tiết được mô tả trong tài liệu UI/UX Design Specification riêng.

## 1.2. Bối cảnh và vấn đề

Sinh viên Truyền thông đa phương tiện thường có các sản phẩm học tập, dự án cá nhân, dự án cộng tác hoặc sản phẩm thực hiện cho thương hiệu. Các sản phẩm này có thể tồn tại dưới nhiều dạng như video, hình ảnh, bộ ảnh, đường dẫn lưu trữ hoặc trang giới thiệu dự án.

Một trang giới thiệu tĩnh khó đáp ứng nhu cầu cập nhật thường xuyên khi sinh viên:
- Có thêm dự án mới.
- Bổ sung kỹ năng hoặc kinh nghiệm.
- Thay đổi ảnh đại diện và thông tin cá nhân.
- Cập nhật liên kết sản phẩm.
- Muốn thay đổi màu sắc hoặc cách trình bày Portfolio.

Do đó, hệ thống cần kết hợp website Portfolio công khai với khu vực quản trị nội dung dành riêng cho chủ sở hữu.

## 1.3. Mục tiêu sản phẩm

- Cung cấp một địa chỉ Portfolio trực tuyến để sinh viên giới thiệu bản thân và năng lực chuyên môn.
- Trình bày dự án sáng tạo bằng hình ảnh, video, gallery và liên kết ngoài.
- Cho phép chủ sở hữu tự cập nhật nội dung mà không cần chỉnh sửa mã nguồn.
- Cho phép tùy chỉnh một số lựa chọn giao diện trong phạm vi template và component được hỗ trợ.
- Đảm bảo nội dung đã công khai được hiển thị nhất quán trên các thiết bị.
- Có cấu trúc đủ rõ ràng để có thể mở rộng thành hệ thống nhiều chủ sở hữu trong tương lai, nhưng không triển khai multi-user trong MVP.

## 1.4. Định nghĩa và thuật ngữ

| Thuật ngữ | Ý nghĩa |
|---|---|
| Portfolio | Hồ sơ năng lực trực tuyến của sinh viên |
| Visitor | Khách truy cập website công khai |
| Owner | Sinh viên sở hữu Portfolio |
| Dashboard | Khu vực quản trị nội dung |
| Section | Một khu vực nội dung trên trang Portfolio |
| Project | Một dự án/sản phẩm được giới thiệu |
| Media Asset | Tài nguyên hình ảnh, video hoặc liên kết media |
| Gallery | Bộ sưu tập nhiều hình ảnh/media của một dự án |
| Template | Bộ quy tắc bố cục và cách trình bày các Section |
| Theme | Bộ cấu hình màu sắc và các token giao diện |
| Draft | Nội dung nháp, chưa công khai |
| Published | Nội dung đã được công khai |
| UI/UX | Giao diện và trải nghiệm người dùng |

## 1.5. Đối tượng sử dụng

| Đối tượng | Mô tả | Quyền chính |
|---|---|---|
| Visitor | Nhà tuyển dụng, khách hàng, cộng tác viên hoặc người xem | Xem nội dung đã công khai và mở các liên kết được cung cấp |
| Owner | Một sinh viên sở hữu Portfolio | Đăng nhập và quản lý nội dung, media, template, theme và cấu hình hiển thị |

MVP chỉ có một Owner. Không có chức năng đăng ký tài khoản công khai, quản lý nhiều sinh viên hoặc phân quyền nhiều cấp.

---

# 2. PHẠM VI HỆ THỐNG

## 2.1. Các phân hệ

Hệ thống gồm hai phân hệ chính:

### A. Public Portfolio

Website công khai cho phép Visitor:
- Xem thông tin giới thiệu.
- Xem kỹ năng.
- Xem dự án và chi tiết dự án.
- Xem kinh nghiệm, học vấn và quy trình làm việc.
- Xem hình ảnh, video hoặc gallery của dự án.
- Truy cập các liên kết liên hệ và mạng xã hội.

### B. Owner Dashboard

Khu vực riêng cho Owner:
- Đăng nhập bằng mã truy cập.
- Quản lý thông tin cá nhân.
- Quản lý kỹ năng.
- Quản lý dự án.
- Quản lý hình ảnh và video/link media.
- Quản lý kinh nghiệm và học vấn.
- Quản lý quy trình làm việc.
- Quản lý các Section.
- Chọn template, theme và tùy chỉnh màu sắc được hỗ trợ.
- Xem trước và công khai thay đổi.

## 2.2. Các Section của Public Portfolio

Các Section dự kiến:

1. Header / Navigation.
2. Hero / Introduction.
3. About.
4. Skills.
5. Featured Projects.
6. Project Gallery / Project Listing.
7. Experience.
8. Education.
9. Workflow / Creative Process.
10. Awards / Certificates (tùy chọn).
11. Contact.
12. Footer.

Owner có thể bật/tắt các Section được hỗ trợ. Một Section không có nội dung công khai có thể được ẩn khỏi Public Portfolio.

## 2.3. Ngoài phạm vi MVP

- Đăng ký tài khoản công khai.
- Nhiều Owner hoặc multi-tenant.
- Quản trị viên độc lập và phân quyền nhiều cấp.
- Bình luận, đánh giá hoặc tương tác xã hội.
- Chat trực tuyến.
- Hệ thống tuyển dụng hoặc ứng tuyển.
- Thanh toán.
- Blog/CMS chuyên sâu.
- Phân tích lượt truy cập nâng cao.
- Website builder kéo-thả tự do.
- Tự động dựng hoặc chỉnh sửa video.
- Lưu trữ và phân phối video dung lượng lớn nếu chưa có hạ tầng xử lý phù hợp.

---

# 3. TỔNG QUAN NGHIỆP VỤ

## 3.1. Quy trình truy cập công khai

1. Visitor truy cập URL Portfolio.
2. Hệ thống tải cấu hình trang và nội dung đã Published.
3. Hệ thống hiển thị các Section đang được bật.
4. Visitor xem thông tin, kỹ năng và dự án.
5. Visitor mở chi tiết dự án hoặc media.
6. Visitor sử dụng liên kết liên hệ nếu có.

## 3.2. Quy trình quản trị

1. Owner truy cập route đăng nhập.
2. Owner nhập mã truy cập.
3. Backend xác thực mã.
4. Nếu hợp lệ, hệ thống tạo phiên xác thực.
5. Owner truy cập Dashboard.
6. Owner chọn phân hệ cần quản lý.
7. Owner thêm, sửa, xóa hoặc cập nhật trạng thái nội dung.
8. Hệ thống kiểm tra dữ liệu và lưu thay đổi.
9. Owner xem trước nội dung.
10. Owner công khai nội dung khi sẵn sàng.

## 3.3. Quy trình quản lý media dự án

1. Owner tạo hoặc chỉnh sửa Project.
2. Owner tải ảnh lên hoặc nhập URL media.
3. Hệ thống kiểm tra loại media và dữ liệu đầu vào.
4. Hệ thống lưu thông tin media và liên kết với Project.
5. Owner có thể sắp xếp thứ tự media.
6. Public Portfolio hiển thị media theo kiểu trình bày được hỗ trợ.
7. Visitor có thể xem ảnh, phát video hoặc mở liên kết ngoài.

---

# 4. YÊU CẦU CHỨC NĂNG

## 4.1. Truy cập và điều hướng

### FR-01: Truy cập Public Portfolio

- Hệ thống phải cung cấp một URL công khai để Visitor truy cập Portfolio.
- Visitor không cần đăng nhập để xem nội dung.
- Chỉ nội dung ở trạng thái Published mới được hiển thị công khai.
- Hệ thống phải hỗ trợ truy cập trực tiếp URL và tải lại trang.
- Các liên kết điều hướng đến Section phải dẫn đến đúng khu vực tương ứng.
- Nội dung không tồn tại phải được xử lý bằng trang hoặc trạng thái 404 phù hợp.

### FR-02: Điều hướng giữa các Section

- Header phải hiển thị các liên kết đến những Section đang được bật.
- Section bị tắt không được xuất hiện trong điều hướng công khai.
- Trên thiết bị di động, điều hướng phải có cách hiển thị phù hợp với màn hình nhỏ.
- Liên kết đến chi tiết Project phải mở đúng Project tương ứng.

## 4.2. Xác thực Owner

### FR-03: Truy cập trang đăng nhập

- Hệ thống phải có route đăng nhập riêng cho Owner.
- Người chưa xác thực khi truy cập route quản trị phải được chuyển đến trang đăng nhập.
- Trang đăng nhập cung cấp trường nhập mã truy cập và thao tác gửi mã.

### FR-04: Đăng nhập bằng mã truy cập

- Owner đăng nhập bằng mã truy cập được cấu hình trước.
- Backend phải xác thực mã; Frontend không được tự quyết định đăng nhập thành công.
- Mã truy cập không được lưu dưới dạng văn bản thuần trong Database hoặc mã nguồn Frontend.
- Khi mã hợp lệ, Backend tạo phiên xác thực và cho phép truy cập Dashboard.
- Khi mã không hợp lệ, hệ thống hiển thị thông báo phù hợp mà không tiết lộ thông tin nhạy cảm.
- Hệ thống phải giới hạn tần suất hoặc số lần thử đăng nhập để giảm nguy cơ dò mã.
- Phiên xác thực phải có thời hạn và có cơ chế hết hạn.

### FR-05: Bảo vệ chức năng quản trị

- Tất cả API tạo, đọc dữ liệu riêng tư, cập nhật và xóa nội dung quản trị phải yêu cầu xác thực.
- Việc ẩn route hoặc nút trên Frontend không được xem là biện pháp bảo vệ duy nhất.
- Backend phải kiểm tra phiên xác thực ở mỗi request quản trị.
- API công khai chỉ được trả về dữ liệu cần thiết để hiển thị Portfolio.
- Không được trả về mã truy cập, thông tin xác thực hoặc dữ liệu quản trị nhạy cảm qua API công khai.

### FR-06: Đăng xuất

- Owner có thể đăng xuất từ Dashboard.
- Hệ thống phải hủy hoặc vô hiệu hóa phiên xác thực.
- Sau khi đăng xuất, Owner không thể tiếp tục sử dụng API quản trị bằng phiên vừa bị hủy.
- Khi phiên hết hạn, hệ thống yêu cầu đăng nhập lại.

## 4.3. Quản lý thông tin cá nhân

### FR-07: Xem thông tin cá nhân

Public Portfolio hiển thị những thông tin cá nhân đã được Owner công khai, có thể gồm:
- Họ tên.
- Tên hiển thị.
- Ảnh đại diện.
- Ảnh chân dung hoặc ảnh Hero.
- Mô tả ngắn.
- Giới thiệu chi tiết.
- Trường đại học.
- Chuyên ngành.
- Năm học.
- Định hướng nghề nghiệp (`users.career_direction` — văn bản tự do, tách biệt với headline/biography/skills; chỉ hiển thị công khai khi Owner đã nhập và bật hiển thị công khai).
- Địa điểm (tùy chọn).
- Trạng thái sẵn sàng kết nối (tùy chọn).

### FR-08: Thêm và chỉnh sửa thông tin cá nhân

Owner có thể:
- Cập nhật các trường thông tin cá nhân.
- Thay đổi ảnh đại diện và ảnh Hero.
- Thay đổi mô tả ngắn và nội dung giới thiệu.
- Cập nhật trường, ngành học, năm học và định hướng nghề nghiệp (`users.career_direction`, văn bản tự do, kèm tùy chọn bật/tắt hiển thị công khai `show_career_direction`).
- Lưu thay đổi và xem trước nội dung.

### FR-09: Quản lý liên kết liên hệ

Owner có thể thêm, chỉnh sửa, xóa và bật/tắt các liên kết:
- Email.
- Số điện thoại (tùy chọn).
- Facebook.
- LinkedIn.
- Behance.
- Instagram.
- GitHub.
- Website cá nhân.
- Các liên kết khác do hệ thống hỗ trợ.

Chỉ liên kết được bật và công khai mới xuất hiện trên Public Portfolio.

## 4.4. Quản lý kỹ năng

### FR-10: Thêm kỹ năng

Owner có thể thêm kỹ năng với các thông tin:
- Tên kỹ năng.
- Nhóm kỹ năng.
- Mô tả ngắn (tùy chọn).
- Mức độ thành thạo hoặc nhãn tự mô tả (tùy chọn).
- Icon hoặc hình ảnh (tùy chọn).
- Thứ tự hiển thị.
- Trạng thái hiển thị.

Nhóm kỹ năng có thể gồm Video Editing, Filming, Photography, Graphic Design, Motion Graphics, Audio/Post-production, Creative Tools và Soft Skills. Đây là các nhóm gợi ý, Owner có thể điều chỉnh theo phạm vi hệ thống.

### FR-11: Chỉnh sửa và xóa kỹ năng

- Owner có thể cập nhật thông tin kỹ năng.
- Owner có thể xóa kỹ năng sau khi xác nhận.
- Owner có thể bật/tắt hiển thị kỹ năng.
- Owner có thể thay đổi thứ tự hiển thị.
- Kỹ năng bị ẩn hoặc chưa công khai không xuất hiện trên Public Portfolio.

### FR-12: Hiển thị kỹ năng

- Hệ thống hiển thị kỹ năng theo nhóm hoặc layout đã chọn.
- Hệ thống không tự tạo hoặc suy diễn kỹ năng của Owner.
- Nếu không có kỹ năng Published, Section Skills có thể được ẩn.

## 4.5. Quản lý dự án

### FR-13: Thêm dự án

Owner có thể tạo Project với các thông tin:

| Trường | Bắt buộc | Mô tả |
|---|---|---|
| Project Name | Có | Tên dự án |
| Slug | Có hoặc tự sinh | Định danh URL thân thiện |
| Short Description | Không | Mô tả ngắn |
| Full Description | Không | Mô tả chi tiết |
| Category | Không | Loại dự án |
| Participation Type | Không | Cá nhân, cộng tác nhóm, thương mại hoặc loại khác |
| Role | Không | Vai trò của Owner |
| Cover Media | Không | Ảnh/video đại diện |
| Gallery | Không | Danh sách media bổ sung |
| Tools | Không | Công cụ/phần mềm sử dụng |
| Start Date | Không | Thời gian bắt đầu |
| End Date | Không | Thời gian kết thúc |
| External URL | Không | Liên kết sản phẩm |
| Featured | Không | Đánh dấu nổi bật |
| Display Order | Không | Thứ tự hiển thị |
| Publication Status | Có | Draft hoặc Published |

### FR-14: Chỉnh sửa dự án

- Owner có thể cập nhật thông tin Project.
- Owner có thể thay ảnh bìa.
- Owner có thể thêm, xóa và sắp xếp media trong Gallery.
- Owner có thể cập nhật vai trò và loại hình tham gia.
- Owner có thể thay đổi liên kết ngoài.
- Owner có thể bật/tắt trạng thái Featured.
- Owner có thể thay đổi trạng thái công khai.

### FR-15: Xóa dự án

- Owner có thể xóa Project.
- Hệ thống phải yêu cầu xác nhận trước khi xóa.
- Project đã xóa không được hiển thị trên Public Portfolio.
- Việc xóa Project không được tự động xóa một Media Asset còn được nội dung khác sử dụng.

### FR-16: Danh sách dự án công khai

- Hệ thống hiển thị các Project ở trạng thái Published.
- Project Featured có thể được ưu tiên hiển thị.
- Project có thể được phân loại theo Category nếu dữ liệu có danh mục.
- Mỗi Project Card có thể hiển thị ảnh/video preview, tên, mô tả ngắn, category, role và liên kết phù hợp.
- Project không có ảnh/video vẫn phải có trạng thái hiển thị dự phòng hợp lý.
- Hệ thống không được hiển thị nội dung Draft cho Visitor.

### FR-17: Chi tiết dự án

- Visitor có thể mở chi tiết Project.
- Trang chi tiết có thể hiển thị mô tả, vai trò, loại hình tham gia, media, công cụ và liên kết ngoài nếu có dữ liệu.
- Project không tồn tại hoặc không Published phải được xử lý như nội dung không khả dụng đối với Visitor.
- Không tự tạo nội dung chi tiết khi Owner chưa cung cấp.

## 4.6. Quản lý Media

### FR-18: Tải hình ảnh lên

- Owner có thể tải hình ảnh lên để sử dụng làm avatar, Hero image, Project cover, Gallery hoặc tài nguyên hỗ trợ.
- Hệ thống hỗ trợ tối thiểu JPEG, JPG, PNG và WebP.
- Hệ thống phải kiểm tra định dạng và dung lượng file.
- Hệ thống phải tạo tên file an toàn, tránh ghi đè file không liên quan.
- Hệ thống phải hiển thị trạng thái upload thành công hoặc thất bại.
- Hệ thống phải hỗ trợ xem trước hình ảnh trước hoặc sau khi lưu.

### FR-19: Quản lý hình ảnh

- Owner có thể thay thế hình ảnh đang sử dụng.
- Owner có thể xóa hoặc gỡ liên kết hình ảnh khỏi nội dung.
- Owner có thể thêm nhiều ảnh vào Gallery của một Project.
- Owner có thể thay đổi thứ tự ảnh trong Gallery.
- Hệ thống cần cảnh báo nếu Owner xóa tài nguyên đang được nội dung Published sử dụng.
- Hệ thống không được làm hỏng nội dung khác đang tham chiếu đến cùng tài nguyên.

### FR-20: Quản lý video và liên kết media

- Owner có thể nhập URL video từ các nền tảng được hỗ trợ, tối thiểu xem xét YouTube và Vimeo.
- Owner có thể nhập liên kết ngoài như Google Drive hoặc website sản phẩm.
- Hệ thống phải kiểm tra URL theo quy tắc của từng loại liên kết.
- Hệ thống chỉ nhúng video khi URL và nền tảng hỗ trợ embedding.
- Nếu không thể nhúng, hệ thống phải cung cấp thumbnail hoặc liên kết mở bên ngoài nếu có.
- Không được mặc định mọi Google Drive share link đều có thể nhúng hoặc phát trực tiếp.
- Video trên Project Card phải sử dụng thumbnail/poster trước khi tải player.
- Không tự động phát video có âm thanh.
- Hệ thống phải có trạng thái dự phòng khi media không khả dụng.

### FR-21: Hiển thị media công khai

- Hệ thống phải hiển thị media đúng với loại tài nguyên.
- Hình ảnh phải giữ tỷ lệ hiển thị phù hợp, không bị kéo méo.
- Video phải có điều khiển phát/dừng phù hợp.
- Gallery phải hỗ trợ xem từng ảnh và điều hướng giữa các ảnh.
- Các thao tác media phải có thể sử dụng trên thiết bị cảm ứng và bằng bàn phím khi phù hợp.
- Media nằm ngoài vùng nhìn ban đầu nên được tải theo cơ chế tối ưu phù hợp.

## 4.7. Quản lý kinh nghiệm và học vấn

### FR-22: Quản lý kinh nghiệm

Owner có thể thêm, chỉnh sửa, xóa và sắp xếp các mục kinh nghiệm với thông tin:
- Vị trí hoặc vai trò.
- Tên tổ chức.
- Thời gian bắt đầu.
- Thời gian kết thúc hoặc trạng thái hiện tại.
- Mô tả.
- Thành tựu (tùy chọn).
- Hình ảnh/logo (tùy chọn).
- Trạng thái hiển thị.

### FR-23: Quản lý học vấn

Owner có thể thêm, chỉnh sửa, xóa và sắp xếp các mục học vấn với thông tin:
- Tên trường.
- Chuyên ngành.
- Thời gian học.
- Mô tả (tùy chọn).
- Thành tích hoặc chứng chỉ liên quan (tùy chọn).
- Trạng thái hiển thị.

### FR-24: Hiển thị kinh nghiệm và học vấn

- Hệ thống hiển thị các mục đã Published.
- Có thể trình bày theo Timeline hoặc layout được hỗ trợ.
- Các mục có thể được sắp xếp theo thời gian hoặc thứ tự do Owner thiết lập.
- Nếu không có dữ liệu công khai, Section tương ứng có thể được ẩn.

## 4.8. Quản lý quy trình làm việc

### FR-25: Quản lý Workflow

Owner có thể thêm, chỉnh sửa, xóa và sắp xếp các bước quy trình làm việc.

Mỗi bước có thể gồm:
- Tiêu đề.
- Mô tả.
- Icon hoặc hình ảnh (tùy chọn).
- Thứ tự.
- Trạng thái hiển thị.

Ví dụ về các bước như Research, Planning, Production, Editing và Delivery chỉ là dữ liệu minh họa, không phải dữ liệu mặc định bắt buộc.

## 4.9. Quản lý Section

### FR-26: Bật/tắt Section

- Owner có thể bật hoặc tắt các Section được hệ thống hỗ trợ.
- Section bị tắt không được hiển thị trên Public Portfolio.
- Section bị tắt không xuất hiện trong điều hướng công khai.
- Việc tắt Section không được xóa dữ liệu bên trong Section.

### FR-27: Sắp xếp Section

- Owner có thể thay đổi thứ tự các Section trong phạm vi bố cục được hỗ trợ.
- Thứ tự mới phải được lưu.
- Public Portfolio phải phản ánh thứ tự đã lưu.
- Hệ thống cần giới hạn các vị trí không hợp lệ nếu có quy tắc cấu trúc trang.

### FR-28: Tùy chỉnh nội dung Section

- Owner có thể chỉnh sửa tiêu đề, mô tả giới thiệu và một số nội dung hiển thị của Section.
- Không yêu cầu Owner chỉnh sửa mã nguồn để thay đổi nội dung.
- Hệ thống phải xử lý trường hợp tiêu đề hoặc mô tả tùy chọn bị bỏ trống.

## 4.10. Template và Theme

### FR-29: Chọn Template

- Hệ thống cung cấp tối thiểu ba Template hoàn chỉnh cho MVP:
  1. Editorial Mint.
  2. Cinematic Dark.
  3. Creative Grid.
- Owner có thể xem trước và chọn Template.
- Template quyết định bố cục tổng thể, cách trình bày Section và các biến thể component.
- Template không được làm thay đổi hoặc xóa dữ liệu Portfolio.
- Chỉ những Template đã được triển khai và kiểm thử mới được hiển thị như lựa chọn khả dụng.

### FR-30: Chọn Theme

- Hệ thống cung cấp các preset màu sắc.
- Owner có thể chọn preset và xem trước.
- Theme quản lý các token màu, độc lập với cấu trúc Template.
- Thay đổi Theme không được làm thay đổi nội dung Project, Skill hoặc Profile.

### FR-31: Tùy chỉnh màu sắc

Owner có thể tùy chỉnh các thuộc tính được hỗ trợ, gồm:
- Background.
- Surface / Card Background.
- Primary / Accent.
- Heading Text.
- Body Text.
- Muted Text.
- Border.

Hệ thống phải áp dụng màu nhất quán trên các component liên quan. Có thể cảnh báo khi cặp màu có độ tương phản không phù hợp.

### FR-32: Chọn biến thể Component

- Hệ thống có thể cung cấp một số biến thể bố cục cho Hero, Project Gallery, Skills, Experience và Contact.
- Owner chỉ được chọn các biến thể đã được thiết kế và triển khai hoàn chỉnh.
- Việc đổi biến thể không được làm mất dữ liệu.
- Nếu biến thể không tương thích với Template hiện tại, hệ thống phải xử lý theo quy tắc đã định nghĩa và thông báo rõ ràng.

## 4.11. Preview và xuất bản

### FR-33: Xem trước thay đổi

- Owner có thể xem trước nội dung và giao diện trước khi công khai.
- Preview phải phản ánh dữ liệu và cấu hình đang chỉnh sửa.
- Thay đổi chưa lưu hoặc chưa Published không được tự động hiển thị cho Visitor.
- Owner có thể chuyển đổi xem trước Desktop và Mobile nếu hệ thống hỗ trợ.

### FR-34: Lưu nội dung

- Owner có thể lưu nội dung chỉnh sửa.
- Hệ thống phải kiểm tra dữ liệu trước khi lưu.
- Hệ thống phải thông báo rõ kết quả thành công hoặc thất bại.
- Khi lưu thất bại, hệ thống không được thông báo thành công giả.
- Dữ liệu đã lưu phải có thể truy xuất lại.

### FR-35: Quản lý trạng thái Draft/Published

- Nội dung hỗ trợ trạng thái Draft và Published.
- Draft chỉ được truy cập trong khu vực quản trị hoặc Preview đã xác thực.
- Published mới được hiển thị trên Public Portfolio.
- Owner có thể chuyển nội dung từ Draft sang Published và ngược lại.
- Khi chuyển Published về Draft, nội dung đó phải ngừng xuất hiện công khai theo quy tắc của hệ thống.

## 4.12. Dashboard tổng quan

### FR-36: Dashboard Overview

Dashboard có thể hiển thị:
- Tổng số Project.
- Tổng số Skill.
- Số nội dung Draft và Published.
- Trạng thái cấu hình Portfolio.
- Các lối tắt đến phân hệ quản lý.

Các số liệu phải lấy từ dữ liệu thực tế, không dùng số liệu giả định khi vận hành.

---

# 5. ROUTE VÀ ĐIỀU HƯỚNG

## 5.1. Public Routes

| Route | Chức năng |
|---|---|
| `/` | Trang Portfolio chính |
| `/projects/:slug` | Chi tiết dự án |
| `*` | Trang 404 |

## 5.2. Authentication Routes

| Route | Chức năng |
|---|---|
| `/admin/login` | Đăng nhập Owner |

## 5.3. Management Routes

| Route | Chức năng |
|---|---|
| `/admin` | Dashboard tổng quan |
| `/admin/profile` | Quản lý thông tin cá nhân |
| `/admin/skills` | Quản lý kỹ năng |
| `/admin/projects` | Quản lý dự án |
| `/admin/projects/new` | Thêm dự án |
| `/admin/projects/:id/edit` | Chỉnh sửa dự án |
| `/admin/experience` | Quản lý kinh nghiệm |
| `/admin/education` | Quản lý học vấn |
| `/admin/workflow` | Quản lý quy trình |
| `/admin/media` | Quản lý Media Library |
| `/admin/sections` | Quản lý Section |
| `/admin/appearance` | Quản lý Template, Theme và biến thể |
| `/admin/settings` | Cài đặt hệ thống |

## 5.4. Quy tắc route

- Tất cả route `/admin/*` ngoại trừ `/admin/login` phải yêu cầu xác thực.
- Nếu chưa xác thực, hệ thống chuyển đến `/admin/login`.
- Sau đăng nhập thành công, hệ thống chuyển đến `/admin`.
- Sau đăng xuất, hệ thống chuyển về `/admin/login`.
- Backend phải bảo vệ API độc lập với cơ chế bảo vệ route Frontend.

---

# 6. QUY TẮC NGHIỆP VỤ

| Mã | Quy tắc |
|---|---|
| BR-01 | MVP chỉ có một Owner duy nhất. |
| BR-02 | Không hỗ trợ đăng ký tài khoản công khai. |
| BR-03 | Mọi thao tác thay đổi dữ liệu phải được xác thực ở Backend. |
| BR-04 | Visitor chỉ được xem nội dung Published. |
| BR-05 | Nội dung Draft không xuất hiện trong API công khai. |
| BR-06 | Project có thể có nhiều Media Asset. |
| BR-07 | Một Media Asset không được xóa vật lý nếu vẫn còn được nội dung khác tham chiếu, trừ khi có quy trình xác nhận phù hợp. |
| BR-08 | Project có thể không có video hoặc Gallery; các trường này là tùy chọn. |
| BR-09 | Không phải URL bên ngoài nào cũng hỗ trợ nhúng media. |
| BR-10 | Video không được tự động phát kèm âm thanh. |
| BR-11 | Thay đổi Template hoặc Theme không được làm mất dữ liệu nội dung. |
| BR-12 | Section bị tắt không làm mất dữ liệu đã nhập. |
| BR-13 | Chỉ các biến thể component đã triển khai mới được cung cấp cho Owner. |
| BR-14 | Thứ tự hiển thị phải được lưu và phản ánh nhất quán trên Public Portfolio. |
| BR-15 | Không tự tạo thông tin cá nhân, kỹ năng, vai trò, thành tích hoặc nội dung dự án chưa được Owner cung cấp. |
| BR-16 | Thông tin liên hệ chỉ được công khai khi Owner bật hiển thị. |
| BR-17 | Xóa Project không mặc nhiên đồng nghĩa xóa toàn bộ Media Asset liên quan nếu asset còn được sử dụng ở nơi khác. |
| BR-18 | Các route và API quản trị phải yêu cầu phiên xác thực còn hiệu lực. |
| BR-19 | Định hướng nghề nghiệp (`career_direction`) là thuộc tính văn bản tự do chuẩn hóa trên bảng `users` (nullable, không dùng enum đóng), tách biệt với `headline`, `biography` và `skills`; chỉ hiển thị trên Public Portfolio khi Owner đã nhập và bật hiển thị công khai (`show_career_direction = true`). |

---

# 7. YÊU CẦU DỮ LIỆU

## 7.1. Các nhóm dữ liệu chính

| Nhóm dữ liệu | Nội dung |
|---|---|
| Owner / Authentication | Cấu hình Owner và thông tin xác thực |
| Profile | Thông tin cá nhân |
| Social Links | Liên kết liên hệ và mạng xã hội |
| Skills | Danh sách kỹ năng |
| Skill Categories | Nhóm kỹ năng |
| Projects | Thông tin dự án |
| Project Media | Liên kết giữa Project và Media Asset |
| Media Assets | Metadata và vị trí lưu trữ media |
| Experiences | Kinh nghiệm |
| Educations | Học vấn |
| Workflow Steps | Các bước quy trình |
| Sections | Cấu hình Section |
| Templates | Danh sách Template hỗ trợ |
| Theme Settings | Cấu hình màu sắc |
| Component Settings | Biến thể component được chọn |
| Publication State | Trạng thái công khai của nội dung |

## 7.2. Yêu cầu tổ chức dữ liệu

- Các nhóm dữ liệu phải có cấu trúc rõ ràng và có thể quản lý độc lập.
- Project và Media Asset phải có quan hệ phù hợp để một Project có nhiều media.
- Các danh sách cần sắp xếp phải có thuộc tính thứ tự.
- Nội dung cần công khai phải có trạng thái Published/Draft.
- Cấu hình Template và Theme phải được tách khỏi dữ liệu nội dung.
- Media Asset cần lưu metadata cần thiết để xác định loại, nguồn, kích thước và nội dung liên quan.
- Không lưu mã truy cập dạng văn bản thuần.
- API công khai chỉ trả về các trường cần thiết cho việc hiển thị.

## 7.3. Dữ liệu mẫu

- Hệ thống có thể được khởi tạo với dữ liệu demo để phục vụ phát triển và kiểm thử.
- Dữ liệu demo phải được đánh dấu hoặc quản lý rõ ràng để có thể thay thế.
- Không được xem dữ liệu demo là thông tin thật của Owner.
- Không được đưa thành tích, dự án hoặc kỹ năng giả vào Portfolio công khai khi chưa được Owner xác nhận.

---

# 8. YÊU CẦU PHI CHỨC NĂNG

## 8.1. NFR-01: Hiệu năng

- Website cần có thời gian phản hồi phù hợp trên kết nối Internet thông thường.
- Hình ảnh cần được tối ưu kích thước và định dạng phù hợp.
- Media nằm ngoài vùng hiển thị ban đầu cần được tải trì hoãn khi phù hợp.
- Video player không được tải toàn bộ video chỉ để hiển thị thumbnail.
- Kích thước media cần được xác định trước để hạn chế layout shift.
- API chỉ nên trả về dữ liệu cần thiết cho từng chức năng.

## 8.2. NFR-02: Bảo mật

- API quản trị phải được xác thực và kiểm tra quyền ở Backend.
- Mã truy cập phải được lưu trữ an toàn, không lưu plain text.
- Có giới hạn thử đăng nhập.
- Phiên đăng nhập phải có thời hạn và có khả năng bị hủy.
- Cookie xác thực phải sử dụng các thuộc tính bảo mật phù hợp với môi trường triển khai.
- Kiểm tra dữ liệu đầu vào ở Backend.
- Kiểm tra file upload bằng loại nội dung thực tế và giới hạn dung lượng.
- Không để lộ thông tin xác thực hoặc dữ liệu nhạy cảm trong response công khai.
- Sử dụng HTTPS khi triển khai thực tế.

## 8.3. NFR-03: Khả năng sử dụng

- Visitor có thể xem Portfolio mà không cần hướng dẫn sử dụng.
- Dashboard phải giúp Owner quản lý nội dung mà không cần kiến thức lập trình.
- Form phải có label, trạng thái lỗi và thông báo kết quả rõ ràng.
- Các thao tác xóa phải có xác nhận.
- Các thao tác upload phải có trạng thái tiến trình hoặc kết quả.
- Preview phải giúp Owner kiểm tra nội dung trước khi công khai.

## 8.4. NFR-04: Responsive

Hệ thống phải hỗ trợ:
- Mobile: khoảng 360–430 px.
- Tablet: khoảng 768–1024 px.
- Desktop: khoảng 1280–1440 px.
- Wide Desktop: từ 1600 px trở lên.

Không được xuất hiện tràn ngang ngoài ý muốn. Nội dung, hình ảnh, video, gallery và Dashboard phải điều chỉnh phù hợp với kích thước màn hình.

## 8.5. NFR-05: Khả năng tương thích

Hỗ trợ các phiên bản hiện đại của:
- Google Chrome.
- Microsoft Edge.
- Mozilla Firefox.
- Safari.

## 8.6. NFR-06: Khả năng bảo trì

- Tách biệt phần hiển thị, xử lý nghiệp vụ và truy cập dữ liệu ở mức phù hợp.
- Các component có khả năng tái sử dụng.
- Không hardcode nội dung Portfolio trong component giao diện.
- Cấu hình Theme phải được quản lý tập trung.
- Có tài liệu hướng dẫn cài đặt, cấu hình và chạy hệ thống.
- Có thể bổ sung Template hoặc component variant mà không phải viết lại toàn bộ dữ liệu nội dung.

## 8.7. NFR-07: Accessibility

- Sử dụng cấu trúc heading hợp lý.
- Hình ảnh nội dung cần có alt text phù hợp.
- Các nút và liên kết cần có tên dễ hiểu.
- Có trạng thái focus khi điều hướng bằng bàn phím.
- Đảm bảo độ tương phản văn bản và thành phần điều khiển.
- Không chỉ dùng màu sắc để biểu đạt trạng thái.
- Tôn trọng thiết lập giảm chuyển động của hệ điều hành.
- Video và gallery cần có phương thức điều khiển phù hợp.

## 8.8. NFR-08: Độ tin cậy dữ liệu

- Hệ thống phải thông báo chính xác trạng thái lưu dữ liệu.
- Không được báo thành công nếu Backend chưa xác nhận lưu thành công.
- Khi cập nhật thất bại, dữ liệu đã lưu trước đó không được bị ghi đè bởi dữ liệu lỗi.
- Các thao tác xóa hoặc thay thế media cần tránh làm hỏng các nội dung khác đang tham chiếu.

---

# 9. YÊU CẦU GIAO DIỆN MỨC NGHIỆP VỤ

Tài liệu SRS không quy định pixel, font cụ thể, mã màu cuối cùng hoặc animation chi tiết. Các nội dung đó thuộc tài liệu UI/UX Design Specification.

Tuy nhiên, hệ thống phải đáp ứng các định hướng sau:

## 9.1. Public Portfolio

- Là website Portfolio sáng tạo dành cho sinh viên Truyền thông đa phương tiện.
- Có các Section giới thiệu, kỹ năng, dự án, kinh nghiệm và liên hệ.
- Dự án phải được trình bày theo hướng media-first.
- Project Card có thể chứa ảnh hoặc video preview.
- Hỗ trợ Gallery và liên kết media ngoài.
- Có nhiều Template và Theme được quản lý qua Dashboard.

## 9.2. Owner Dashboard

- Có điều hướng quản trị riêng.
- Có màn hình quản lý dữ liệu theo từng phân hệ.
- Có chức năng quản lý Media Library.
- Có Appearance Editor để chọn Template, Theme và biến thể component.
- Có Preview trước khi công khai.
- Các form phải phù hợp với người không chuyên về kỹ thuật.

---

# 10. TIÊU CHÍ NGHIỆM THU

Hệ thống được xem là đáp ứng phạm vi MVP khi thỏa các tiêu chí sau:

| ID | Tiêu chí nghiệm thu |
|---|---|
| AC-01 | Visitor truy cập được Public Portfolio mà không cần đăng nhập. |
| AC-02 | Public Portfolio chỉ hiển thị nội dung Published. |
| AC-03 | Owner đăng nhập được bằng mã truy cập hợp lệ. |
| AC-04 | Mã truy cập không được hardcode hoặc lưu plain text. |
| AC-05 | Người chưa xác thực không thể sử dụng API quản trị. |
| AC-06 | Owner có thể cập nhật Profile và ảnh đại diện. |
| AC-07 | Owner có thể thêm, sửa, xóa và sắp xếp Skill. |
| AC-08 | Owner có thể thêm, sửa, xóa và sắp xếp Project. |
| AC-09 | Project hỗ trợ ảnh bìa, nhiều ảnh Gallery và video/link media. |
| AC-10 | Project Card hiển thị media preview và thông tin dự án phù hợp. |
| AC-11 | Visitor mở được chi tiết Project đã Published. |
| AC-12 | Owner có thể quản lý Experience và Education. |
| AC-13 | Owner có thể quản lý Workflow Steps. |
| AC-14 | Owner có thể bật/tắt và sắp xếp các Section được hỗ trợ. |
| AC-15 | Owner có thể chọn ít nhất ba Template hoàn chỉnh. |
| AC-16 | Owner có thể chọn Theme preset và tùy chỉnh các màu được hỗ trợ. |
| AC-17 | Thay đổi Template/Theme không làm mất dữ liệu nội dung. |
| AC-18 | Owner có thể Preview trước khi công khai. |
| AC-19 | Draft không xuất hiện trên Public Portfolio. |
| AC-20 | Website hiển thị phù hợp trên Mobile, Tablet và Desktop. |
| AC-21 | Hệ thống xử lý lỗi upload, URL media và dữ liệu đầu vào phù hợp. |
| AC-22 | Hệ thống không tự tạo thông tin cá nhân hoặc thành tích chưa được Owner cung cấp. |
| AC-23 | Owner có thể đọc/cập nhật định hướng nghề nghiệp tự do lưu tại `users.career_direction` qua API Profile và form Admin Profile; Public Portfolio chỉ hiển thị khi Owner đã nhập và bật hiển thị công khai. |

---

# 11. PHÂN GIAI ĐOẠN PHÁT TRIỂN

## Phase 1: Public Portfolio Foundation

- Xây dựng cấu trúc Public Portfolio.
- Header và Navigation.
- Hero và About.
- Skills.
- Featured Projects.
- Project Detail / Gallery.
- Experience và Education.
- Workflow.
- Contact.
- Responsive.

## Phase 2: Backend và Content Management

- Thiết lập dữ liệu và API.
- Xác thực Owner bằng mã truy cập.
- Dashboard.
- CRUD Profile.
- CRUD Skills.
- CRUD Projects.
- CRUD Experience và Education.
- CRUD Workflow.
- Upload và quản lý Media.

## Phase 3: Customization

- Quản lý Section.
- Template selection.
- Theme presets.
- Custom colors.
- Component variants.
- Preview.
- Draft/Published workflow.

## Phase 4: Quality and Release

- Kiểm thử API.
- Kiểm thử xác thực và bảo mật.
- Kiểm thử upload và media.
- Kiểm thử responsive.
- Kiểm thử luồng quản trị.
- Tối ưu hiệu năng.
- Hoàn thiện tài liệu triển khai.

Các Phase có thể điều chỉnh thứ tự triển khai kỹ thuật, nhưng không được bỏ qua yêu cầu nghiệm thu của MVP.

---

# 12. CHỈ THỊ DÀNH CHO CODING AGENT

Coding Agent phải tuân thủ các nguyên tắc sau:

1. Đọc toàn bộ SRS trước khi phân tích hoặc triển khai.
2. Sử dụng SRS làm nguồn yêu cầu nghiệp vụ chính.
3. Không tự ý loại bỏ hoặc thay đổi yêu cầu đã nêu.
4. Không tự suy diễn thông tin cá nhân, kỹ năng, dự án hoặc thành tích của Owner.
5. Không hardcode nội dung Portfolio trong các component giao diện.
6. Phân biệt rõ Public Portfolio và Owner Dashboard.
7. Mọi thao tác quản trị phải được bảo vệ ở Backend.
8. Thiết kế Media Asset như một nhóm dữ liệu có quản lý, không chỉ là file input đơn giản.
9. Phân biệt Template, Theme và nội dung Portfolio.
10. Không triển khai website builder kéo-thả tự do trong MVP.
11. Không triển khai multi-user trong MVP.
12. Không tự quyết định công nghệ khi chưa kiểm tra repository và ràng buộc dự án.
13. Nếu có yêu cầu chưa rõ hoặc mâu thuẫn, phải ghi nhận thành câu hỏi cần xác nhận thay vì tự đặt ra nghiệp vụ.
14. Tạo dữ liệu demo có thể thay thế và không được công khai như dữ liệu thật khi chưa được Owner xác nhận.
15. Cập nhật tài liệu khi có thay đổi yêu cầu được xác nhận.
16. Chia nhỏ công việc, kiểm thử từng phân hệ và báo cáo các yêu cầu chưa hoàn thành.

## 12.1. Tài liệu liên quan

Các tài liệu sau được quản lý riêng và bổ sung cho SRS:

- `docs/UI_UX_DESIGN_SPEC.md`: Art direction, design tokens, component, layout, responsive và motion.
- `docs/ARCHITECTURE.md`: Kiến trúc hệ thống và quyết định công nghệ.
- `docs/DATABASE_DESIGN.md`: Mô hình dữ liệu và quan hệ.
- `docs/API_SPECIFICATION.md`: Đặc tả API.
- `docs/TEST_PLAN.md`: Kế hoạch kiểm thử.
- `AGENTS.md`: Quy tắc làm việc và chỉ thị dành cho Coding Agent.

SRS là baseline yêu cầu sản phẩm. Các tài liệu triển khai không được tự ý làm thay đổi phạm vi nghiệp vụ nếu chưa có xác nhận.

---

**Kết thúc tài liệu SRS phiên bản 1.0.**
