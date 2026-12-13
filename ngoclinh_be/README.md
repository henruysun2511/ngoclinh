# Ngọc Linh Backend

NestJS 10, TypeORM, PostgreSQL. Base URL `/api/v1`; Swagger `/api/docs` trong development/staging.

## Trạng thái

Đã viết module tài khoản và xác thực. Migration và seed đang hoãn theo yêu cầu; không bật `synchronize` và không tự chạy migration. API nghiệp vụ cần schema tương ứng trước khi sử dụng DB thật.

Entity hiện có: `users`, `auth_sessions`, `password_reset_tokens` và bảng kỹ thuật `auth_rate_limits` chia sẻ bộ đếm giới hạn yêu cầu giữa các instance. Khi tiếp tục phần DB cần bổ sung migration, ràng buộc và kiểm thử PostgreSQL.

## Quy ước code

Tham khảo `luatvanich_be` và `luatvanich_docs/rules/huong-dan-viet-module-backend.md`, điều chỉnh cho schema Ngọc Linh:

- `controllers/`: nhận DTO, gọi service, đặt cookie và trả response; không truy vấn DB.
- `services/`: nghiệp vụ và transaction; không truy vấn TypeORM/SQL trực tiếp.
- `repositories/`: wrapper `@InjectRepository`, hỗ trợ `EntityManager` cho transaction.
- `dto/request/`, `dto/response/`: tách đầu vào/đầu ra, validator tiếng Việt và Swagger.
- `mapper/`: chuyển entity sang DTO bằng danh sách trường cho phép.
- `constants/`, `exceptions/`: mã lỗi tập trung, lỗi nghiệp vụ kế thừa `AppError`.
- Route khai báo version tường minh; tên trường `snake_case` theo thiết kế Ngọc Linh.
- Profile dùng DTO chuyên biệt vì không có API tạo tài khoản công khai; không kế thừa DTO xác thực.
- Entity tài khoản/phiên giữ đúng trường nghiệp vụ, không thêm soft delete hoặc trường CMS.

Response JSON thành công: `{success,statusCode,message,data,timestamp}`. Endpoint `204` không có body. Lỗi: `{code,message,field_errors?,details?}`.

## API

| Method | Endpoint | Request | Kết quả |
|---|---|---|---|
| POST | `/auth/login` | `login_email`, `password` | 200; access token và profile trong `data`, refresh cookie |
| POST | `/auth/refresh` | Refresh cookie | 200; xoay refresh token, cấp access token mới |
| POST | `/auth/logout` | Bearer token | 204; thu hồi phiên hiện tại |
| GET | `/users/me` | Bearer token | 200; profile trong `data` |
| PATCH | `/users/me` | `full_name?`, `phone?`, `contact_email?`, `row_version` | 200; profile và phiên bản mới |
| POST | `/auth/password/change` | `current_password`, `new_password`, `confirm_password` | 204; thu hồi tất cả phiên |
| POST | `/auth/password/forgot` | `login_email` | 202; thông báo chung |
| POST | `/auth/password/reset` | `token`, `new_password`, `confirm_password` | 204; tiêu thụ token và thu hồi tất cả phiên |

Endpoint trong bảng có tiền tố `/api/v1`. API upload/xóa ảnh và quản trị tài khoản được mô tả trong tài liệu module tương ứng. Chưa có đăng ký công khai hoặc đổi email đăng nhập.

## Phiên và mật khẩu

- Mặc định: access token 15 phút, phiên 7 ngày, reset token 15 phút. Cấu hình thời hạn bằng `s/m/h/d` trong `.env.example`.
- JWT gắn `sub` và `sid`; mỗi request kiểm tra phiên và tài khoản trong DB. Đăng xuất hoặc tài khoản bị khóa làm token cũ bị từ chối.
- Refresh token chỉ vào cookie `ngoclinh_refresh`: `HttpOnly`, `SameSite=Lax`, path `/api/v1/auth`, `Secure` ở staging/production. Không trả refresh token trong JSON.
- DB chỉ lưu hash refresh/reset token. Refresh giữ nguyên hạn tuyệt đối của phiên; frontend phải tuần tự hóa yêu cầu refresh và dùng `credentials: 'include'`.
- Cookie yêu cầu frontend/API cùng site. Khai báo chính xác origin frontend trong `CORS_ORIGINS`; auth guard kiểm tra Origin bổ sung.
- Đổi/khôi phục mật khẩu thu hồi toàn bộ phiên và reset token còn hiệu lực trong cùng transaction. Khóa user trước, sau đó đọc/ghi phiên hoặc reset token.
- Mật khẩu mới có ít nhất 8 ký tự, tối đa 72 byte UTF-8, bcrypt cost 12. Giữ nguyên khoảng trắng. Đăng nhập/mật khẩu hiện tại giới hạn 72 byte để tránh bcrypt cắt đầu vào.
- Profile lấy chủ sở hữu từ JWT; chỉ sửa trường cho phép. `null` xóa điện thoại/email liên hệ. Cập nhật kiểm tra và tăng `row_version` trong một câu UPDATE, xung đột trả 409.

## Email khôi phục

Cấu hình SMTP theo `.env.example`. Staging/production yêu cầu `MAIL_USER` và `MAIL_PASS`. Thiếu transport hoặc SMTP lỗi không được coi là gửi thành công; reset token tương ứng bị vô hiệu.

Email gửi tới `login_email`. Liên kết: `FRONTEND_URL/reset-password#token=...`. Frontend đọc token từ fragment, xóa fragment trên thanh địa chỉ rồi gửi token trong body API reset. Fragment tránh đưa token vào access log/referrer. Không ghi token hoặc nội dung email vào log.

Forgot trả thông báo chung cho email tồn tại/không tồn tại. Gửi email hiện đồng bộ, có timeout SMTP; chưa có hàng đợi gửi lại và chưa bảo đảm thời gian phản hồi giống nhau. Cần kiểm chứng gửi/nhận thật và cấu hình miền gửi trước triển khai.

## Giới hạn yêu cầu

Bộ đếm PostgreSQL trong `auth_rate_limits`, khóa băm theo scope/email/IP. Chính sách ở `auth/constants/auth.constant.ts`:

- Login: 30 yêu cầu/IP và 10 yêu cầu/email trong 15 phút.
- Refresh: 60 yêu cầu/IP/phút.
- Đổi mật khẩu: 5 yêu cầu/tài khoản trong 15 phút.
- Forgot: 10 yêu cầu/IP trong 15 phút, một email/phút mỗi địa chỉ. Giới hạn theo email trả thông báo chung.
- Reset: 10 yêu cầu/IP trong 15 phút.

Bộ đếm hết hạn được dọn mỗi phút. Khi chạy sau reverse proxy, cấu hình proxy tin cậy đúng topology để giới hạn IP hoạt động; không tin trực tiếp `X-Forwarded-For` của client.

## Kiểm tra code không cần DB

```sh
npm run build
npm test
npm run test:e2e
```

Unit test kiểm tra quy tắc xác thực, profile và validation. HTTP test khởi tạo module Nest, guard/strategy/service thật, thay persistence và SMTP bằng mock; không kết nối DB hoặc gửi email.

Chưa kiểm chứng SQL, migration, rollback và thao tác đồng thời trên PostgreSQL thật. Build loại test khỏi artifact production.

## Module CRUD mẫu

Xem [Products — CRUD, filter, sort, pagination](src/modules/products/README.md) để dùng làm mẫu cho module mới. Module được đăng ký trong AppModule, dùng schema products riêng; chưa tạo/chạy migration.

## Ghi chú vận hành sau rà soát

- Docker build bỏ qua `node_modules`, artifact và `.env` của máy host bằng `.dockerignore`. Docker Compose yêu cầu JWT_SECRET, DB_PASS và S3_SECRET_KEY tường minh; staging/production từ chối secret mẫu trong tài liệu.
- CORS và guard Origin của Auth dùng chung một chính sách; localhost/127.0.0.1 ở cổng khác được phép trong development. Header refresh-token cũ đã bỏ vì refresh chỉ dùng cookie.
- `GET /api/v1/health` trả 503 nếu truy vấn DB lỗi. Đây là kiểm tra readiness có phụ thuộc DB.
- DB_SSL được cấu hình tường minh và giống nhau ở runtime/TypeORM CLI. Khi bật SSL sẽ xác minh chứng chỉ; không tự suy đoán từ hostname hoặc tắt xác minh TLS.
- Storage không trả upload/URL giả khi thiếu Cloudinary credentials. Lỗi quyền/kết nối S3 hoặc tạo bucket thất bại được báo ra; chỉ tạo bucket khi lỗi thực sự là không tồn tại. Thao tác Cloudinary private dùng delivery type authenticated.
- TypeScript kiểm tra cả import/biến và tham số không dùng bằng noUnusedLocals/noUnusedParameters.

Phân quyền admin/tutor đã được triển khai. Role lấy từ DB, API admin có kiểm tra quyền và API tutor có điều kiện chủ sở hữu. Seeder bootstrap admin đã được viết nhưng chưa chạy. SMTP hiện gửi đồng bộ, chưa có hàng đợi gửi lại; cần kiểm chứng DB, storage, SMTP và Docker thật khi triển khai.

## Phân quyền admin/tutor

Xem [thiết kế và API quản trị tài khoản](src/modules/users/README.md). Cần bổ sung schema users.role khi tiếp tục phần database; hiện chưa tạo/chạy migration hoặc seed.

## Tổ chức kiểm thử

Toàn bộ file kiểm thử nằm trong `test/`, không đặt cùng mã nguồn:

```text
test/
  unit/
    common/
    config/
    infrastructures/
    modules/
      auth/
      products/
      users/
    health.controller.spec.ts
  e2e/
    auth.e2e-spec.ts
    authorization.e2e-spec.ts
    products.e2e-spec.ts
  jest-e2e.json
```

`test/unit` giữ cấu trúc tương ứng `src`. Test import mã nguồn qua alias `@/`. `npm test` chạy unit test; `npm run test:e2e` chạy HTTP test. Coverage chỉ thu thập mã nguồn trong src. TypeScript kiểm tra cả test, còn build production loại toàn bộ thư mục test.

## Upload và xóa ảnh

Xem [Media — ảnh Cloudinary](src/modules/media/README.md). Hai API `POST /api/v1/media/upload` và `DELETE /api/v1/media?key=...` yêu cầu đăng nhập; mỗi tài khoản chỉ xóa ảnh trong thư mục của mình. Không cần bảng hoặc migration mới.
