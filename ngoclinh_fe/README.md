# Ngọc Linh Frontend

Next.js App Router, React, TypeScript, Tailwind CSS. Tổ chức theo feature tham khảo `luatvanich_fe`; styles trích xuất từ `../ngoclinh_ui/Quản trị lớp – MGTA.html`.

## Chạy dự án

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
