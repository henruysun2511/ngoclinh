# DANH SÁCH MÀN HÌNH VÀ API – WEBSITE QUẢN LÝ GIA SƯ

> Phiên bản 1.0 – Thiết kế đề xuất. Căn cứ Chương 3 SRS (53 FR), `thiet_ke_co_so_du_lieu.md` (22 bảng) và `thu_tu_code_module.md`. Tên route, endpoint, cách nhóm màn hình và hợp đồng API dưới đây là quyết định thiết kế mới, chưa phải API đã triển khai.

## 1. Quy ước chung

- API REST, tiền tố `/api/v1`; các endpoint trong bảng bỏ tiền tố này. Route màn hình là đường dẫn frontend đề xuất; phần sau `#` là hộp thoại/tab, không nhất thiết là trang riêng.
- JSON dùng snake_case theo thiết kế DB. ID UUID; ngày `YYYY-MM-DD`; thời điểm ISO 8601 có offset; múi giờ nghiệp vụ Asia/Ho_Chi_Minh. Khoảng ngày/giờ `[from,to)`; `period_to` là kỳ kết thúc loại trừ. Tiền VND nguyên đồng; truyền bigint dưới dạng chuỗi số thập phân để tránh mất chính xác ở JavaScript.
- API bảo vệ yêu cầu phiên hợp lệ; lấy user_id từ phiên, không tin user_id do client gửi. Kiểm tra quyền sở hữu mọi ID. Không trả password_hash, token_hash, dữ liệu của giáo viên khác.
- GET chỉ đọc. POST tạo/trả kết quả nghiệp vụ; PATCH sửa một phần; PUT thay thế cấu hình được chỉ định; DELETE chỉ dùng xóa ảnh, không xóa vật lý hồ sơ/thu tiền/lịch sử. `?` là trường tùy chọn; `—` là không có payload.
- Danh sách dùng `page` (từ 1), `page_size` (đề xuất mặc định 20, tối đa 100), trả `{items,page,page_size,total}`. Các API lịch có thể trả mảng giới hạn theo khoảng ngày. Các bộ lọc được kiểm tra phía server.
- Phản hồi thành công 200, tạo mới 201, chấp nhận yêu cầu khôi phục 202, không nội dung 204. Lỗi dùng `{code,message,field_errors?,details?}`; 400 sai định dạng, 401 chưa xác thực, 403 không có quyền thao tác, 404 không tồn tại/ngoài phạm vi, 409 xung đột trạng thái/phiên bản/lịch, 422 vi phạm nghiệp vụ, 429 giới hạn yêu cầu, 500 lỗi nội bộ.
- Các thao tác tạo/chốt/ghi nhận tiền dùng `Idempotency-Key` UUID và lưu/kiểm tra theo phạm vi giáo viên; cột request_key đã có cho lessons/payments, các thao tác khác cần cơ chế idempotency bền vững hoặc khóa duy nhất theo nghiệp vụ. Dùng row_version hoặc expected_version_no/expected_setting_id để tránh ghi đè; If-Match tương ứng phiên bản.
- Endpoint preview không ghi nghiệp vụ; preview_token là token/hash có xác thực hoặc cơ chế tương đương, gắn với người dùng và dữ liệu nguồn. Khi xác nhận phải kiểm tra lại trạng thái, dữ liệu và quyền, không tin tổng tiền client.
- Các chức năng đề xuất/mở rộng chỉ bật khi được khách hàng duyệt. Không thiết kế cổng thanh toán, tài khoản phụ huynh, dạy nhóm hay nhiều môn với giá độc lập trong phạm vi cơ sở.

## 2. Danh sách màn hình tổng hợp

| Mã màn hình | Module | Tên màn hình | Route frontend | FR liên quan |
|---|---|---|---|---|
| UI-ACC-01 | ACC | Đăng nhập | `/login` | FR-ACC-001 |
| UI-ACC-02 | ACC | Quên mật khẩu | `/forgot-password` | FR-ACC-002 |
| UI-ACC-03 | ACC | Đặt lại mật khẩu | `/reset-password` | FR-ACC-002 |
| UI-ACC-04 | ACC | Hồ sơ cá nhân | `/profile` | FR-ACC-003 |
| UI-ACC-05 | ACC | Đổi mật khẩu | `/profile/password` | FR-ACC-002 |
| UI-CFG-01 | CFG | Cài đặt kỳ tổng kết và hạn thanh toán | `/settings/billing` | FR-CFG-002, FR-CFG-003 |
| UI-CFG-02 | CFG | Cài đặt nhắc nhở | `/settings/reminders` | FR-CFG-001 |
| UI-CFG-03 | CFG | Mẫu bảng học phí | `/settings/tuition-template` | FR-CFG-004 |
| UI-STU-01 | STU | Danh sách học sinh | `/students` | FR-STU-001 |
| UI-STU-02 | STU | Thêm học sinh | `/students/new` | FR-STU-002 |
| UI-STU-03 | STU | Chi tiết và lịch sử học sinh | `/students/{studentId}` | FR-STU-005 |
| UI-STU-04 | STU | Chỉnh sửa học sinh | `/students/{studentId}/edit` | FR-STU-003 |
| UI-STU-05 | STU | Thay đổi trạng thái (hộp thoại) | `/students/{studentId}#status` | FR-STU-004 |
| UI-STU-06 | STU | Thiết lập mức học phí (hộp thoại) | `/students/{studentId}#fee` | FR-STU-006 |
| UI-SCH-01 | SCH | Lịch dạy ngày/tuần/tháng | `/calendar` | FR-SCH-001 |
| UI-SCH-02 | SCH | Lịch học cố định | `/students/{studentId}/schedules` | FR-SCH-002, FR-SCH-008 |
| UI-SCH-03 | SCH | Tạo buổi phát sinh | `/calendar#new-lesson` | FR-SCH-004, FR-SCH-008 |
| UI-SCH-04 | SCH | Chi tiết và chỉnh sửa buổi học | `/lessons/{lessonId}` | FR-SCH-005 |
| UI-SCH-05 | SCH | Chuyển lịch (hộp thoại) | `/lessons/{lessonId}#reschedule` | FR-SCH-006, FR-SCH-008 |
| UI-SCH-06 | SCH | Hủy buổi (hộp thoại) | `/lessons/{lessonId}#cancel` | FR-SCH-007 |
| UI-SCH-07 | SCH | Kết quả tạo lịch tự động | `/calendar/generation-history` | FR-SCH-003 |
| UI-SES-01 | SES | Buổi cần xác nhận | `/lessons/pending-confirmation` | FR-SES-001, FR-SES-002 |
| UI-SES-02 | SES | Xác nhận đã dạy/nghỉ (hộp thoại) | `/lessons/{lessonId}#confirm` | FR-SES-001, FR-SES-002 |
| UI-SES-03 | SES | Điều chỉnh trạng thái (hộp thoại) | `/lessons/{lessonId}#status` | FR-SES-003 |
| UI-SES-04 | SES | Ghi chú buổi học (hộp thoại) | `/lessons/{lessonId}#notes` | FR-SES-004 |
| UI-SES-05 | SES | Điều chỉnh phí buổi (hộp thoại) | `/lessons/{lessonId}#fee` | FR-SES-005 |
| UI-FEE-01 | FEE | Tổng hợp học phí theo tháng | `/tuition` | FR-FEE-001, FR-FEE-002 |
| UI-FEE-02 | FEE | Chi tiết học phí | `/tuition/{studentId}/{periodId}` | FR-FEE-003 |
| UI-FEE-03 | FEE | Điều chỉnh học phí kỳ (hộp thoại) | `/tuition/{studentId}/{periodId}#adjustments` | FR-FEE-004 |
| UI-FEE-04 | FEE | Xem trước bảng tổng kết | `/tuition/{studentId}/{periodId}/preview` | FR-FEE-005 |
| UI-FEE-05 | FEE | Xác nhận chốt học phí (hộp thoại) | `/tuition/{studentId}/{periodId}/preview#finalize` | FR-FEE-006 |
| UI-FEE-06 | FEE | Điều chỉnh học phí đã chốt | `/tuition/statements/{statementId}/correction` | FR-FEE-007 |
| UI-FEE-07 | FEE | Lịch sử học phí | `/tuition/history` | FR-FEE-008 |
| UI-FEE-08 | FEE | Xuất bảng học phí (hộp thoại) | `/tuition/{studentId}/{periodId}/preview#export` | FR-FEE-009 |
| UI-PAY-01 | PAY | Ghi nhận thanh toán | `/payments/new` | FR-PAY-001, FR-PAY-003 |
| UI-PAY-02 | PAY | Chi tiết/cập nhật thanh toán | `/payments/{paymentId}` | FR-PAY-002 |
| UI-PAY-03 | PAY | Danh sách công nợ | `/debts` | FR-PAY-003, FR-PAY-004 |
| UI-PAY-04 | PAY | Công nợ qua các tháng | `/students/{studentId}/debts` | FR-PAY-005 |
| UI-PAY-05 | PAY | Lịch sử thanh toán | `/payments` | FR-PAY-006 |
| UI-NTF-01 | NTF | Danh sách thông báo | `/notifications` | FR-NTF-001, FR-NTF-002, FR-NTF-003, FR-NTF-004, FR-NTF-005 |
| UI-RPT-01 | RPT | Thống kê giảng dạy | `/reports/teaching` | FR-RPT-001 |
| UI-RPT-02 | RPT | Thống kê học phí phát sinh | `/reports/tuition` | FR-RPT-002 |
| UI-RPT-03 | RPT | Thống kê thu nhập thực tế | `/reports/income` | FR-RPT-003 |
| UI-RPT-04 | RPT | Thống kê công nợ | `/reports/debts` | FR-RPT-004 |
| UI-DSH-01 | DSH | Dashboard | `/dashboard` | FR-DSH-001, FR-DSH-002, FR-DSH-003 |

## 3. API theo từng màn hình

Các API lặp lại giữa màn hình là API dùng chung, chỉ triển khai một lần. Cột dữ liệu chính là hợp đồng mức thiết kế, chưa thay cho OpenAPI đầy đủ.

### 3.1. Quản lý tài khoản (ACC)

#### UI-ACC-01 – Đăng nhập

- Route: `/login`
- FR: FR-ACC-001

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/auth/login` | Xác thực | login_email, password | hồ sơ cơ bản, phiên; cookie/token theo phương án xác thực |
| POST | `/auth/refresh` | Gia hạn phiên | refresh cookie/token | phiên mới |
| GET | `/users/me` | Kiểm tra phiên | — | user, session metadata |
| POST | `/auth/logout` | Đăng xuất | phiên hiện tại | 204 |

**Lưu ý:** Refresh chỉ dùng nếu chọn cơ chế refresh token; không trả hash hoặc token lưu trữ.

#### UI-ACC-02 – Quên mật khẩu

- Route: `/forgot-password`
- FR: FR-ACC-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/auth/password/forgot` | Yêu cầu khôi phục | login_email | thông báo chung, 202 |

**Lưu ý:** Kênh xác minh chưa được duyệt; không tiết lộ tài khoản tồn tại.

#### UI-ACC-03 – Đặt lại mật khẩu

- Route: `/reset-password`
- FR: FR-ACC-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/auth/password/reset` | Đặt lại mật khẩu | token, new_password, confirm_password | 204 |

#### UI-ACC-04 – Hồ sơ cá nhân

- Route: `/profile`
- FR: FR-ACC-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/users/me` | Xem hồ sơ | — | hồ sơ cá nhân |
| PATCH | `/users/me` | Cập nhật hồ sơ | full_name, phone?, contact_email?, row_version | hồ sơ mới |
| PUT | `/me/avatar` | Tải ảnh đại diện | multipart file, row_version | avatar_url, row_version |
| DELETE | `/me/avatar` | Xóa ảnh đại diện | If-Match | hồ sơ mới |

**Lưu ý:** Ảnh đại diện là đề xuất; không thay đổi login_email.

#### UI-ACC-05 – Đổi mật khẩu

- Route: `/profile/password`
- FR: FR-ACC-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/auth/password/change` | Đổi mật khẩu | current_password, new_password, confirm_password | 204 |

### 3.2. Quản lý cài đặt hệ thống (CFG)

#### UI-CFG-01 – Cài đặt kỳ tổng kết và hạn thanh toán

- Route: `/settings/billing`
- FR: FR-CFG-002, FR-CFG-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/settings/billing` | Xem cấu hình hiệu lực | effective_date? | billing setting, reminder BILLING, version |
| GET | `/settings/billing/history` | Xem lịch sử | page, page_size | các phiên bản cấu hình |
| POST | `/settings/billing/preview` | Xem trước kỳ/hạn | period_mode, due_rule, due_value, valid_from, sample_close_date? | kỳ, hạn minh họa, cảnh báo |
| POST | `/settings/billing/versions` | Lưu phiên bản hiệu lực | period_mode, due_rule, due_value, valid_from, expected_setting_id | cấu hình mới |
| PUT | `/settings/reminders/BILLING` | Cài ngày/giờ nhắc tổng kết | is_enabled, billing_day?, local_time?, row_version | cấu hình nhắc |

**Lưu ý:** Ngày nhắc thuộc reminder_settings; không sửa kỳ/hạn của khoản đã chốt.

#### UI-CFG-02 – Cài đặt nhắc nhở

- Route: `/settings/reminders`
- FR: FR-CFG-001

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/settings/reminders` | Xem cấu hình | — | cấu hình từng loại nhắc |
| PUT | `/settings/reminders/{type}` | Cập nhật loại nhắc | is_enabled, channel, offset_minutes?, repeat_minutes?, billing_day?, local_time?, late_reminder_enabled?, row_version | cấu hình mới |

**Lưu ý:** type: BEFORE_LESSON, CONFIRM_LESSON, BILLING, DEBT. Kênh ngoài website và nhắc lặp/muộn cần duyệt.

#### UI-CFG-03 – Mẫu bảng học phí

- Route: `/settings/tuition-template`
- FR: FR-CFG-004

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/settings/tuition-template` | Xem mẫu hiện hành | — | mẫu hiện hành |
| POST | `/settings/tuition-template/preview` | Xem thử | title, teacher_display_name?, payment_instructions?, display_options | mẫu minh họa |
| POST | `/settings/tuition-template/versions` | Lưu mẫu | title, teacher_display_name?, payment_instructions?, display_options, expected_version_no | mẫu mới |
| POST | `/settings/tuition-template/reset` | Khôi phục mẫu mặc định | expected_version_no | mẫu mới |

**Lưu ý:** Đề xuất cần duyệt; không cho ẩn trường bắt buộc.

### 3.3. Quản lý học sinh (STU)

#### UI-STU-01 – Danh sách học sinh

- Route: `/students`
- FR: FR-STU-001

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/students` | Tìm kiếm, lọc | q?, status?, page, page_size, sort? | danh sách, phân trang, mức phí hiện hành |

#### UI-STU-02 – Thêm học sinh

- Route: `/students/new`
- FR: FR-STU-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/students/duplicate-check` | Cảnh báo hồ sơ tương tự | full_name, student_phone?, guardian_phone?, student_email?, guardian_email? | matches, warning |
| POST | `/students` | Tạo hồ sơ | full_name, class_name?, subject?, start_date?, student_phone?, student_email?, guardian_name?, guardian_phone?, guardian_email?, notes?, initial_fee?, acknowledge_duplicate?; Idempotency-Key | học sinh, trạng thái, mức phí nếu có |

**Lưu ý:** initial_fee gồm amount, valid_from; trạng thái ACTIVE do máy chủ thiết lập.

#### UI-STU-03 – Chi tiết và lịch sử học sinh

- Route: `/students/{studentId}`
- FR: FR-STU-005

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/students/{studentId}` | Xem hồ sơ | — | hồ sơ, trạng thái, mức phí hiện hành |
| GET | `/students/{studentId}/status-history` | Xem lịch sử trạng thái | page, page_size | lịch sử |
| GET | `/students/{studentId}/fee-rates` | Xem lịch sử phí | page, page_size | lịch sử mức phí |
| GET | `/lessons` | Xem tab lịch học | student_id, from, to, status? | danh sách buổi |
| GET | `/tuition/statements` | Xem tab học phí | student_id, period_id?, page, page_size | bảng học phí |
| GET | `/payments` | Xem tab thanh toán | student_id, received_from?, received_to?, page, page_size | giao dịch |
| GET | `/debts` | Xem công nợ | student_id, period_id? | các khoản và tổng dư nợ |

**Lưu ý:** Tích hợp tab học phí/thanh toán sau khi module tương ứng hoàn thành.

#### UI-STU-04 – Chỉnh sửa học sinh

- Route: `/students/{studentId}/edit`
- FR: FR-STU-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/students/{studentId}` | Nạp hồ sơ | — | hồ sơ |
| PATCH | `/students/{studentId}` | Cập nhật | full_name?, class_name?, subject?, start_date?, student_phone?, student_email?, guardian_name?, guardian_phone?, guardian_email?, notes?, row_version | hồ sơ mới |

#### UI-STU-05 – Thay đổi trạng thái (hộp thoại)

- Route: `/students/{studentId}#status`
- FR: FR-STU-004

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/students/{studentId}/status/preview` | Xem lịch ảnh hưởng | status, effective_from, reason? | lịch tương lai cần xử lý |
| POST | `/students/{studentId}/status-history` | Ghi nhận trạng thái | status, effective_from, reason?, row_version, confirmed_impact? | trạng thái, lịch cần xử lý |
| GET | `/students/{studentId}/status-history` | Tra cứu lịch sử | page, page_size | lịch sử |

**Lưu ý:** Không tự xóa lịch tương lai; việc hủy/chuyển dùng API SCH.

#### UI-STU-06 – Thiết lập mức học phí (hộp thoại)

- Route: `/students/{studentId}#fee`
- FR: FR-STU-006

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/students/{studentId}/fee-rates` | Xem lịch sử phí | page, page_size | mức phí |
| POST | `/students/{studentId}/fee-rates/preview` | Xem phạm vi ảnh hưởng | amount, valid_from | buổi tương lai, phí trước/sau |
| POST | `/students/{studentId}/fee-rates` | Lưu mức phí mới | amount, valid_from, reason?, apply_future_lesson_ids?, row_version | mức phí mới, kết quả cập nhật |

**Lưu ý:** Không tự hồi tố buổi đã xác nhận hoặc bảng đã chốt.

### 3.4. Quản lý lịch dạy (SCH)

#### UI-SCH-01 – Lịch dạy ngày/tuần/tháng

- Route: `/calendar`
- FR: FR-SCH-001

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/lessons` | Tải lịch | from, to, student_id?, status? | danh sách buổi |
| GET | `/students` | Danh sách chọn học sinh | q?, status?, page, page_size | danh sách |

#### UI-SCH-02 – Lịch học cố định

- Route: `/students/{studentId}/schedules`
- FR: FR-SCH-002, FR-SCH-008

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/students/{studentId}/recurring-schedules` | Xem mẫu lịch | effective_date?, include_history? | các khung lịch |
| POST | `/schedule-conflicts/check` | Kiểm tra xung đột | student_id, recurring_slots hoặc start_at/end_at, exclude_lesson_id?, exclude_series_key? | conflicts |
| POST | `/students/{studentId}/recurring-schedules/preview` | Xem ảnh hưởng | slots, valid_from, valid_to?, change_scope? | conflicts, affected_lessons |
| POST | `/students/{studentId}/recurring-schedules` | Tạo mẫu lịch | slots, valid_from, valid_to?, confirmed_impact?; Idempotency-Key | mẫu lịch |
| POST | `/recurring-schedules/{scheduleId}/versions` | Đổi/đóng hiệu lực mẫu | weekday, start_time, end_time, valid_from, valid_to?, notes?, confirmed_impact?, expected_schedule_id | phiên bản mới |

**Lưu ý:** slots gồm weekday, start_time, end_time, notes?. Đóng hiệu lực dùng valid_to; không xóa lịch sử.

#### UI-SCH-03 – Tạo buổi phát sinh

- Route: `/calendar#new-lesson`
- FR: FR-SCH-004, FR-SCH-008

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/students` | Chọn học sinh | q?, status=ACTIVE | danh sách |
| GET | `/students/{studentId}/fee-rates` | Lấy mức phí theo ngày | effective_date | mức phí hiệu lực |
| POST | `/schedule-conflicts/check` | Kiểm tra trùng | student_id, start_at, end_at | conflicts |
| POST | `/lessons` | Tạo buổi | student_id, start_at, end_at, applied_fee?, notes?; Idempotency-Key | buổi PENDING |

#### UI-SCH-04 – Chi tiết và chỉnh sửa buổi học

- Route: `/lessons/{lessonId}`
- FR: FR-SCH-005

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/lessons/{lessonId}` | Xem chi tiết | — | buổi, trạng thái, phí, hành động được phép |
| GET | `/lessons/{lessonId}/history` | Xem lịch sử | page, page_size | các thay đổi |
| PATCH | `/lessons/{lessonId}` | Sửa thông tin lịch được phép | notes?, row_version | buổi mới |

**Lưu ý:** Không sửa student_id, giờ dạy, phí hoặc trạng thái bằng PATCH này.

#### UI-SCH-05 – Chuyển lịch (hộp thoại)

- Route: `/lessons/{lessonId}#reschedule`
- FR: FR-SCH-006, FR-SCH-008

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/schedule-conflicts/check` | Kiểm tra trùng | student_id, start_at, end_at, exclude_lesson_id | conflicts |
| POST | `/lessons/{lessonId}/reschedule/preview` | Xem tác động | start_at, end_at, row_version | phí/kỳ trước sau, conflicts |
| POST | `/lessons/{lessonId}/reschedule` | Chuyển lịch | start_at, end_at, reason?, confirmed_fee?, row_version | buổi cùng ID, giờ mới |

**Lưu ý:** Giữ occurrence_key, tăng schedule_revision, hủy nhắc cũ chưa gửi.

#### UI-SCH-06 – Hủy buổi (hộp thoại)

- Route: `/lessons/{lessonId}#cancel`
- FR: FR-SCH-007

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/lessons/{lessonId}/cancel` | Hủy có xác nhận | reason?, confirmed=true, row_version | buổi CANCELLED |

#### UI-SCH-07 – Kết quả tạo lịch tự động

- Route: `/calendar/generation-history`
- FR: FR-SCH-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/schedule-generation-attempts` | Xem kết quả sinh lịch | from?, to?, result?, student_id?, page, page_size | kết quả CREATED/SKIPPED/CONFLICT/FAILED |

**Lưu ý:** Màn hình hỗ trợ rà soát đề xuất; tạo lịch thực hiện bằng job nội bộ, không cần API công khai chạy job.

### 3.5. Quản lý trạng thái buổi học (SES)

#### UI-SES-01 – Buổi cần xác nhận

- Route: `/lessons/pending-confirmation`
- FR: FR-SES-001, FR-SES-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/lessons` | Lấy buổi đã qua giờ chưa xác nhận | status=PENDING, ended_before, student_id?, page, page_size | danh sách |
| GET | `/lessons/{lessonId}` | Xem chi tiết | — | buổi, phí, điều kiện xác nhận |

**Lưu ý:** Có thể là bộ lọc của lịch dạy thay vì trang riêng.

#### UI-SES-02 – Xác nhận đã dạy/nghỉ (hộp thoại)

- Route: `/lessons/{lessonId}#confirm`
- FR: FR-SES-001, FR-SES-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/lessons/{lessonId}` | Xem buổi và phí | — | chi tiết |
| POST | `/lessons/{lessonId}/confirm` | Xác nhận kết quả | status=TAUGHT hoặc ABSENT, reason?, notes?, row_version | buổi, charge_amount |

**Lưu ý:** Chỉ xác nhận buổi hợp lệ; phí nghỉ mặc định 0; không tự tính phí do qua giờ.

#### UI-SES-03 – Điều chỉnh trạng thái (hộp thoại)

- Route: `/lessons/{lessonId}#status`
- FR: FR-SES-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/lessons/{lessonId}/status/preview` | Xem tác động | status, row_version | trạng thái/phí trước sau |
| POST | `/lessons/{lessonId}/status-adjustments` | Điều chỉnh | status, reason, row_version | buổi, phí dự kiến mới |
| GET | `/lessons/{lessonId}/history` | Xem lịch sử | page, page_size | các thay đổi |

#### UI-SES-04 – Ghi chú buổi học (hộp thoại)

- Route: `/lessons/{lessonId}#notes`
- FR: FR-SES-004

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/lessons/{lessonId}` | Xem ghi chú | — | chi tiết |
| PATCH | `/lessons/{lessonId}/notes` | Lưu hoặc xóa ghi chú | notes (null để xóa), row_version | buổi mới |

#### UI-SES-05 – Điều chỉnh phí buổi (hộp thoại)

- Route: `/lessons/{lessonId}#fee`
- FR: FR-SES-005

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/lessons/{lessonId}/fee/preview` | Xem phí trước/sau | applied_fee, row_version | tác động phí dự kiến |
| PATCH | `/lessons/{lessonId}/fee` | Lưu phí riêng | applied_fee, reason, row_version | buổi, charge_amount |
| GET | `/lessons/{lessonId}/history` | Xem lịch sử | page, page_size | các thay đổi |

**Lưu ý:** Không thay mức phí mặc định, không sửa trực tiếp kỳ chốt.

### 3.6. Quản lý học phí (FEE)

#### UI-FEE-01 – Tổng hợp học phí theo tháng

- Route: `/tuition`
- FR: FR-FEE-001, FR-FEE-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/billing-periods` | Chọn kỳ | from?, to? | kỳ học phí |
| GET | `/tuition/summary` | Tổng hợp dự kiến/đã chốt | period_id, student_id?, status?, page, page_size | học sinh, số buổi, tổng tiền, cảnh báo |
| GET | `/tuition/statements` | Danh sách bảng hiện có | period_id, student_id?, status?, page, page_size | bảng học phí |

**Lưu ý:** FR-FEE-001 là logic nội bộ, không có API tính phí độc lập. Dữ liệu thiếu phí được cảnh báo, không coi là 0.

#### UI-FEE-02 – Chi tiết học phí

- Route: `/tuition/{studentId}/{periodId}`
- FR: FR-FEE-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/tuition/students/{studentId}/periods/{periodId}` | Chi tiết theo học sinh/kỳ | lesson_status?, version_no? | buổi, điều chỉnh, tổng, statement_id?, trạng thái, row_version? |
| GET | `/tuition/statements/{statementId}/adjustments` | Xem điều chỉnh | include_history?, page, page_size | các khoản điều chỉnh |

**Lưu ý:** GET không tự tạo bảng. Dữ liệu dự kiến có thể chưa có statement_id.

#### UI-FEE-03 – Điều chỉnh học phí kỳ (hộp thoại)

- Route: `/tuition/{studentId}/{periodId}#adjustments`
- FR: FR-FEE-004

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/tuition/students/{studentId}/periods/{periodId}/draft` | Khởi tạo/lấy bản nháp | Idempotency-Key | statement_id, row_version |
| POST | `/tuition/statements/{statementId}/adjustments/preview` | Xem trước | operation, adjustment_key?, kind?, amount?, row_version | tổng trước/sau |
| POST | `/tuition/statements/{statementId}/adjustments` | Thêm khoản | kind, amount, reason, row_version; Idempotency-Key | khoản, tổng mới |
| PATCH | `/tuition/statements/{statementId}/adjustments/{adjustmentKey}` | Sửa khoản | kind, amount, reason, row_version | phiên bản mới, tổng |
| POST | `/tuition/statements/{statementId}/adjustments/{adjustmentKey}/void` | Hủy khoản | reason, row_version | phiên bản VOID, tổng |

**Lưu ý:** kind ADD/DISCOUNT, amount dương. Chỉ kỳ chưa chốt.

#### UI-FEE-04 – Xem trước bảng tổng kết

- Route: `/tuition/{studentId}/{periodId}/preview`
- FR: FR-FEE-005

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/tuition/students/{studentId}/periods/{periodId}/preview` | Xem bảng | template_id? | dòng phí, điều chỉnh, tổng, warnings, preview_token |

**Lưu ý:** preview_token đại diện phiên bản/hash dữ liệu nguồn; không tự chốt hoặc gửi phụ huynh.

#### UI-FEE-05 – Xác nhận chốt học phí (hộp thoại)

- Route: `/tuition/{studentId}/{periodId}/preview#finalize`
- FR: FR-FEE-006

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/tuition/students/{studentId}/periods/{periodId}/finalize` | Chốt kỳ | preview_token, confirmed=true; Idempotency-Key | statement_id, version_no, total_due, due_date, status |

**Lưu ý:** Kiểm tra lại dữ liệu nguồn và khóa đồng thời; một bản chốt gốc/học sinh/kỳ; không tự tạo thanh toán.

#### UI-FEE-06 – Điều chỉnh học phí đã chốt

- Route: `/tuition/statements/{statementId}/correction`
- FR: FR-FEE-007

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/tuition/statements/{statementId}/corrections/preview` | Xem tác động | expected_version_no, corrections, reason | tổng mới, chênh lệch, paid_amount, balance, preview_token |
| POST | `/tuition/statements/{statementId}/corrections` | Xác nhận điều chỉnh | expected_version_no, corrections, reason, preview_token; Idempotency-Key | phiên bản chốt mới, dư nợ |

**Lưu ý:** Đề xuất cần duyệt; corrections là các dòng chênh lệch có dấu và mô tả, máy chủ xác thực căn cứ; chặn tổng thấp hơn tiền đã trả nếu chưa có chính sách dư tiền.

#### UI-FEE-07 – Lịch sử học phí

- Route: `/tuition/history`
- FR: FR-FEE-008

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/tuition/statements` | Lọc bảng đã chốt | status=FINALIZED, student_id?, period_from?, period_to?, page, page_size | bảng chốt |
| GET | `/tuition/statements/{statementId}/versions` | Danh sách phiên bản | — | phiên bản, tổng, lý do |
| GET | `/tuition/statements/{statementId}/versions/{versionNo}` | Xem bản lịch sử | — | snapshot và dòng phí |

#### UI-FEE-08 – Xuất bảng học phí (hộp thoại)

- Route: `/tuition/{studentId}/{periodId}/preview#export`
- FR: FR-FEE-009

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| POST | `/tuition/students/{studentId}/periods/{periodId}/export` | Xuất bản dự kiến hoặc chốt | format, version_no? hoặc preview_token | binary PDF/ảnh, tên tệp |

**Lưu ý:** Mở rộng cần duyệt; bản dự kiến có nhãn chưa chốt, không tự gửi.

### 3.7. Quản lý thanh toán và công nợ (PAY)

#### UI-PAY-01 – Ghi nhận thanh toán

- Route: `/payments/new`
- FR: FR-PAY-001, FR-PAY-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/debts` | Chọn khoản phải thu | student_id | khoản còn nợ |
| POST | `/payments/preview` | Xem số dư sau nhận | student_id, amount, received_date, allocations | số dư trước/sau, warnings |
| POST | `/payments` | Ghi nhận thực nhận | student_id, amount, received_date, method?, reference_code?, notes?, allocations; Idempotency-Key | payment, số dư và trạng thái khoản |

**Lưu ý:** allocations=[{statement_id,amount}]; tổng bằng amount; phân bổ nhiều kỳ cần duyệt.

#### UI-PAY-02 – Chi tiết/cập nhật thanh toán

- Route: `/payments/{paymentId}`
- FR: FR-PAY-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/payments/{paymentId}` | Xem giao dịch | — | giao dịch và phân bổ |
| GET | `/payments/{paymentId}/history` | Xem lịch sử | page, page_size | trước/sau |
| POST | `/payments/{paymentId}/preview` | Xem tác động sửa/hủy | amount?, received_date?, allocations?, operation, row_version | số dư trước/sau |
| PATCH | `/payments/{paymentId}` | Cập nhật giao dịch | amount?, received_date?, method?, reference_code?, notes?, allocations?, reason, row_version | giao dịch mới, công nợ |
| POST | `/payments/{paymentId}/void` | Hủy ghi nhầm | reason, row_version | giao dịch VOID, công nợ |

**Lưu ý:** Hủy ghi nhầm cần duyệt, không phải hoàn tiền ngân hàng.

#### UI-PAY-03 – Danh sách công nợ

- Route: `/debts`
- FR: FR-PAY-003, FR-PAY-004

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/debts` | Danh sách và tổng nợ | student_id?, period_id?, overdue?, payment_status?, page, page_size | phải thu, đã trả, dư nợ, hạn, trạng thái |
| GET | `/debts/{statementId}` | Chi tiết khoản nợ | — | khoản gốc, phân bổ, dư nợ, trạng thái |

**Lưu ý:** Trạng thái tính từ số dư, không có API đánh dấu đã thanh toán trực tiếp.

#### UI-PAY-04 – Công nợ qua các tháng

- Route: `/students/{studentId}/debts`
- FR: FR-PAY-005

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/students/{studentId}/debts` | Xem nợ cũ/kỳ hiện tại | period_id | từng khoản gốc, prior_balance, current_balance, total_balance, as_of |
| GET | `/debts/{statementId}` | Mở khoản gốc | — | chi tiết |

**Lưu ý:** Số dư hiện tại, không phải số dư lịch sử tại cuối tháng.

#### UI-PAY-05 – Lịch sử thanh toán

- Route: `/payments`
- FR: FR-PAY-006

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/payments` | Lọc giao dịch | student_id?, received_from?, received_to?, period_id?, method?, status?, page, page_size | giao dịch, tổng thực thu theo phạm vi |
| GET | `/payments/{paymentId}` | Xem chi tiết | — | giao dịch và phân bổ |
| GET | `/payments/{paymentId}/history` | Lịch sử thay đổi | page, page_size | lịch sử |

### 3.8. Quản lý nhắc nhở và thông báo (NTF)

#### UI-NTF-01 – Danh sách thông báo

- Route: `/notifications`
- FR: FR-NTF-001, FR-NTF-002, FR-NTF-003, FR-NTF-004, FR-NTF-005

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/notifications` | Lọc thông báo | type?, read?, from?, to?, page, page_size | thông báo, đối tượng liên quan |
| GET | `/notifications/unread-count` | Số chưa đọc | — | count |
| GET | `/notifications/{notificationId}` | Xem nội dung | — | thông báo, đường dẫn đối tượng |
| PATCH | `/notifications/{notificationId}/read` | Đánh dấu đã đọc | — | read_at, unread_count |

**Lưu ý:** FR-NTF-001..004 do tác vụ nội bộ tạo; màn hình nhận và mở thông báo, không gọi API gửi nhắc trực tiếp.

### 3.9. Báo cáo và thống kê (RPT)

#### UI-RPT-01 – Thống kê giảng dạy

- Route: `/reports/teaching`
- FR: FR-RPT-001

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/reports/teaching` | Tổng hợp hoạt động | from, to, student_id?, status?, group_by? | counts_by_status, series, scheduled_taught_minutes? |

#### UI-RPT-02 – Thống kê học phí phát sinh

- Route: `/reports/tuition`
- FR: FR-RPT-002

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/reports/tuition` | Tổng hợp học phí | period_from, period_to, student_id?, group_by? | draft_total, finalized_total, series, warnings |

#### UI-RPT-03 – Thống kê thu nhập thực tế

- Route: `/reports/income`
- FR: FR-RPT-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/reports/income` | Tổng hợp tiền nhận | from, to, student_id?, method?, group_by? | received_total, series, breakdown |

#### UI-RPT-04 – Thống kê công nợ

- Route: `/reports/debts`
- FR: FR-RPT-004

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/reports/debts` | Tổng hợp dư nợ | student_id?, period_id?, overdue?, group_by? | total_balance, overdue_balance, not_due_balance, series, as_of |

### 3.10. Trang tổng quan (DSH)

#### UI-DSH-01 – Dashboard

- Route: `/dashboard`
- FR: FR-DSH-001, FR-DSH-002, FR-DSH-003

| Method | Endpoint | Mục đích | Request chính | Response chính |
|---|---|---|---|---|
| GET | `/dashboard/teaching` | Tổng quan giảng dạy | from, to | active_students, counts_by_status |
| GET | `/dashboard/tasks` | Lịch sắp tới và việc cần xử lý | from?, to? | upcoming_lessons, pending_confirmation, billing_tasks, debt_tasks |
| GET | `/dashboard/finance` | Tổng quan học phí/công nợ | period_id | draft_total, finalized_total, received_total, outstanding_balance, as_of |
| GET | `/notifications/unread-count` | Số thông báo chưa đọc | — | count |

**Lưu ý:** Dùng chung logic tổng hợp với RPT/FEE/PAY; không có bảng Dashboard.

## 4. Tác vụ và dịch vụ nội bộ (không phải API màn hình)

| FR | Tác vụ/dịch vụ | Khi chạy | Ràng buộc |
|---|---|---|---|
| FR-SCH-003 | generateRecurringLessons | Scheduler định kỳ, theo cấu hình | occurrence_key ổn định; không tái sinh lịch hủy/chuyển; ghi schedule_generation_attempts |
| FR-SCH-008 | checkScheduleConflicts | Trước preview và khi ghi | Khóa phạm vi giáo viên/kiểm tra transaction; ranh giới nối tiếp không trùng |
| FR-FEE-001 | calculateLessonCharge | Khi xác nhận/đổi trạng thái/đổi phí | TAUGHT dùng phí áp dụng; ABSENT mặc định 0; PENDING/CANCELLED không phát sinh |
| FR-NTF-001 | scheduleLessonReminder | Khi tạo/chuyển/hủy lịch hoặc đổi cấu hình; worker đến hạn | Kiểm tra schedule_revision và trạng thái, chống trùng |
| FR-NTF-002 | remindPendingConfirmation | Sau giờ kết thúc cộng khoảng chờ | Chỉ PENDING; ngừng khi xử lý |
| FR-NTF-003 | remindBilling | Theo lịch tổng kết | Chỉ kỳ còn việc; không tự chốt |
| FR-NTF-004 | remindDebt | Theo hạn và tần suất | Chỉ khoản chốt còn nợ; không tự gửi phụ huynh |
| FR-PAY-003/004/005 | calculateReceivableBalance | Khi đọc/ghi thanh toán hoặc điều chỉnh chốt | Giá trị bản chốt hiện hành trừ phân bổ ACTIVE; không tạo nợ chuyển kỳ |

## 5. Danh mục API duy nhất và màn hình sử dụng

| STT | Method + endpoint (sau /api/v1) | Màn hình sử dụng |
|---:|---|---|
| 1 | `POST /auth/login` | UI-ACC-01 |
| 2 | `POST /auth/refresh` | UI-ACC-01 |
| 3 | `GET /users/me` | UI-ACC-01, UI-ACC-04 |
| 4 | `POST /auth/logout` | UI-ACC-01 |
| 5 | `POST /auth/password/forgot` | UI-ACC-02 |
| 6 | `POST /auth/password/reset` | UI-ACC-03 |
| 7 | `PATCH /users/me` | UI-ACC-04 |
| 8 | `PUT /me/avatar` | UI-ACC-04 |
| 9 | `DELETE /me/avatar` | UI-ACC-04 |
| 10 | `POST /auth/password/change` | UI-ACC-05 |
| 11 | `GET /settings/billing` | UI-CFG-01 |
| 12 | `GET /settings/billing/history` | UI-CFG-01 |
| 13 | `POST /settings/billing/preview` | UI-CFG-01 |
| 14 | `POST /settings/billing/versions` | UI-CFG-01 |
| 15 | `PUT /settings/reminders/{type}` | UI-CFG-01, UI-CFG-02 |
| 16 | `GET /settings/reminders` | UI-CFG-02 |
| 17 | `GET /settings/tuition-template` | UI-CFG-03 |
| 18 | `POST /settings/tuition-template/preview` | UI-CFG-03 |
| 19 | `POST /settings/tuition-template/versions` | UI-CFG-03 |
| 20 | `POST /settings/tuition-template/reset` | UI-CFG-03 |
| 21 | `GET /students` | UI-STU-01, UI-SCH-01, UI-SCH-03 |
| 22 | `POST /students/duplicate-check` | UI-STU-02 |
| 23 | `POST /students` | UI-STU-02 |
| 24 | `GET /students/{studentId}` | UI-STU-03, UI-STU-04 |
| 25 | `GET /students/{studentId}/status-history` | UI-STU-03, UI-STU-05 |
| 26 | `GET /students/{studentId}/fee-rates` | UI-STU-03, UI-STU-06, UI-SCH-03 |
| 27 | `GET /lessons` | UI-STU-03, UI-SCH-01, UI-SES-01 |
| 28 | `GET /tuition/statements` | UI-STU-03, UI-FEE-01, UI-FEE-07 |
| 29 | `GET /payments` | UI-STU-03, UI-PAY-05 |
| 30 | `GET /debts` | UI-STU-03, UI-PAY-01, UI-PAY-03 |
| 31 | `PATCH /students/{studentId}` | UI-STU-04 |
| 32 | `POST /students/{studentId}/status/preview` | UI-STU-05 |
| 33 | `POST /students/{studentId}/status-history` | UI-STU-05 |
| 34 | `POST /students/{studentId}/fee-rates/preview` | UI-STU-06 |
| 35 | `POST /students/{studentId}/fee-rates` | UI-STU-06 |
| 36 | `GET /students/{studentId}/recurring-schedules` | UI-SCH-02 |
| 37 | `POST /schedule-conflicts/check` | UI-SCH-02, UI-SCH-03, UI-SCH-05 |
| 38 | `POST /students/{studentId}/recurring-schedules/preview` | UI-SCH-02 |
| 39 | `POST /students/{studentId}/recurring-schedules` | UI-SCH-02 |
| 40 | `POST /recurring-schedules/{scheduleId}/versions` | UI-SCH-02 |
| 41 | `POST /lessons` | UI-SCH-03 |
| 42 | `GET /lessons/{lessonId}` | UI-SCH-04, UI-SES-01, UI-SES-02, UI-SES-04 |
| 43 | `GET /lessons/{lessonId}/history` | UI-SCH-04, UI-SES-03, UI-SES-05 |
| 44 | `PATCH /lessons/{lessonId}` | UI-SCH-04 |
| 45 | `POST /lessons/{lessonId}/reschedule/preview` | UI-SCH-05 |
| 46 | `POST /lessons/{lessonId}/reschedule` | UI-SCH-05 |
| 47 | `POST /lessons/{lessonId}/cancel` | UI-SCH-06 |
| 48 | `GET /schedule-generation-attempts` | UI-SCH-07 |
| 49 | `POST /lessons/{lessonId}/confirm` | UI-SES-02 |
| 50 | `POST /lessons/{lessonId}/status/preview` | UI-SES-03 |
| 51 | `POST /lessons/{lessonId}/status-adjustments` | UI-SES-03 |
| 52 | `PATCH /lessons/{lessonId}/notes` | UI-SES-04 |
| 53 | `POST /lessons/{lessonId}/fee/preview` | UI-SES-05 |
| 54 | `PATCH /lessons/{lessonId}/fee` | UI-SES-05 |
| 55 | `GET /billing-periods` | UI-FEE-01 |
| 56 | `GET /tuition/summary` | UI-FEE-01 |
| 57 | `GET /tuition/students/{studentId}/periods/{periodId}` | UI-FEE-02 |
| 58 | `GET /tuition/statements/{statementId}/adjustments` | UI-FEE-02 |
| 59 | `POST /tuition/students/{studentId}/periods/{periodId}/draft` | UI-FEE-03 |
| 60 | `POST /tuition/statements/{statementId}/adjustments/preview` | UI-FEE-03 |
| 61 | `POST /tuition/statements/{statementId}/adjustments` | UI-FEE-03 |
| 62 | `PATCH /tuition/statements/{statementId}/adjustments/{adjustmentKey}` | UI-FEE-03 |
| 63 | `POST /tuition/statements/{statementId}/adjustments/{adjustmentKey}/void` | UI-FEE-03 |
| 64 | `GET /tuition/students/{studentId}/periods/{periodId}/preview` | UI-FEE-04 |
| 65 | `POST /tuition/students/{studentId}/periods/{periodId}/finalize` | UI-FEE-05 |
| 66 | `POST /tuition/statements/{statementId}/corrections/preview` | UI-FEE-06 |
| 67 | `POST /tuition/statements/{statementId}/corrections` | UI-FEE-06 |
| 68 | `GET /tuition/statements/{statementId}/versions` | UI-FEE-07 |
| 69 | `GET /tuition/statements/{statementId}/versions/{versionNo}` | UI-FEE-07 |
| 70 | `POST /tuition/students/{studentId}/periods/{periodId}/export` | UI-FEE-08 |
| 71 | `POST /payments/preview` | UI-PAY-01 |
| 72 | `POST /payments` | UI-PAY-01 |
| 73 | `GET /payments/{paymentId}` | UI-PAY-02, UI-PAY-05 |
| 74 | `GET /payments/{paymentId}/history` | UI-PAY-02, UI-PAY-05 |
| 75 | `POST /payments/{paymentId}/preview` | UI-PAY-02 |
| 76 | `PATCH /payments/{paymentId}` | UI-PAY-02 |
| 77 | `POST /payments/{paymentId}/void` | UI-PAY-02 |
| 78 | `GET /debts/{statementId}` | UI-PAY-03, UI-PAY-04 |
| 79 | `GET /students/{studentId}/debts` | UI-PAY-04 |
| 80 | `GET /notifications` | UI-NTF-01 |
| 81 | `GET /notifications/unread-count` | UI-NTF-01, UI-DSH-01 |
| 82 | `GET /notifications/{notificationId}` | UI-NTF-01 |
| 83 | `PATCH /notifications/{notificationId}/read` | UI-NTF-01 |
| 84 | `GET /reports/teaching` | UI-RPT-01 |
| 85 | `GET /reports/tuition` | UI-RPT-02 |
| 86 | `GET /reports/income` | UI-RPT-03 |
| 87 | `GET /reports/debts` | UI-RPT-04 |
| 88 | `GET /dashboard/teaching` | UI-DSH-01 |
| 89 | `GET /dashboard/tasks` | UI-DSH-01 |
| 90 | `GET /dashboard/finance` | UI-DSH-01 |

## 6. Kiểm thử tích hợp tối thiểu

- [ ] Kiểm tra phiên hết hạn/đăng xuất, truy cập ID ngoài quyền, dữ liệu nhạy cảm không lộ.
- [ ] Tạo học sinh → phí hiệu lực → lịch cố định → sinh buổi không trùng → chuyển/hủy không tái sinh.
- [ ] Xác nhận đã dạy/nghỉ → sửa trạng thái → tổng dự kiến đúng; kỳ chốt không bị sửa trực tiếp.
- [ ] Preview lỗi thời → chốt bị từ chối; hai yêu cầu chốt đồng thời chỉ tạo một bản gốc.
- [ ] Trả một phần/đủ, sửa giao dịch, phân bổ nhiều kỳ nếu duyệt; số dư, thực thu và báo cáo khớp.
- [ ] Nhắc lịch đổi/hủy, nhắc xác nhận, nhắc tổng kết/nợ; chạy lặp không tạo thông báo trùng.
- [ ] Kiểm tra ranh giới tháng/múi giờ, ngày đến hạn và dữ liệu rỗng/lỗi tải.
- [ ] Nếu duyệt FR-FEE-007/009, kiểm tra phiên bản lịch sử, dư tiền và xuất đúng snapshot.

## 7. Tổng kết

- 45 màn hình/nhóm tương tác (bao gồm hộp thoại và tab).
- 90 cặp method + endpoint duy nhất (chuẩn hóa đường dẫn tham số).
- 53/53 mã FR được ánh xạ; các FR tự động có tác vụ nội bộ ở mục 4.
- Thứ tự nhóm theo file `thu_tu_code_module.md`.
- Không bổ sung bảng riêng cho báo cáo, dashboard hoặc công nợ.
- Thiết kế API chưa được triển khai hoặc chạy kiểm thử; cần chốt cơ chế xác thực, chính sách mở rộng, schema OpenAPI, và giải pháp idempotency cho những thao tác chưa có cột tương ứng trước khi code.
