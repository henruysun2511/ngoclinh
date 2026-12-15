# Góp ý & đề xuất

`POST /api/v1/feedback` nhận `request_id` (UUID v4), `category` (`FEATURE` hoặc `FEEDBACK`), `title` (3–120 ký tự), `content` (10–3000 ký tự). Khách cần `sender_name` (1–100 ký tự), có thể thêm `sender_email`. Khi có bearer token, phiên phải hợp lệ; tên/email/người gửi được lấy từ tài khoản đang hoạt động, không lấy danh tính từ form. Phản hồi public chỉ có `{ received: true }`.

Một `request_id` chỉ dành cho cùng nội dung và danh tính. Thử lại không tạo bản ghi trùng; dùng lại mã cho nội dung khác trả 409. Giới hạn 5 lần gửi mới/10 phút/IP dùng bảng `auth_rate_limits` hiện có và khóa đã băm. Không tin `X-Forwarded-For` trực tiếp; hệ thống triển khai cần cấu hình proxy đáng tin ở Express nếu có proxy. Honeypot `website` có nội dung sẽ nhận phản hồi chung nhưng không lưu góp ý.

Chỉ admin truy cập:

- `GET /api/v1/admin/feedback`: `q`, `category`, `status`, `page`, `page_size`; danh sách không trả nội dung dài/ghi chú.
- `GET /api/v1/admin/feedback/:id`: nội dung, thông tin liên hệ và ghi chú nội bộ.
- `PATCH /api/v1/admin/feedback/:id`: `status`, `admin_note` tùy chọn (tối đa 3000 ký tự), `row_version` bắt buộc. Xung đột phiên bản trả 409; không ghi đè thay đổi của admin khác.

Trạng thái: `NEW`, `REVIEWING`, `PLANNED`, `DONE`, `DECLINED`. Không có API public để đọc danh sách, ghi chú hoặc thông tin người gửi. Nội dung được lưu và hiển thị như văn bản thuần. Phiên bản này nhận nội dung chữ; phản hồi thành công xác nhận đã lưu, không gửi email hay tin nhắn ra ngoài.

Migration: `1797336000000-CreateFeedback.ts`. Áp dụng bằng `npm run migration:run` sau khi kiểm tra các migration đang chờ; không dùng synchronize.

Kiểm tra API/logic (không cần DB):

```sh
node node_modules/jest/bin/jest.js --runInBand test/unit/feedback-http.spec.ts test/unit/feedback-service.spec.ts
```

Kiểm tra PostgreSQL dùng cấu hình `ormconfig.ts`, sau migration. Đặt `FEEDBACK_DB_TEST=1` rồi chạy:

```sh
node node_modules/jest/bin/jest.js --runInBand --testMatch '**/test/integration/feedback-database.spec.ts'
```

Kiểm tra DB chạy trong transaction và luôn rollback toàn bộ góp ý/counters thử nghiệm.
