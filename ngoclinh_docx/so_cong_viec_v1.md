# Sổ công việc V1.0 — tài liệu triển khai

## Phạm vi

Đã triển khai nhóm FR-TSK-001–011, 013–015 và 017: quản lý công việc cá nhân, checklist, Kanban, danh sách, Hôm nay, nhắc trong ứng dụng và liên kết học sinh/buổi học. Lịch sử được ghi ngay trong các giao dịch và có trang xem phân trang trong dialog chi tiết.

Việc lặp, tự sinh theo nghiệp vụ, lịch công việc, thống kê nâng cao, lưu trữ/khôi phục và sao chép tiếp tục thuộc V1.1/V1.2 của `ke_hoach_so_cong_viec.md`. Chưa triển khai danh mục tùy chỉnh, đính kèm hoặc Dark Mode.

## Cấu trúc

- Backend: `ngoclinh_be/src/modules/tasks/`, đăng ký trong `AppModule`.
- Migration: `1797175000000-CreateTasks.ts`.
- Frontend: `ngoclinh_fe/src/features/tasks/`.
- Route: `/tasks`, chỉ dành cho role `tutor`, menu ngay dưới Tổng quan.
- Liên kết trực tiếp `/tasks?task_id=<uuid>` mở dialog chi tiết.
- Các view và bộ lọc được lưu trong query string. `view=today|board|list`.

## Dữ liệu và quy tắc

- Bảng `tasks`, `task_checklist_items`, `task_reminders`, `task_history`.
- Tên tối đa 150 ký tự; mô tả 3.000; tối đa 100 mục checklist, mỗi mục 200 ký tự; tối đa 5 mốc nhắc.
- Trạng thái: `TODO`, `IN_PROGRESS`, `DONE`, `PAUSED`, `CANCELLED`.
- Ưu tiên: `URGENT`, `HIGH`, `MEDIUM`, `LOW`.
- Danh mục: `TEACHING`, `TUITION`, `LEARNING`, `PERSONAL`, `OTHER`.
- Hạn `NONE`, `DATE`, `DATETIME`. Hạn chỉ ngày được quy đổi thành 23:59:59.999 tại Việt Nam, lưu rõ cả loại hạn và ngày địa phương.
- Tạm hoãn/hủy/mở lại việc đã hoàn thành cần lý do. Việc đã hủy không mở lại. Tạm hoãn cần chuyển về Cần làm hoặc Đang làm trước khi hoàn thành.
- Hoàn thành với checklist chưa xong cần xác nhận riêng. Checklist hoàn thành không tự chuyển trạng thái task.
- Mọi mutation kiểm tra chủ sở hữu và `row_version`; khóa hàng task trong transaction. Checklist và lịch nhắc cùng tham gia phiên bản của task.
- Tạo dùng `request_key`; cùng khóa và cùng nội dung trả công việc đã tạo, cùng khóa khác nội dung trả xung đột. Khóa tạo được giữ khi retry từ form.
- Liên kết học sinh và buổi học phải cùng chủ sở hữu và khớp học sinh. Hủy/dời buổi học không tự thay đổi công việc.
- Xóa mềm giữ các đối tượng nghiệp vụ nguồn; không có thao tác xóa vĩnh viễn trong UI V1.

## API

Tiền tố `/api/v1`, yêu cầu phiên đăng nhập của gia sư.

| Phương thức | Đường dẫn | Nội dung |
|---|---|---|
| GET | `/tasks` | Tìm/lọc/sắp xếp/phân trang |
| GET | `/tasks/summary` | Tổng số trên toàn bộ tập lọc, không phụ thuộc trang |
| GET | `/tasks/board` | Phân trang theo cột trạng thái |
| POST | `/tasks` | Tạo, nhận `request_key` và dữ liệu form |
| GET | `/tasks/:id` | Chi tiết, checklist, lịch nhắc và nguồn liên kết |
| PATCH | `/tasks/:id` | Sửa, nhận `row_version` |
| PATCH | `/tasks/:id/status` | Trạng thái, phiên bản, lý do và xác nhận checklist |
| PUT | `/tasks/:id/checklist` | Toàn bộ checklist theo thứ tự, kiểm tra phiên bản |
| PUT | `/tasks/:id/reminders` | Thay thế cấu hình nhắc, kiểm tra phiên bản |
| DELETE | `/tasks/:id` | Body `{ row_version, confirmed: true }` |
| GET | `/tasks/:id/history` | Lịch sử phân trang |

Bộ lọc: `q`, `status`, `priority`, `category`, `student_id`, `source`, `from`, `to`, `scope`. Sắp xếp `priority|due_at|created_at|title`, chiều `ASC|DESC`, phân trang theo chuẩn chung (tối đa 100 dòng/trang).

`scope=overdue|today|upcoming|undated` chỉ trả việc chưa hoàn thành/hủy. Nhóm Hôm nay không lặp lại các việc đã quá hạn; Sắp đến hạn gồm 7 ngày từ ngày mai. Kanban frontend tải thêm riêng mỗi cột, 12 thẻ/lượt.

Các mã lỗi nghiệp vụ: `TASKS_NOT_FOUND`, `TASKS_INVALID_INPUT`, `TASKS_INVALID_STATUS`, `TASKS_INVALID_LINK`, `TASKS_REQUEST_CONFLICT`, `TASKS_VERSION_CONFLICT`, `TASKS_PAST_DUE_CONFIRMATION`, `TASKS_REMINDER_IN_PAST`, `TASKS_INCOMPLETE_CHECKLIST`.

## Nhắc việc và thông báo

- Mặc định tắt; cấu hình theo số phút trước hạn (`BEFORE_DUE`) hoặc thời điểm cụ thể (`AT`). Mốc mới phải ở tương lai và không trùng nhau.
- Thay thời hạn sẽ lập lại các lịch chưa gửi; thay nội dung không làm gửi lại nhắc cũ.
- Tạm hoãn/hoàn thành/hủy/xóa dừng lịch chờ. Khi tiếp tục/mở lại, chỉ khôi phục các lịch còn ở tương lai.
- `TaskRemindersService` quét mỗi phút, tối đa 100 lịch/lượt. Bản ghi chờ được giữ khi lỗi để lượt sau thử lại.
- Khóa task trước, kiểm tra lại lịch trong transaction; khóa chống trùng notification theo task + reminder + revision. Các worker đồng thời không gửi trùng.
- `NotificationWriterService` dùng chung cho nhắc nghiệp vụ hiện có và nhắc công việc, không tạo phụ thuộc vòng giữa module.
- Notification thêm `task_id`, loại `TASK_REMINDER`. Bộ lọc và dialog thông báo frontend hỗ trợ loại mới.

## Kiểm thử và vận hành

Trước khi chạy phiên bản mới trên một môi trường chưa có bảng công việc, áp dụng migration bằng quy trình hiện tại từ thư mục backend:

```powershell
npm run migration:run
```

Kiểm thử miền nghiệp vụ backend:

```powershell
node node_modules/jest/bin/jest.js --runInBand --runTestsByPath test/unit/modules/tasks/task-rules.spec.ts
```

Kiểm thử PostgreSQL: dùng cấu hình kết nối backend hiện tại, tạo schema `tasks_verify_<uuid>` riêng, sao chép cấu trúc các bảng nguồn nhưng không sao chép dữ liệu, dựng schema trước migration, thực thi migration trong transaction với schema xác minh, rồi xóa đúng schema đó khi kết thúc. Không chạy migration lên bảng ứng dụng từ bộ test này. Tài khoản DB phải được phép tạo schema.

```powershell
$env:RUN_TASKS_DB_TESTS='1'
node node_modules/jest/bin/jest.js --runInBand --testMatch '**/test/integration/tasks.integration.spec.ts'
```

Frontend: `npm run typecheck`, `npm test`, lint các file thay đổi và `npm run build`. Kiểm thử trình duyệt có API mô phỏng, kiểm tra hợp đồng request và luồng tạo, checklist, hoàn thành, mở lại, kéo thả, lỗi xung đột, xóa và mobile:

```powershell
$env:PLAYWRIGHT_BASE_URL='http://localhost:3000'
node node_modules/@playwright/test/cli.js test test/e2e/tasks.spec.ts --workers=1
```

Không đặt `PLAYWRIGHT_BASE_URL` thì Playwright dùng cấu hình khởi động server kiểm thử mặc định. API giả lập chỉ tồn tại trong test trình duyệt, không đưa dữ liệu mẫu vào trang sử dụng thật.
