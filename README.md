# Portfolio — Camera Operator & Colorist (GitHub Pages)

Mẫu portfolio tĩnh chuẩn HTML / CSS / JavaScript thuần (không cần cài Node.js hay build step), sẵn sàng đưa thẳng lên **GitHub Pages** để gửi nhà tuyển dụng.

## Tone màu & Điểm nhấn
- **Màu chủ đạo**: Trắng ngọc trai (`#FAF8FC`), tím hoàng gia (`#3A165E`) và điểm nhấn đen obsidian tinh tế (`#15101C`).
- **Bố cục chuẩn xin việc**:
  1. **Mở đầu (Hero)**: Ảnh chân dung, tên, tiểu sử ngắn gọn và làm nổi bật 2 vai trò **Camera Operator & Colorist**.
  2. **Điểm nhấn vai trò**: Phân tách rõ năng lực On-Set (Quay phim) và Post-Production (Chỉnh màu).
  3. **Color Grading Lab**: Thanh trượt so sánh **Before (S-Log3 Flat) / After (Graded Rec.709)** tương tác bằng chuột, cảm ứng hoặc bàn phím.
  4. **Hành trình từng năm học**: Lọc theo `Năm 1 → Năm 4` và theo vai trò (`Cam Operator` / `Colorist`). Nhấn vào từng tác phẩm để mở cửa sổ xem chi tiết thông số kỹ thuật & video.
  5. **Thiết bị & Kỹ năng**: Bảng tổng hợp body máy, ống kính, phụ kiện set và pipeline DaVinci Resolve.
  6. **Liên hệ & Tuyển dụng**: Nút sao chép email 1 chạm, link CV PDF, Showreel và form soạn email nhanh.

## Cấu trúc thư mục
```text
portfolio/
├── index.html          # File mã nguồn chính (HTML + CSS + JS)
├── .nojekyll           # Tắt Jekyll để GitHub Pages load nhanh và không bỏ sót file
├── README.md           # Hướng dẫn sử dụng & đưa lên GitHub
└── assets/             # Hình ảnh demo (hãy thay bằng ảnh thật của bạn)
    ├── hero-portrait.jpg
    ├── proj-y1-study.jpg
    ├── proj-y1-morning.jpg
    ├── proj-y2-pottery.jpg
    ├── proj-y2-mv.jpg
    ├── proj-y3-perfume.jpg
    ├── grade-mv-before.jpg / grade-mv-after.jpg
    ├── grade-perfume-before.jpg / grade-perfume-after.jpg
    └── grade-pottery-before.jpg / grade-pottery-after.jpg
```

## Cách chỉnh sửa thông tin cá nhân (chỉ mất 2–5 phút)
Mở file `index.html`, kéo xuống gần cuối tìm biến `const PORTFOLIO_DATA = { ... }`:
1. **Thông tin cá nhân**: Sửa `nameFirst`, `nameLast`, `bio`, `email`, `phone`, `socials`.
2. **File CV PDF**: Đặt file `cv.pdf` cạnh `index.html` rồi sửa `cvUrl: 'cv.pdf'` (hoặc dán link Google Drive chia sẻ công khai).
3. **Nhúng video Showreel / Dự án**: Dán đường dẫn embed YouTube (`https://www.youtube.com/embed/MA_VIDEO`) hoặc Vimeo (`https://player.vimeo.com/video/MA_VIDEO`) vào `embedUrl` / `videoEmbedUrl`.
4. **Thay ảnh thật**: Giữ nguyên tên file trong thư mục `assets/` (khuyến nghị tỉ lệ `3:4` cho `hero-portrait.jpg` và `16:9` cho các ảnh sản phẩm/so sánh màu) để không cần sửa đường dẫn.
5. **Thêm/bớt dự án**: Copy 1 khối object trong mảng `projects` và đổi `yearId` (`nam-1`, `nam-2`, `nam-3`, `nam-4`), `roleKey` (`cam`, `colorist`, hoặc `both`).

## Cách đưa lên GitHub Pages làm web xin việc
1. Đăng nhập GitHub → tạo **Repository mới**, ví dụ tên là `portfolio` (hoặc `<ten-user>.github.io` để có link ngắn gọn đẹp nhất), chọn chế độ **Public**.
2. Upload toàn bộ file `index.html`, `.nojekyll` và thư mục `assets/` vào nhánh `main`.
3. Vào **Settings → Pages** của repository:
   - Mục **Source**: chọn `Deploy from a branch`.
   - Mục **Branch**: chọn `main` / `/ (root)` → nhấn **Save**.
4. Chờ khoảng 30–60 giây, GitHub sẽ cung cấp đường dẫn web chính thức dạng:
   - `https://<ten-user>.github.io/portfolio/`
   - (hoặc `https://<ten-user>.github.io/` nếu đặt tên repo là `<ten-user>.github.io`).
5. Dán link đó vào CV PDF, email ứng tuyển và chữ ký LinkedIn/Behance!
