# Ngọc Linh Frontend

Next.js App Router, React, TypeScript, Tailwind CSS. Tổ chức theo feature tham khảo `luatvanich_fe`; styles trích xuất từ `../ngoclinh_ui/Quản trị lớp – MGTA.html`.

## Chạy dự án

Trang `/` là landing page public với phần chức năng chuyển từ `../ngoclinh_ui/ngoclinh-landing-v4.html`, không yêu cầu đăng nhập. Các preview và demo chạy trong bộ nhớ của trang, không gọi API nghiệp vụ, upload hay gửi chat thật. CTA đăng nhập dẫn tới `/login`; `/dashboard` và các trang workspace vẫn được bảo vệ. Bản xem thử `/home` đã được gỡ bỏ.

Khi triển khai, đặt `SITE_URL` thành origin public thực tế (ví dụ `https://ten-mien-cua-ban.vn`) trong môi trường build và chạy. Giá trị này dùng cho canonical, Open Graph/Twitter và sitemap chỉ chứa trang chủ. Khi chưa cấu hình, ứng dụng không tự tạo domain, canonical hoặc mục sitemap. Trang public cho phép index; các trang khác tiếp tục kế thừa `noindex` từ layout gốc. `robots.txt` cho phép crawler đọc metadata này.

Landing nằm ở `src/features/landing/`: nội dung section được render trên server; menu, các demo tài chính, pinboard và chat là các component client. CSS giới hạn trong `.landing`; font và ảnh được phục vụ cục bộ. Ảnh chia sẻ nằm tại `public/images/landing/share.png`.

Header đặt menu ở giữa trên desktop và khôi phục phiên qua `/auth/refresh` bằng cookie HttpOnly khi mở trực tiếp trang chủ. Nếu đã đăng nhập, header hiện avatar (hoặc chữ viết tắt khi chưa có ảnh/ảnh lỗi) và liên kết `/dashboard`; avatar dẫn tới `/profile`. Hồ sơ dùng chung React Query cache với workspace. Phiên hết hạn hoặc lỗi mạng không ngăn khách xem trang public; các demo vẫn không gọi API nghiệp vụ.

Section 16 có nút “Góp ý cho Admin Mèo”, gọi API thật `/feedback` khi người dùng xác nhận gửi. Khách nhập tên và email tùy chọn; người đã đăng nhập dùng danh tính tài khoản. Form giữ bản nháp khi lỗi và dùng lại `request_id` nếu thử lại cùng nội dung. Admin quản lý tại `/admin/feedback` qua menu “Góp ý & đề xuất”, có tìm kiếm, lọc, phân trang, trạng thái và ghi chú nội bộ. Khi nhận 409, admin có thể tải bản mới trước khi sửa tiếp. Backend cần migration `CreateFeedback1797336000000`.

Yêu cầu Node.js >= 20.9, npm.

```sh
npm ci
```

Copy `.env.example` thành `.env.local` và kiểm tra `NEXT_PUBLIC_API_URL` (mặc định `http://localhost:4000/api/v1`). Chỉ đặt cấu hình công khai trong biến `NEXT_PUBLIC_*`; Cloudinary và SMTP secret nằm ở backend.

```sh
npm run dev
```

- `http://localhost:3000/dev/ui`: bộ mẫu giao diện có tìm kiếm, lọc, phân trang, xác nhận xóa, điểm danh và form tương tác; không gọi backend. Toàn bộ dữ liệu là minh họa, thay đổi chỉ tồn tại trên trang. Route trả 404 trong production.
- `/login`, `/forgot-password`, `/reset-password`: màn hình tài khoản, sử dụng API backend.
- `/dashboard`, `/profile`, `/profile/password`: yêu cầu phiên đăng nhập hợp lệ.
- Các trang học sinh, lịch dạy, học phí, thanh toán, báo cáo, cài đặt và admin/users hiện là khung chờ triển khai. Dashboard chưa hiển thị thống kê nghiệp vụ.

Backend cần schema tài khoản trước khi có thể đăng nhập thật. Frontend không tạo migration, seed hay thay đổi database.

## Cấu trúc

```text
src/
  app/                 Route, layout, providers và trang lỗi
  components/ui/       Các thành phần giao diện cơ bản
  components/common/   Bảng, phân trang, trạng thái, xác nhận
  components/layout/   AppShell, thương hiệu, điều hướng responsive
  config/              Environment và danh sách điều hướng
  features/
    auth/              Đăng nhập, khôi phục/đổi mật khẩu, phiên
    users/             GET/PATCH users/me và hồ sơ
    media/             Service upload/xóa ảnh Cloudinary
    style-guide/       Mẫu giao diện development
  lib/                 HTTP, API client, QueryClient, xử lý lỗi
  styles/              Tokens, styles nền và chi tiết trang trí
  types/               Hợp đồng API dùng chung
test/
  unit/                Kiểm thử schema và vòng đời phiên
  e2e/                 Kiểm thử trình duyệt, API được mock
  fixtures/            Dữ liệu test
```

Page chỉ ghép component; feature chứa service, query, schema, types và component liên quan. Không truy cập API trực tiếp trong component giao diện dùng chung. Dữ liệu server nằm trong React Query; Zustand chỉ giữ trạng thái phiên và access token trong bộ nhớ.

## Styles nền sáng

Không có dark mode, theme provider hoặc nút chuyển theme. `color-scheme: light` giữ giao diện sáng ngay cả khi thiết bị đang dùng theme tối.

| Nguồn style                                           | File                         |
| ----------------------------------------------------- | ---------------------------- |
| Bảng màu, font, khoảng cách, viền, bo góc, bóng cứng  | `src/styles/tokens.css`      |
| Nền giấy ô ly 28px, typography, focus, reduced motion | `src/styles/base.css`        |
| Giấy vở, băng dính, sticky note, highlight chữ        | `src/styles/decorations.css` |
| Ánh xạ semantic token sang Tailwind                   | `src/app/globals.css`        |

Font Be Vietnam Pro (400/500/700/800) và Patrick Hand được self-host từ Fontsource, có subset tiếng Việt và Latin; không tải font từ Google khi chạy hoặc build.

Màu gốc: giấy `#fffdfc`, mực `#2d2540`, chữ phụ `#5d566e`, hồng `#e88ec6`, hồng đậm `#c9468f`, mint `#69dfe1`, vàng `#f6c964`, đỏ `#e63950`. Card trắng, viền 2px, bóng cứng 3–8px, nút bo 6px. Sidebar 268px trên desktop; dưới 901px chuyển menu có nút mở/đóng, bao gồm mục tài khoản. Form hai cột chuyển một cột dưới 601px. Bảng cuộn ngang trong vùng riêng.

Dùng token semantic (`bg-background`, `text-foreground`, `border-border`, `bg-primary`) và component dùng chung. Chi tiết giấy vở có thể giữ màu mực/giấy cố định theo mẫu gốc. Chỉ xoay nhẹ thành phần trang trí, không xoay bảng hay biểu mẫu nghiệp vụ.

## Phiên và API

- Base URL đã chứa `/api/v1`; endpoint feature dùng `/auth/login`, `/users/me`...
- Tên trường theo backend: `login_email`, `access_token`, `row_version`...
- Refresh token chỉ nằm trong cookie HttpOnly do backend cấp; HTTP client gửi `withCredentials: true`. Không có fallback refresh token trong body/header/localStorage.
- Refresh dùng chung một Promise trong mỗi tab. API 401 chỉ retry một lần; 403 không kích hoạt refresh. Lỗi mạng khi khởi tạo phiên có trạng thái thử lại riêng.
- Cookie backend hiện dùng SameSite=Lax. Local dùng cùng hostname `localhost` cho frontend/backend; triển khai dùng domain cùng site, cấu hình frontend origin được backend chấp nhận.
- Kết thúc phiên xóa token và toàn bộ query cache. Phản hồi refresh cũ không khôi phục phiên đã bị xóa.
- Profile thuộc feature users; cập nhật gửi `row_version`, hỗ trợ tải bản mới khi backend trả 409. Xóa điện thoại/email liên hệ bằng `null`.
- Link khôi phục mật khẩu dùng `/reset-password#token=...`; token được đọc vào bộ nhớ rồi xóa khỏi thanh địa chỉ. Không có luồng OTP.
- Hai role cố định: `admin`, `tutor`. Frontend điều khiển menu/trang; backend quyết định quyền và chủ sở hữu dữ liệu.
- Media service đã hỗ trợ `FormData` và xóa bằng key. Chưa gắn upload avatar vào profile vì API cập nhật profile hiện chưa nhận trường ảnh.

## Kiểm tra

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Toàn bộ test nằm trong `test/`. Browser test chạy dev server cổng 3100 và mock API, không kết nối DB, gửi email hoặc upload Cloudinary thật. Production build ẩn `/dev/ui`.
