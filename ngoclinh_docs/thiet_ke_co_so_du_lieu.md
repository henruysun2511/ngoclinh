# THIẾT KẾ CƠ SỞ DỮ LIỆU – WEBSITE QUẢN LÝ GIA SƯ

**Phiên bản:** 1.0 – Bản thiết kế đề xuất  
**Căn cứ:** [SRS – Đặc tả nghiệp vụ](https://docs.google.com/document/d/1rtkKlFNHjKTuQ5Jl39MLcOOadq3reNhj4_DvwnU45Kg/edit?tab=t.h1ya8v43k15v), Chương 3 (53 FR); [Danh sách chức năng](https://docs.google.com/document/d/1rtkKlFNHjKTuQ5Jl39MLcOOadq3reNhj4_DvwnU45Kg/edit?tab=t.fc46ba1a9eht).  
**Hệ quản trị đề xuất:** PostgreSQL; đây là thiết kế logic/định hướng vật lý, không phải yêu cầu công nghệ đã được khách hàng duyệt.

## 1. Lược đồ quan hệ (ERD)

Sơ đồ ERD được nhúng trực tiếp dưới dạng Mermaid, có thể hiển thị trên GitHub hoặc trình đọc Markdown hỗ trợ Mermaid.

```mermaid
erDiagram
    direction LR
    USERS ||--o{ AUTH_SESSIONS : user_id
    USERS ||--o{ PASSWORD_RESET_TOKENS : user_id
    USERS ||--o{ STUDENTS : user_id
    STUDENTS ||--o{ STUDENT_STATUS_HISTORY : student_id
    USERS ||--o{ STUDENT_STATUS_HISTORY : changed_by
    STUDENTS ||--o{ STUDENT_FEE_RATES : student_id
    USERS ||--o{ STUDENT_FEE_RATES : created_by
    STUDENTS ||--o{ RECURRING_SCHEDULES : student_id
    RECURRING_SCHEDULES |o--o{ RECURRING_SCHEDULES : previous_id
    USERS ||--o{ LESSONS : user_id
    STUDENTS ||--o{ LESSONS : student_id
    RECURRING_SCHEDULES |o--o{ LESSONS : recurring_schedule_id
    STUDENT_FEE_RATES |o--o{ LESSONS : fee_rate_id
    LESSONS ||--o{ LESSON_HISTORY : lesson_id
    USERS |o--o{ LESSON_HISTORY : actor_id
    RECURRING_SCHEDULES ||--o{ SCHEDULE_GENERATION_ATTEMPTS : recurring_schedule_id
    LESSONS |o--o{ SCHEDULE_GENERATION_ATTEMPTS : lesson_id
    USERS ||--o{ BILLING_SETTINGS : user_id
    USERS ||--o{ REMINDER_SETTINGS : user_id
    USERS ||--o{ TUITION_TEMPLATES : user_id
    USERS ||--o{ BILLING_PERIODS : user_id
    BILLING_SETTINGS ||--o{ BILLING_PERIODS : billing_setting_id
    STUDENTS ||--o{ TUITION_STATEMENTS : student_id
    BILLING_PERIODS ||--o{ TUITION_STATEMENTS : period_id
    TUITION_STATEMENTS ||--o{ TUITION_ADJUSTMENTS : statement_id
    USERS ||--o{ TUITION_ADJUSTMENTS : created_by
    TUITION_STATEMENTS ||--o{ TUITION_STATEMENT_VERSIONS : statement_id
    TUITION_TEMPLATES |o--o{ TUITION_STATEMENT_VERSIONS : template_id
    USERS ||--o{ TUITION_STATEMENT_VERSIONS : closed_by
    TUITION_STATEMENT_VERSIONS ||--o{ TUITION_STATEMENT_ITEMS : statement_version_id
    LESSONS |o--o{ TUITION_STATEMENT_ITEMS : lesson_id
    TUITION_ADJUSTMENTS |o--o{ TUITION_STATEMENT_ITEMS : adjustment_id
    STUDENTS ||--o{ PAYMENTS : student_id
    USERS ||--o{ PAYMENTS : recorded_by
    PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : payment_id
    TUITION_STATEMENTS ||--o{ PAYMENT_ALLOCATIONS : statement_id
    PAYMENTS ||--o{ PAYMENT_HISTORY : payment_id
    USERS ||--o{ PAYMENT_HISTORY : actor_id
    USERS ||--o{ NOTIFICATIONS : user_id
    REMINDER_SETTINGS |o--o{ NOTIFICATIONS : reminder_setting_id
    LESSONS |o--o{ NOTIFICATIONS : lesson_id
    BILLING_PERIODS |o--o{ NOTIFICATIONS : period_id
    TUITION_STATEMENTS |o--o{ NOTIFICATIONS : statement_id
    USERS {
        uuid id PK
    }
    AUTH_SESSIONS {
        uuid id PK
        uuid user_id FK
    }
    PASSWORD_RESET_TOKENS {
        uuid id PK
        uuid user_id FK
    }
    STUDENTS {
        uuid id PK
        uuid user_id FK
    }
    STUDENT_STATUS_HISTORY {
        uuid id PK
        uuid student_id FK
        varchar status
        date effective_from
        uuid changed_by FK
    }
    STUDENT_FEE_RATES {
        uuid id PK
        uuid student_id FK
        bigint amount
        date valid_from
        uuid created_by FK
    }
    RECURRING_SCHEDULES {
        uuid id PK
        uuid student_id FK
        uuid previous_id FK
        date valid_from
    }
    LESSONS {
        uuid id PK
        uuid user_id FK
        uuid student_id FK
        uuid recurring_schedule_id FK
        text occurrence_key
        timestamptz start_at
        varchar status
        uuid fee_rate_id FK
    }
    LESSON_HISTORY {
        uuid id PK
        uuid lesson_id FK
        uuid actor_id FK
    }
    SCHEDULE_GENERATION_ATTEMPTS {
        uuid id PK
        uuid recurring_schedule_id FK
        text occurrence_key
        uuid lesson_id FK
    }
    BILLING_SETTINGS {
        uuid id PK
        uuid user_id FK
        date valid_from
    }
    REMINDER_SETTINGS {
        uuid id PK
        uuid user_id FK
    }
    TUITION_TEMPLATES {
        uuid id PK
        uuid user_id FK
        integer version_no
    }
    BILLING_PERIODS {
        uuid id PK
        uuid user_id FK
        uuid billing_setting_id FK
        date period_start
        date period_end
    }
    TUITION_STATEMENTS {
        uuid id PK
        uuid student_id FK
        uuid period_id FK
        varchar status
        date due_date
    }
    TUITION_ADJUSTMENTS {
        uuid id PK
        uuid statement_id FK
        integer version_no
        bigint amount
        varchar status
        uuid created_by FK
    }
    TUITION_STATEMENT_VERSIONS {
        uuid id PK
        uuid statement_id FK
        integer version_no
        uuid template_id FK
        bigint total_due
        uuid closed_by FK
    }
    TUITION_STATEMENT_ITEMS {
        uuid id PK
        uuid statement_version_id FK
        uuid lesson_id FK
        uuid adjustment_id FK
        bigint amount
    }
    PAYMENTS {
        uuid id PK
        uuid student_id FK
        date received_date
        bigint amount
        varchar status
        uuid recorded_by FK
    }
    PAYMENT_ALLOCATIONS {
        uuid id PK
        uuid payment_id FK
        uuid statement_id FK
        bigint amount
    }
    PAYMENT_HISTORY {
        uuid id PK
        uuid payment_id FK
        uuid actor_id FK
    }
    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        uuid reminder_setting_id FK
        uuid lesson_id FK
        uuid period_id FK
        uuid statement_id FK
        text dedup_key
        varchar status
    }
```

*Hình 1. Lược đồ quan hệ cơ sở dữ liệu gồm 22 bảng; thể hiện PK, FK và các thuộc tính trọng yếu.*

### 1.2. Ký hiệu và nguyên tắc

- PK: khóa chính; FK: khóa ngoại; NN: NOT NULL; NULL: cho phép bỏ trống; UQ: UNIQUE; CHECK: ràng buộc kiểm tra.
- Một giáo viên sở hữu nhiều học sinh; mỗi buổi thuộc đúng một học sinh. Thiết kế chưa hỗ trợ lớp nhóm hoặc mức phí theo từng môn riêng.
- UUID cho định danh; tiền VND dùng bigint nguyên đồng, không dùng float. Thời điểm lưu bằng timestamptz, ngày nghiệp vụ bằng date, lịch lặp dùng time địa phương.
- Mỗi quan hệ FK mặc định ON DELETE RESTRICT/NO ACTION để bảo toàn lịch sử; không cascade xóa hồ sơ, học phí, thanh toán. Phiên đăng nhập/token có thể dọn theo chính sách lưu trữ.
- Mỗi cột NN có giá trị bắt buộc; timestamp tạo/cập nhật có thể đặt mặc định now(), UUID sinh tại DB hoặc ứng dụng; các mặc định không nêu cần thống nhất khi viết migration.
- Các bảng snapshot và lịch sử là chủ ý phi chuẩn hóa để bảo toàn chứng từ; không lấy snapshot cũ làm dữ liệu hiện hành.

## 2. Danh sách bảng

| STT | Tên bảng | Nhóm | Mục đích | Ánh xạ FR |
|---:|---|---|---|---|
| 1 | `users` | Tài khoản và cấu hình | Tài khoản và hồ sơ gia sư; thông tin xác thực tách biệt email liên hệ. | ACC-001–003 |
| 2 | `auth_sessions` | Tài khoản và cấu hình | Quản lý phiên xác thực có thể thu hồi. | ACC-001, ACC-002 |
| 3 | `password_reset_tokens` | Tài khoản và cấu hình | Thông tin xác minh khôi phục mật khẩu dùng một lần. | ACC-002 |
| 4 | `students` | Học sinh và lịch dạy | Hồ sơ học sinh do một giáo viên quản lý; không xóa khi ngừng học. | STU-001–006 |
| 5 | `student_status_history` | Học sinh và lịch dạy | Lịch sử trạng thái học sinh theo ngày hiệu lực, bao gồm trạng thái ban đầu. | STU-004, SCH-003 |
| 6 | `student_fee_rates` | Học sinh và lịch dạy | Lịch sử mức phí mặc định của học sinh theo thời gian hiệu lực. | STU-006, SES-005, FEE-001 |
| 7 | `recurring_schedules` | Học sinh và lịch dạy | Mỗi dòng là một khung giờ lặp hằng tuần có thời gian hiệu lực; lịch sử sửa mẫu được giữ bằng dòng kế tiếp. | SCH-002, SCH-003, SCH-008 |
| 8 | `lessons` | Học sinh và lịch dạy | Buổi học nghiệp vụ duy nhất; lịch chuyển cập nhật cùng dòng, không sinh buổi tính phí thứ hai. | SCH-001–008, SES-001–005, FEE-001 |
| 9 | `lesson_history` | Học sinh và lịch dạy | Nhật ký thay đổi lịch, trạng thái, ghi chú và phí của từng buổi; lưu trước/sau và lý do. | SCH-005–007, SES-001–005 |
| 10 | `schedule_generation_attempts` | Học sinh và lịch dạy | Lưu kết quả từng lần sinh lịch, bỏ qua hoặc lỗi; giúp rà soát xung đột và chạy lại. | SCH-003, SCH-008 |
| 11 | `billing_settings` | Tài khoản và cấu hình | Lịch sử cấu hình kỳ tổng kết và quy tắc hạn thanh toán theo hiệu lực. | CFG-002, CFG-003 |
| 12 | `reminder_settings` | Tài khoản và cấu hình | Cấu hình bật/tắt, thời gian và kênh theo từng loại nhắc nhở. | CFG-001, NTF-001–004 |
| 13 | `tuition_templates` | Tài khoản và cấu hình | Phiên bản mẫu hiển thị học phí, chỉ thay đổi trình bày; tùy chỉnh là phạm vi đề xuất. | CFG-004, FEE-005, FEE-009 |
| 14 | `billing_periods` | Học phí và thanh toán | Kỳ học phí có ranh giới cố định, dùng gán ngày dạy vào một kỳ duy nhất. | CFG-002, FEE-002, FEE-006 |
| 15 | `tuition_statements` | Học phí và thanh toán | Một bảng học phí cho một học sinh/kỳ, giữ khóa khoản phải thu ổn định từ dự kiến đến chốt. | FEE-002–008, PAY-001–005 |
| 16 | `tuition_adjustments` | Học phí và thanh toán | Khoản cộng/giảm riêng cho bảng dự kiến, có lịch sử phiên bản. | FEE-004, FEE-005, FEE-006 |
| 17 | `tuition_statement_versions` | Học phí và thanh toán | Ảnh chụp bất biến của bảng đã chốt, hỗ trợ điều chỉnh sau chốt nếu được duyệt. | FEE-006–009, PAY-003 |
| 18 | `tuition_statement_items` | Học phí và thanh toán | Các dòng chi tiết bất biến của mỗi bản chốt: buổi học và khoản điều chỉnh, kể cả buổi không thu phí để đối chiếu. | FEE-003, FEE-005–009 |
| 19 | `payments` | Học phí và thanh toán | Giao dịch thực nhận do giáo viên ghi nhận thủ công; dữ liệu hiện hành, có thể điều chỉnh qua lịch sử. | PAY-001–003, PAY-006, RPT-003 |
| 20 | `payment_allocations` | Học phí và thanh toán | Phân bổ một giao dịch cho một hoặc nhiều khoản học phí đã chốt; nguồn tính số đã trả và công nợ. | PAY-001–005 |
| 21 | `payment_history` | Học phí và thanh toán | Lịch sử ghi nhận/sửa/hủy giao dịch, gồm snapshot các khoản phân bổ trước/sau. | PAY-002, PAY-006 |
| 22 | `notifications` | Thông báo | Hàng đợi và lịch sử nhắc nhở, hỗ trợ chống trùng, hủy nhắc chưa gửi, trạng thái đọc và liên kết đối tượng. | NTF-001–005, CFG-001 |

## 3. Mô tả chi tiết các bảng

### 3.1. Bảng `users`

**Mục đích:** Tài khoản và hồ sơ gia sư; thông tin xác thực tách biệt email liên hệ.  
**Yêu cầu liên quan:** ACC-001–003.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh giáo viên |
| `login_email` | `varchar(254)` | NN, UQ | Email đăng nhập (đề xuất chọn email làm định danh) |
| `password_hash` | `text` | NN | Mật khẩu đã băm, không lưu mật khẩu rõ |
| `full_name` | `varchar(100)` | NN | Họ tên giáo viên |
| `phone` | `varchar(32)` | NULL | Điện thoại liên hệ |
| `contact_email` | `varchar(254)` | NULL | Email liên hệ, không tự đổi email đăng nhập |
| `avatar_key` | `text` | NULL | Đường dẫn hoặc khóa lưu ảnh đại diện |
| `role` | `enum(admin,tutor)` | NN, default tutor | Vai trò cố định; admin quản trị, tutor chỉ truy cập dữ liệu mình sở hữu |
| `is_active` | `boolean` | NN, default true | Cho phép đăng nhập |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |
| `updated_at` | `timestamptz` | NN | Thời điểm cập nhật |
| `row_version` | `integer` | NN, default 1 | Kiểm soát ghi đè đồng thời |

*Bảng 1. Mô tả cấu trúc bảng users*

**Ràng buộc bổ sung:** Email đăng nhập chuẩn hóa không phân biệt hoa thường; kiểm tra định dạng và kích thước ảnh tại tầng ứng dụng.

### 3.2. Bảng `auth_sessions`

**Mục đích:** Quản lý phiên xác thực có thể thu hồi.  
**Yêu cầu liên quan:** ACC-001, ACC-002.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh phiên |
| `user_id` | `uuid` | FK → users.id, NN | Tài khoản sở hữu |
| `refresh_token_hash` | `text` | NN, UQ | Bản băm token phiên (nếu sử dụng token) |
| `created_at` | `timestamptz` | NN | Thời điểm cấp |
| `expires_at` | `timestamptz` | NN | Hạn sử dụng |
| `revoked_at` | `timestamptz` | NULL | Thời điểm thu hồi |

*Bảng 2. Mô tả cấu trúc bảng auth_sessions*

**Ràng buộc bổ sung:** Hết hạn hoặc revoked_at khác NULL thì không còn hiệu lực; chính sách thu hồi sau đổi mật khẩu cần thống nhất.

### 3.3. Bảng `password_reset_tokens`

**Mục đích:** Thông tin xác minh khôi phục mật khẩu dùng một lần.  
**Yêu cầu liên quan:** ACC-002.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh yêu cầu |
| `user_id` | `uuid` | FK → users.id, NN | Tài khoản |
| `token_hash` | `text` | NN, UQ | Bản băm mã/token xác minh |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |
| `expires_at` | `timestamptz` | NN | Hạn sử dụng |
| `used_at` | `timestamptz` | NULL | Thời điểm đã dùng |
| `revoked_at` | `timestamptz` | NULL | Thời điểm vô hiệu |

*Bảng 3. Mô tả cấu trúc bảng password_reset_tokens*

**Ràng buộc bổ sung:** Không lưu mã xác minh dạng rõ. Kênh gửi và hạn dùng là quyết định chưa chốt.

### 3.4. Bảng `students`

**Mục đích:** Hồ sơ học sinh do một giáo viên quản lý; không xóa khi ngừng học.  
**Yêu cầu liên quan:** STU-001–006.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh học sinh |
| `user_id` | `uuid` | FK → users.id, NN | Giáo viên sở hữu |
| `full_name` | `varchar(100)` | NN | Họ tên |
| `class_name` | `varchar(100)` | NULL | Lớp (tùy chọn) |
| `subject` | `varchar(150)` | NULL | Môn học mô tả (tùy chọn) |
| `start_date` | `date` | NULL | Ngày bắt đầu học (tùy chọn) |
| `student_phone` | `varchar(32)` | NULL | Điện thoại học sinh |
| `student_email` | `varchar(254)` | NULL | Email học sinh |
| `guardian_name` | `varchar(100)` | NULL | Tên người liên hệ/phụ huynh |
| `guardian_phone` | `varchar(32)` | NULL | Điện thoại phụ huynh |
| `guardian_email` | `varchar(254)` | NULL | Email phụ huynh |
| `notes` | `text` | NULL | Ghi chú |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |
| `updated_at` | `timestamptz` | NN | Thời điểm cập nhật |
| `row_version` | `integer` | NN, default 1 | Phiên bản ghi |

*Bảng 4. Mô tả cấu trúc bảng students*

**Ràng buộc bổ sung:** Trạng thái hiệu lực đọc từ student_status_history. Không đặt UNIQUE cho họ tên; chỉ cảnh báo hồ sơ tương tự. Mô hình một học sinh/buổi; môn học chưa là thực thể tính phí độc lập.

### 3.5. Bảng `student_status_history`

**Mục đích:** Lịch sử trạng thái học sinh theo ngày hiệu lực, bao gồm trạng thái ban đầu.  
**Yêu cầu liên quan:** STU-004, SCH-003.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh lần thay đổi |
| `student_id` | `uuid` | FK → students.id, NN | Học sinh |
| `status` | `varchar(20)` | NN | ACTIVE, PAUSED, STOPPED |
| `effective_from` | `date` | NN | Ngày hiệu lực |
| `reason` | `text` | NULL | Lý do thay đổi |
| `changed_by` | `uuid` | FK → users.id, NN | Giáo viên thao tác |
| `created_at` | `timestamptz` | NN | Thời điểm ghi nhận |

*Bảng 5. Mô tả cấu trúc bảng student_status_history*

**Ràng buộc bổ sung:** UQ(student_id, effective_from); trạng thái tại ngày D là bản có effective_from lớn nhất không vượt D. Sửa thay đổi đã lên lịch phải có kiểm soát/audit; không tự xóa buổi tương lai.

### 3.6. Bảng `student_fee_rates`

**Mục đích:** Lịch sử mức phí mặc định của học sinh theo thời gian hiệu lực.  
**Yêu cầu liên quan:** STU-006, SES-005, FEE-001.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh mức phí |
| `student_id` | `uuid` | FK → students.id, NN | Học sinh |
| `amount` | `bigint` | NN, CHECK >= 0 | Mức phí một buổi (VND) |
| `valid_from` | `date` | NN | Ngày hiệu lực đầu |
| `valid_to` | `date` | NULL | Ngày hết hiệu lực loại trừ, NULL là chưa xác định |
| `reason` | `text` | NULL | Lý do đổi mức phí |
| `created_by` | `uuid` | FK → users.id, NN | Giáo viên ghi nhận |
| `created_at` | `timestamptz` | NN | Thời điểm lưu |

*Bảng 6. Mô tả cấu trúc bảng student_fee_rates*

**Ràng buộc bổ sung:** CHECK(valid_to IS NULL OR valid_to > valid_from); khoảng [valid_from,valid_to) cùng học sinh không giao nhau. 0 đồng chỉ khi chính sách miễn phí được duyệt.

### 3.7. Bảng `recurring_schedules`

**Mục đích:** Mỗi dòng là một khung giờ lặp hằng tuần có thời gian hiệu lực; lịch sử sửa mẫu được giữ bằng dòng kế tiếp.  
**Yêu cầu liên quan:** SCH-002, SCH-003, SCH-008.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh phiên bản khung lịch |
| `student_id` | `uuid` | FK → students.id, NN | Học sinh |
| `previous_id` | `uuid` | FK → recurring_schedules.id, NULL | Phiên bản trước của cùng khung lịch |
| `series_key` | `uuid` | NN | Định danh ổn định của chuỗi lặp |
| `weekday` | `smallint` | NN, CHECK 1..7 | Thứ ISO, 1 là thứ Hai |
| `start_time` | `time` | NN | Giờ bắt đầu địa phương |
| `end_time` | `time` | NN | Giờ kết thúc địa phương |
| `valid_from` | `date` | NN | Ngày bắt đầu hiệu lực |
| `valid_to` | `date` | NULL | Ngày hết hiệu lực loại trừ |
| `notes` | `text` | NULL | Ghi chú |
| `created_at` | `timestamptz` | NN | Thời điểm tạo phiên bản |

*Bảng 7. Mô tả cấu trúc bảng recurring_schedules*

**Ràng buộc bổ sung:** CHECK(end_time > start_time); khoảng hiệu lực hợp lệ; UQ(series_key, valid_from). Cùng series_key không chồng khoảng hiệu lực; khóa theo giáo viên khi kiểm tra xung đột mẫu lặp. Khi sửa mẫu, đóng hiệu lực cũ và tạo phiên bản mới, không xóa mẫu cũ.

### 3.8. Bảng `lessons`

**Mục đích:** Buổi học nghiệp vụ duy nhất; lịch chuyển cập nhật cùng dòng, không sinh buổi tính phí thứ hai.  
**Yêu cầu liên quan:** SCH-001–008, SES-001–005, FEE-001.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh buổi học |
| `user_id` | `uuid` | FK → users.id, NN | Giáo viên, phục vụ khóa phạm vi lịch |
| `student_id` | `uuid` | FK → students.id, NN | Học sinh |
| `recurring_schedule_id` | `uuid` | FK → recurring_schedules.id, NULL | Phiên bản mẫu sinh buổi; NULL nếu phát sinh |
| `occurrence_key` | `text` | NULL | Khóa ổn định của lần xuất hiện gốc, gồm series_key và ngày gốc |
| `source` | `varchar(16)` | NN | RECURRING hoặc MANUAL |
| `start_at` | `timestamptz` | NN | Thời điểm dạy hiện hành |
| `end_at` | `timestamptz` | NN | Thời điểm kết thúc hiện hành |
| `status` | `varchar(20)` | NN | PENDING, TAUGHT, ABSENT, CANCELLED |
| `fee_rate_id` | `uuid` | FK → student_fee_rates.id, NULL | Mức phí mặc định đã tham chiếu khi áp dụng |
| `base_fee` | `bigint` | NULL, CHECK >= 0 | Giá mặc định đã chụp; NULL nếu chưa có |
| `applied_fee` | `bigint` | NN, CHECK >= 0 | Mức phí áp dụng đã xác định cho buổi |
| `fee_source` | `varchar(16)` | NN | DEFAULT hoặc OVERRIDE |
| `charge_amount` | `bigint` | NULL, CHECK >= 0 | Phí phát sinh theo trạng thái; NULL nếu chưa phát sinh/chưa xử lý |
| `notes` | `text` | NULL | Ghi chú buổi |
| `confirmed_at` | `timestamptz` | NULL | Thời điểm xác nhận đã dạy/nghỉ |
| `schedule_revision` | `integer` | NN, default 1 | Phiên bản thời gian dùng tạo nhắc |
| `request_key` | `uuid` | NN, UQ | Khóa chống tạo lặp theo thao tác |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |
| `updated_at` | `timestamptz` | NN | Thời điểm cập nhật |
| `row_version` | `integer` | NN, default 1 | Kiểm soát đồng thời |

*Bảng 8. Mô tả cấu trúc bảng lessons*

**Ràng buộc bổ sung:** CHECK(end_at > start_at); UNIQUE(occurrence_key) WHERE occurrence_key IS NOT NULL; nguồn RECURRING bắt buộc có mẫu và khóa lần xuất hiện, MANUAL không có. Kiểm tra học sinh/mẫu/mức phí thuộc đúng chủ sở hữu. charge_amount: TAUGHT = applied_fee; ABSENT mặc định 0 (ngoại lệ chỉ khi duyệt); PENDING/CANCELLED = NULL. Giá trị phí chưa hợp lệ phải chặn tạo/xác nhận, không tự gán 0. Giữ occurrence_key khi chuyển/hủy; không đổi student_id.

### 3.9. Bảng `lesson_history`

**Mục đích:** Nhật ký thay đổi lịch, trạng thái, ghi chú và phí của từng buổi; lưu trước/sau và lý do.  
**Yêu cầu liên quan:** SCH-005–007, SES-001–005.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh sự kiện |
| `lesson_id` | `uuid` | FK → lessons.id, NN | Buổi học |
| `actor_id` | `uuid` | FK → users.id, NULL | Giáo viên; NULL nếu tác vụ hệ thống |
| `change_type` | `varchar(24)` | NN | RESCHEDULE, CANCEL, STATUS, FEE, NOTE, UPDATE |
| `before_data` | `jsonb` | NN | Giá trị trước thay đổi |
| `after_data` | `jsonb` | NN | Giá trị sau thay đổi |
| `reason` | `text` | NULL | Lý do; bắt buộc với sửa trạng thái/phí |
| `created_at` | `timestamptz` | NN | Thời điểm ghi nhận |

*Bảng 9. Mô tả cấu trúc bảng lesson_history*

**Ràng buộc bổ sung:** Nhật ký chỉ thêm; không dùng làm nguồn tổng phí hiện hành. Đổi trạng thái/phí và ghi nhật ký trong cùng giao dịch.

### 3.10. Bảng `schedule_generation_attempts`

**Mục đích:** Lưu kết quả từng lần sinh lịch, bỏ qua hoặc lỗi; giúp rà soát xung đột và chạy lại.  
**Yêu cầu liên quan:** SCH-003, SCH-008.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh lần thử |
| `recurring_schedule_id` | `uuid` | FK → recurring_schedules.id, NN | Mẫu được xử lý |
| `occurrence_key` | `text` | NN | Lần xuất hiện dự kiến |
| `lesson_id` | `uuid` | FK → lessons.id, NULL | Buổi đã tạo hoặc đã tồn tại |
| `result` | `varchar(20)` | NN | CREATED, SKIPPED, CONFLICT, FAILED |
| `reason` | `text` | NULL | Nguyên nhân bỏ qua/lỗi |
| `attempted_at` | `timestamptz` | NN | Thời điểm thử |

*Bảng 10. Mô tả cấu trúc bảng schedule_generation_attempts*

**Ràng buộc bổ sung:** Cho phép nhiều lần thử một occurrence_key; lessons mới là nơi bảo đảm không tạo trùng.

### 3.11. Bảng `billing_settings`

**Mục đích:** Lịch sử cấu hình kỳ tổng kết và quy tắc hạn thanh toán theo hiệu lực.  
**Yêu cầu liên quan:** CFG-002, CFG-003.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh phiên bản cấu hình |
| `user_id` | `uuid` | FK → users.id, NN | Giáo viên |
| `valid_from` | `date` | NN | Ngày hiệu lực |
| `valid_to` | `date` | NULL | Ngày hết hiệu lực loại trừ |
| `timezone` | `varchar(64)` | NN | Múi giờ nghiệp vụ, đề xuất Asia/Ho_Chi_Minh |
| `period_mode` | `varchar(20)` | NN | CALENDAR_MONTH; chế độ khác cần duyệt |
| `due_rule` | `varchar(24)` | NN | DAYS_AFTER_CLOSE hoặc FIXED_DAY (cần chốt) |
| `due_value` | `smallint` | NN | Số ngày hoặc ngày trong tháng tùy quy tắc |
| `created_at` | `timestamptz` | NN | Thời điểm lưu |

*Bảng 11. Mô tả cấu trúc bảng billing_settings*

**Ràng buộc bổ sung:** Không giao khoảng hiệu lực cùng giáo viên; CHECK theo từng due_rule (FIXED_DAY 1..31, DAYS_AFTER_CLOSE >=0). Ngày cố định rơi trước ngày chốt hoặc tháng ngắn phải xử lý theo chính sách được duyệt. Không hồi tố khoản đã chốt.

### 3.12. Bảng `reminder_settings`

**Mục đích:** Cấu hình bật/tắt, thời gian và kênh theo từng loại nhắc nhở.  
**Yêu cầu liên quan:** CFG-001, NTF-001–004.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh cấu hình |
| `user_id` | `uuid` | FK → users.id, NN | Giáo viên |
| `type` | `varchar(24)` | NN | BEFORE_LESSON, CONFIRM_LESSON, BILLING, DEBT |
| `channel` | `varchar(20)` | NN | IN_APP mặc định đề xuất; kênh khác khi duyệt |
| `is_enabled` | `boolean` | NN | Bật/tắt nhắc |
| `offset_minutes` | `integer` | NULL | Nhắc trước giờ hoặc chờ sau buổi |
| `repeat_minutes` | `integer` | NULL | Khoảng nhắc lại nếu được duyệt |
| `billing_day` | `smallint` | NULL | Ngày nhắc tổng kết trong tháng |
| `local_time` | `time` | NULL | Giờ địa phương cho nhắc theo ngày |
| `late_reminder_enabled` | `boolean` | NN, default false | Cho phép nhắc muộn theo chính sách |
| `updated_at` | `timestamptz` | NN | Thời điểm lưu |
| `row_version` | `integer` | NN, default 1 | Phiên bản cấu hình |

*Bảng 12. Mô tả cấu trúc bảng reminder_settings*

**Ràng buộc bổ sung:** UQ(user_id,type,channel); kiểm tra trường theo loại, offset >0 cho BEFORE_LESSON, >=0 cho CONFIRM_LESSON, repeat >0 nếu có. Tắt hoặc đổi cấu hình hủy/lập lại nhắc chưa gửi, không xóa lịch sử đã gửi.

### 3.13. Bảng `tuition_templates`

**Mục đích:** Phiên bản mẫu hiển thị học phí, chỉ thay đổi trình bày; tùy chỉnh là phạm vi đề xuất.  
**Yêu cầu liên quan:** CFG-004, FEE-005, FEE-009.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh mẫu |
| `user_id` | `uuid` | FK → users.id, NN | Giáo viên |
| `version_no` | `integer` | NN, CHECK > 0 | Số phiên bản mẫu |
| `title` | `varchar(150)` | NN | Tiêu đề |
| `teacher_display_name` | `varchar(100)` | NULL | Tên hiển thị |
| `payment_instructions` | `text` | NULL | Hướng dẫn thanh toán/lời nhắn |
| `display_options` | `jsonb` | NN | Tùy chọn trình bày được cho phép |
| `is_current` | `boolean` | NN | Mẫu đang dùng |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |

*Bảng 13. Mô tả cấu trúc bảng tuition_templates*

**Ràng buộc bổ sung:** UQ(user_id, version_no); tối đa một is_current=true mỗi giáo viên. Không cho ẩn trường bắt buộc; giữ mẫu lịch sử, không sửa số tiền.

### 3.14. Bảng `billing_periods`

**Mục đích:** Kỳ học phí có ranh giới cố định, dùng gán ngày dạy vào một kỳ duy nhất.  
**Yêu cầu liên quan:** CFG-002, FEE-002, FEE-006.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh kỳ |
| `user_id` | `uuid` | FK → users.id, NN | Giáo viên |
| `billing_setting_id` | `uuid` | FK → billing_settings.id, NN | Cấu hình dùng xác định kỳ |
| `period_start` | `date` | NN | Ngày đầu kỳ, bao gồm |
| `period_end` | `date` | NN | Ngày đầu kỳ sau, loại trừ |
| `label` | `varchar(30)` | NN | Nhãn kỳ, ví dụ 2026-12 |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |

*Bảng 14. Mô tả cấu trúc bảng billing_periods*

**Ràng buộc bổ sung:** CHECK(period_end > period_start); UQ(user_id,period_start); không chồng lấn kỳ cùng giáo viên. Kỳ tháng lịch phải từ ngày 1 đến ngày 1 tháng tiếp theo; nếu mở rộng phải bảo đảm không có khoảng trống.

### 3.15. Bảng `tuition_statements`

**Mục đích:** Một bảng học phí cho một học sinh/kỳ, giữ khóa khoản phải thu ổn định từ dự kiến đến chốt.  
**Yêu cầu liên quan:** FEE-002–008, PAY-001–005.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh bảng / khoản phải thu sau chốt |
| `student_id` | `uuid` | FK → students.id, NN | Học sinh |
| `period_id` | `uuid` | FK → billing_periods.id, NN | Kỳ gốc |
| `status` | `varchar(16)` | NN | DRAFT hoặc FINALIZED |
| `closed_at` | `timestamptz` | NULL | Thời điểm chốt lần đầu |
| `due_date` | `date` | NULL | Ngày đến hạn đã xác định khi chốt |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |
| `updated_at` | `timestamptz` | NN | Thời điểm cập nhật |
| `row_version` | `integer` | NN, default 1 | Kiểm soát đồng thời |

*Bảng 15. Mô tả cấu trúc bảng tuition_statements*

**Ràng buộc bổ sung:** UQ(student_id,period_id); DRAFT chưa có khoản phải thu chính thức, FINALIZED phải có closed_at, due_date và ít nhất phiên bản chốt 1. Giá trị phải thu lấy từ phiên bản chốt lớn nhất, không lưu thêm bảng debt. Kỳ và học sinh phải cùng giáo viên.

### 3.16. Bảng `tuition_adjustments`

**Mục đích:** Khoản cộng/giảm riêng cho bảng dự kiến, có lịch sử phiên bản.  
**Yêu cầu liên quan:** FEE-004, FEE-005, FEE-006.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh khoản điều chỉnh |
| `statement_id` | `uuid` | FK → tuition_statements.id, NN | Bảng học phí |
| `adjustment_key` | `uuid` | NN | Định danh ổn định của khoản |
| `version_no` | `integer` | NN, CHECK > 0 | Phiên bản của khoản |
| `kind` | `varchar(12)` | NN | ADD hoặc DISCOUNT |
| `amount` | `bigint` | NN, CHECK > 0 | Số tiền dương, dấu theo kind |
| `reason` | `text` | NN | Lý do |
| `status` | `varchar(12)` | NN | ACTIVE hoặc VOID |
| `created_by` | `uuid` | FK → users.id, NN | Giáo viên |
| `created_at` | `timestamptz` | NN | Thời điểm ghi nhận |

*Bảng 16. Mô tả cấu trúc bảng tuition_adjustments*

**Ràng buộc bổ sung:** UQ(adjustment_key,version_no); chỉ lấy phiên bản mới nhất mỗi adjustment_key, nếu ACTIVE; sửa/hủy bằng thêm phiên bản, không ghi đè. Chỉ thao tác khi DRAFT; tổng sau điều chỉnh không âm.

### 3.17. Bảng `tuition_statement_versions`

**Mục đích:** Ảnh chụp bất biến của bảng đã chốt, hỗ trợ điều chỉnh sau chốt nếu được duyệt.  
**Yêu cầu liên quan:** FEE-006–009, PAY-003.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh bản chốt |
| `statement_id` | `uuid` | FK → tuition_statements.id, NN | Bảng học phí gốc |
| `version_no` | `integer` | NN, CHECK > 0 | 1 là bản chốt gốc, sau đó tăng dần |
| `template_id` | `uuid` | FK → tuition_templates.id, NULL | Mẫu dùng ở thời điểm chốt |
| `student_name_snapshot` | `varchar(100)` | NN | Tên học sinh tại thời điểm chốt |
| `teacher_name_snapshot` | `varchar(100)` | NN | Tên giáo viên hiển thị |
| `presentation_snapshot` | `jsonb` | NN | Thông tin mẫu/hiển thị đã chụp |
| `lesson_total` | `bigint` | NN, CHECK >= 0 | Tổng phí buổi |
| `adjustment_total` | `bigint` | NN | Tổng cộng/trừ có dấu |
| `total_due` | `bigint` | NN, CHECK >= 0 | Tổng phải thu của phiên bản |
| `reason` | `text` | NULL | Lý do; bắt buộc nếu version_no > 1 |
| `closed_by` | `uuid` | FK → users.id, NN | Giáo viên xác nhận |
| `created_at` | `timestamptz` | NN | Thời điểm chốt phiên bản |

*Bảng 17. Mô tả cấu trúc bảng tuition_statement_versions*

**Ràng buộc bổ sung:** UQ(statement_id,version_no); total_due = lesson_total + adjustment_total. Phiên bản hiện hành là MAX(version_no) của bảng FINALIZED. Không UPDATE/DELETE bản chốt. Điều chỉnh sau chốt không tạo khoản phải thu mới; chặn nếu tổng mới thấp hơn tiền đã trả mà chưa có chính sách xử lý dư tiền.

### 3.18. Bảng `tuition_statement_items`

**Mục đích:** Các dòng chi tiết bất biến của mỗi bản chốt: buổi học và khoản điều chỉnh, kể cả buổi không thu phí để đối chiếu.  
**Yêu cầu liên quan:** FEE-003, FEE-005–009.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh dòng |
| `statement_version_id` | `uuid` | FK → tuition_statement_versions.id, NN | Phiên bản chốt |
| `line_no` | `integer` | NN, CHECK > 0 | Thứ tự dòng |
| `kind` | `varchar(16)` | NN | LESSON, ADJUSTMENT, CORRECTION |
| `lesson_id` | `uuid` | FK → lessons.id, NULL | Buổi gốc nếu là dòng buổi |
| `adjustment_id` | `uuid` | FK → tuition_adjustments.id, NULL | Phiên bản điều chỉnh dự kiến nếu có |
| `description` | `text` | NN | Nội dung dòng tại thời điểm chốt |
| `lesson_start_snapshot` | `timestamptz` | NULL | Giờ dạy đã chụp |
| `lesson_end_snapshot` | `timestamptz` | NULL | Giờ kết thúc đã chụp |
| `lesson_status_snapshot` | `varchar(20)` | NULL | Trạng thái buổi đã chụp |
| `applied_fee_snapshot` | `bigint` | NULL | Mức phí áp dụng đã chụp |
| `amount` | `bigint` | NN | Số tiền dòng có dấu; LESSON không âm |

*Bảng 18. Mô tả cấu trúc bảng tuition_statement_items*

**Ràng buộc bổ sung:** UQ(statement_version_id,line_no); UNIQUE(statement_version_id,lesson_id) WHERE lesson_id IS NOT NULL; tương tự adjustment_id. LESSON bắt buộc có lesson_id và snapshot, không có adjustment_id; ADJUSTMENT có adjustment_id, không có lesson_id; CORRECTION chỉ cho phiên bản >1, có lý do trong description, không có hai FK nguồn. Dòng nghỉ/hủy không thu phí ghi 0 để đối chiếu. Tổng dòng khớp snapshot; không tham chiếu giá hiện tại để in lại.

### 3.19. Bảng `payments`

**Mục đích:** Giao dịch thực nhận do giáo viên ghi nhận thủ công; dữ liệu hiện hành, có thể điều chỉnh qua lịch sử.  
**Yêu cầu liên quan:** PAY-001–003, PAY-006, RPT-003.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh giao dịch |
| `student_id` | `uuid` | FK → students.id, NN | Học sinh |
| `received_date` | `date` | NN | Ngày thực nhận |
| `amount` | `bigint` | NN, CHECK > 0 | Số tiền nhận (VND) |
| `method` | `varchar(24)` | NULL | CASH, BANK_TRANSFER, OTHER theo danh mục |
| `reference_code` | `varchar(150)` | NULL | Mã tham chiếu nếu có |
| `notes` | `text` | NULL | Ghi chú |
| `status` | `varchar(12)` | NN | ACTIVE hoặc VOID |
| `request_key` | `uuid` | NN, UQ | Khóa chống ghi nhận lặp |
| `recorded_by` | `uuid` | FK → users.id, NN | Giáo viên ghi nhận |
| `created_at` | `timestamptz` | NN | Thời điểm ghi nhận |
| `updated_at` | `timestamptz` | NN | Thời điểm cập nhật |
| `row_version` | `integer` | NN, default 1 | Phiên bản giao dịch |

*Bảng 19. Mô tả cấu trúc bảng payments*

**Ràng buộc bổ sung:** received_date không sau ngày hiện tại tại thời điểm nhập; không dùng CHECK phụ thuộc NOW(). Giao dịch VOID là hủy ghi nhầm nếu được duyệt, không phải hoàn tiền. Không coi reference_code là duy nhất toàn hệ thống nếu chưa thống nhất nghiệp vụ.

### 3.20. Bảng `payment_allocations`

**Mục đích:** Phân bổ một giao dịch cho một hoặc nhiều khoản học phí đã chốt; nguồn tính số đã trả và công nợ.  
**Yêu cầu liên quan:** PAY-001–005.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh phân bổ |
| `payment_id` | `uuid` | FK → payments.id, NN | Giao dịch thực nhận |
| `statement_id` | `uuid` | FK → tuition_statements.id, NN | Khoản học phí kỳ gốc |
| `amount` | `bigint` | NN, CHECK > 0 | Số tiền phân bổ |
| `created_at` | `timestamptz` | NN | Thời điểm ghi nhận |

*Bảng 20. Mô tả cấu trúc bảng payment_allocations*

**Ràng buộc bổ sung:** UQ(payment_id,statement_id); tổng phân bổ = payments.amount đối với giao dịch ACTIVE; statement phải FINALIZED và cùng student_id; số phân bổ hiệu lực không vượt tổng phải thu hiện hành. Nhiều kỳ chỉ bật khi được duyệt. Sửa phân bổ trong cùng giao dịch DB và lưu đầy đủ trước/sau ở payment_history.

### 3.21. Bảng `payment_history`

**Mục đích:** Lịch sử ghi nhận/sửa/hủy giao dịch, gồm snapshot các khoản phân bổ trước/sau.  
**Yêu cầu liên quan:** PAY-002, PAY-006.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh sự kiện |
| `payment_id` | `uuid` | FK → payments.id, NN | Giao dịch |
| `actor_id` | `uuid` | FK → users.id, NN | Giáo viên thao tác |
| `change_type` | `varchar(16)` | NN | CREATE, UPDATE, VOID |
| `before_data` | `jsonb` | NULL | Dữ liệu trước và các phân bổ, NULL khi tạo |
| `after_data` | `jsonb` | NN | Dữ liệu sau và các phân bổ |
| `reason` | `text` | NULL | Bắt buộc khi sửa/hủy |
| `created_at` | `timestamptz` | NN | Thời điểm ghi nhận |

*Bảng 21. Mô tả cấu trúc bảng payment_history*

**Ràng buộc bổ sung:** Chỉ thêm; không sử dụng snapshot cũ để cộng thực thu hiện hành.

### 3.22. Bảng `notifications`

**Mục đích:** Hàng đợi và lịch sử nhắc nhở, hỗ trợ chống trùng, hủy nhắc chưa gửi, trạng thái đọc và liên kết đối tượng.  
**Yêu cầu liên quan:** NTF-001–005, CFG-001.

| Tên trường | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `uuid` | PK | Định danh thông báo |
| `user_id` | `uuid` | FK → users.id, NN | Giáo viên nhận |
| `reminder_setting_id` | `uuid` | FK → reminder_settings.id, NULL | Cấu hình dùng lập nhắc |
| `lesson_id` | `uuid` | FK → lessons.id, NULL | Buổi nếu nhắc lịch/xác nhận |
| `period_id` | `uuid` | FK → billing_periods.id, NULL | Kỳ nếu nhắc tổng kết |
| `statement_id` | `uuid` | FK → tuition_statements.id, NULL | Khoản nếu nhắc nợ |
| `type` | `varchar(24)` | NN | BEFORE_LESSON, CONFIRM_LESSON, BILLING, DEBT |
| `channel` | `varchar(20)` | NN | Kênh tại thời điểm lập |
| `scheduled_at` | `timestamptz` | NN | Thời điểm dự kiến gửi |
| `dedup_key` | `text` | NN, UQ | Khóa sự kiện chống trùng |
| `status` | `varchar(16)` | NN | PENDING, PROCESSING, SENT, FAILED, CANCELLED |
| `title` | `varchar(200)` | NN | Tiêu đề |
| `body` | `text` | NN | Nội dung thông báo |
| `sent_at` | `timestamptz` | NULL | Thời điểm gửi thành công |
| `read_at` | `timestamptz` | NULL | Thời điểm đọc |
| `attempt_count` | `integer` | NN, default 0 | Số lần thử gửi |
| `next_retry_at` | `timestamptz` | NULL | Thời điểm thử lại |
| `lease_until` | `timestamptz` | NULL | Hạn giữ việc khi đang xử lý |
| `last_error` | `text` | NULL | Lỗi gửi gần nhất |
| `created_at` | `timestamptz` | NN | Thời điểm tạo |

*Bảng 22. Mô tả cấu trúc bảng notifications*

**Ràng buộc bổ sung:** Mỗi loại nhắc chỉ có đúng một FK đối tượng phù hợp: lesson_id, period_id hoặc statement_id. dedup_key gồm giáo viên, loại, kênh, đối tượng, phiên bản lịch (nếu có) và lần nhắc theo thời điểm logic. Đọc không thay đổi nghiệp vụ. IN_APP: SENT nghĩa là thông báo đã có thể hiển thị trong website, không bảo đảm push khi website đóng.

## 4. Quy tắc xử lý dữ liệu trọng yếu

### 4.1. Quyền sở hữu và toàn vẹn tham chiếu

- Xác định giáo viên từ phiên xác thực, không tin user_id do client gửi. Mọi truy vấn, cập nhật đều giới hạn theo chủ sở hữu.
- FK đơn trong lược đồ là mô hình logic. Khi triển khai cần bảo đảm các quan hệ chéo cùng giáo viên/học sinh bằng composite FK hoặc trigger/kiểm tra trong giao dịch: lessons.user_id = students.user_id; mẫu và mức phí cùng student_id; statements.period và học sinh cùng user_id; payment_allocations.payment và statement cùng student_id; notification target và cấu hình cùng user_id. Người thao tác cũng phải là chủ sở hữu.
- Không xóa cứng dữ liệu nghiệp vụ đã phát sinh lịch sử. Cập nhật với row_version hoặc khóa hàng trong giao dịch; lịch sử và dữ liệu hiện hành phải commit cùng nhau.

### 4.2. Lập lịch và chống trùng

- Giữ nguyên `occurrence_key` (series_key + ngày xuất hiện gốc) khi chuyển/hủy; chỉ sửa start_at/end_at của cùng lessons.id, tăng schedule_revision, ghi lesson_history. Khi mẫu đổi ngày/giờ trong tuần, giữ series_key cho khung thay thế và xử lý các buổi tương lai theo xác nhận; lần xuất hiện bị thay thế không được tái sinh trái ý định.
- Một buổi có thời điểm [start_at,end_at). Hai buổi trùng khi A.start < B.end và B.start < A.end. Hai buổi nối tiếp đúng ranh giới không trùng.
- PostgreSQL có thể dùng exclusion constraint GiST (`btree_gist`) trên user_id và `tstzrange(start_at,end_at,'[)')` cho status khác CANCELLED. Theo SRS, buổi nghỉ vẫn thuộc tập chưa hủy khi kiểm tra; nếu muốn giải phóng khung nghỉ cần thống nhất thêm. Khung lặp cần kiểm tra theo thứ, giờ và hiệu lực, kể cả các buổi cụ thể. Khóa theo giáo viên khi kiểm tra/lưu mẫu và sinh buổi để tránh race condition.
- Sinh lịch chỉ cho học sinh ACTIVE vào ngày dự kiến và mẫu còn hiệu lực; ghi kết quả vào schedule_generation_attempts. UNIQUE occurrence_key chặn sinh lại buổi đã chuyển/hủy. Không sinh bù quá khứ tự động.

### 4.3. Học phí và bản chốt

- Phí buổi dự kiến = charge_amount, tính lại trên cùng lessons.id theo trạng thái và applied_fee; không tự xác nhận buổi đã qua giờ. Không cập nhật lịch sử phí buổi đã xác nhận chỉ vì đổi mức mặc định.
- Gán kỳ theo ngày start_at tại múi giờ nghiệp vụ; kỳ mở dùng dữ liệu hiện hành. Khi chốt, khóa statement và các dữ liệu nguồn liên quan, kiểm tra phiên bản xem trước, buổi chưa xác nhận/thiếu phí (phương án đề xuất), sau đó ghi versions và items cùng giao dịch. Không cộng nợ cũ vào học phí kỳ mới.
- Chỉ có một tuition_statements cho học sinh/kỳ. Khoản phải thu chính thức chỉ tồn tại khi FINALIZED. Phiên bản mới sau chốt (nếu duyệt) giữ bản gốc, dùng các dòng snapshot mới hoặc dòng CORRECTION; không tự sửa buổi lịch sử. Tổng phiên bản mới không thấp hơn tiền đã phân bổ trừ khi có chính sách dư tiền được duyệt.
- Không lưu riêng bảng tổng học phí dự kiến: tổng được tính từ lessons và phiên bản điều chỉnh ACTIVE mới nhất. Bảng DRAFT có thể tạo khi lần đầu điều chỉnh/xem trước; các học sinh chưa có DRAFT vẫn có thể xem tổng dự kiến từ dữ liệu nguồn.

### 4.4. Thanh toán và công nợ

```text
Phải thu = total_due của phiên bản chốt hiện hành
Đã trả = SUM(payment_allocations.amount) với payments.status = ACTIVE
Còn nợ = Phải thu - Đã trả
Thực thu theo kỳ nhận = SUM(payments.amount) với payments.status = ACTIVE
                         và received_date thuộc khoảng ngày nhận
```

- Dư nợ không âm; số phải thu 0 hiển thị KHÔNG PHẢI THU, không phải thực thu. Phải thu >0 và đã trả 0 là CHƯA THANH TOÁN; 0<đã trả<phải thu là THANH TOÁN MỘT PHẦN; đã trả=phải thu là ĐÃ THANH TOÁN ĐỦ. Quá hạn khi dư nợ >0 và ngày hiện tại > due_date.
- Không tạo bảng công nợ chuyển tháng. Nợ cũ là khoản gốc chưa tất toán; tổng nợ cộng mỗi statement đúng một lần. Bảng chốt không thay đổi do thanh toán.
- Khi ghi/sửa giao dịch, khóa các statement liên quan theo thứ tự ID ổn định; kiểm tra số dư và tổng phân bổ, ghi payment_history, commit đồng thời. Với sửa giao dịch, loại trừ phân bổ cũ của chính giao dịch khi kiểm tra. VOID giữ lịch sử và loại khỏi số thực thu/dư nợ đã trả.
- Báo cáo thực thu cộng mỗi payment một lần, không JOIN trực tiếp allocation rồi SUM(payments.amount). Nếu nhóm theo kỳ học phí thì cộng allocation và ghi rõ tiêu chí.

### 4.5. Nhắc nhở và xử lý đồng thời

- Khi đổi lịch, hủy buổi, xác nhận hoặc thay đổi cấu hình: hủy nhắc chưa gửi không còn phù hợp và tạo nhắc mới trong cùng giao dịch nghiệp vụ; không xóa thông báo đã gửi. Worker kiểm tra lại đối tượng, cấu hình, phiên bản lịch và điều kiện gửi trước khi phát.
- Lấy việc đến hạn bằng khóa hàng (ví dụ FOR UPDATE SKIP LOCKED), dùng lease_until để thu hồi việc treo, tăng attempt_count và ghi kết quả. Retry dùng cùng dedup_key; với kênh ngoài phải có cơ chế idempotency ở nhà cung cấp nếu có, không cam kết exactly-once chỉ từ DB.
- Nhắc tổng kết theo kỳ còn công việc; nhắc nợ chỉ cho bảng FINALIZED còn dư dương. Khi đọc thông báo chỉ cập nhật read_at.

## 5. Chỉ mục và ràng buộc vật lý đề xuất

| Bảng | Chỉ mục / ràng buộc | Mục đích |
|---|---|---|
| `users` | UNIQUE(lower(login_email)) | Định danh duy nhất |
| `auth_sessions`, `password_reset_tokens` | (user_id, expires_at); UNIQUE token hash | Thu hồi và tra cứu phiên/token |
| `students` | (user_id, full_name); tìm kiếm không phân biệt hoa thường bằng chỉ mục phù hợp nếu cần | Danh sách, tìm kiếm |
| `student_status_history` | UNIQUE(student_id,effective_from) | Trạng thái theo hiệu lực |
| `student_fee_rates` | GiST loại trừ giao nhau theo student_id và daterange; (student_id,valid_from) | Chọn mức phí theo ngày |
| `recurring_schedules` | (student_id,weekday,valid_from); UNIQUE(series_key,valid_from) | Sinh lịch, lịch sử mẫu |
| `lessons` | (user_id,start_at), (student_id,start_at), (user_id,status,end_at); UNIQUE occurrence_key có điều kiện; exclusion theo khoảng thời gian | Lịch, chờ xác nhận, chống trùng |
| `lesson_history` | (lesson_id,created_at) | Tra cứu lịch sử |
| `schedule_generation_attempts` | (recurring_schedule_id,attempted_at), (occurrence_key) | Rà soát lần tạo |
| `billing_settings` | (user_id,valid_from); loại trừ giao hiệu lực | Chọn cấu hình kỳ/hạn |
| `billing_periods` | UNIQUE(user_id,period_start); exclusion theo daterange | Kỳ không chồng lấn |
| `tuition_statements` | UNIQUE(student_id,period_id); (period_id,status); (status,due_date) | Một khoản/kỳ, theo dõi nợ |
| `tuition_adjustments` | UNIQUE(adjustment_key,version_no); (statement_id) | Chọn điều chỉnh hiện hành |
| `tuition_statement_versions` | UNIQUE(statement_id,version_no) | Bản chốt và lịch sử |
| `tuition_statement_items` | UNIQUE(statement_version_id,line_no); unique có điều kiện cho lesson_id/adjustment_id theo phiên bản | Không đếm trùng dòng |
| `payments` | (student_id,received_date); UNIQUE(request_key); (status,received_date) | Thực thu và chống tạo lặp |
| `payment_allocations` | UNIQUE(payment_id,statement_id); (statement_id) | Tính số đã trả theo kỳ |
| `payment_history` | (payment_id,created_at) | Lịch sử giao dịch |
| `reminder_settings` | UNIQUE(user_id,type,channel) | Một cấu hình theo loại/kênh |
| `notifications` | UNIQUE(dedup_key); (status,scheduled_at); (status,next_retry_at); (user_id,read_at,created_at) | Worker và danh sách thông báo |
| `tuition_templates` | UNIQUE(user_id,version_no); unique có điều kiện is_current | Phiên bản mẫu |

Ngoài các chỉ mục trên, bổ sung index cho FK thường xuyên JOIN hoặc kiểm tra xóa. Các ràng buộc liên hàng (tổng phân bổ, tổng dòng snapshot, trạng thái/phiên bản chốt, không giao hiệu lực) không thể chỉ dùng CHECK thông thường; cần exclusion constraint, transaction, trigger hoặc constraint trigger thích hợp.

## 6. Ánh xạ nhóm chức năng và nguồn dữ liệu

| Nhóm FR | Bảng / nguồn dữ liệu chính |
|---|---|
| ACC | users, auth_sessions, password_reset_tokens |
| DSH | students, student_status_history, lessons, tuition_statements, tuition_statement_versions, payments, payment_allocations; truy vấn tổng hợp |
| STU | students, student_status_history, student_fee_rates, lessons và dữ liệu tài chính liên quan |
| SCH | recurring_schedules, lessons, lesson_history, schedule_generation_attempts |
| SES | lessons, lesson_history, student_fee_rates |
| NTF | reminder_settings, notifications, lessons, billing_periods, tuition_statements và số dư tính được |
| FEE | lessons, billing_periods, tuition_statements, tuition_adjustments, tuition_statement_versions, tuition_statement_items, tuition_templates |
| PAY | tuition_statements, tuition_statement_versions, payments, payment_allocations, payment_history |
| RPT | Truy vấn/view trên dữ liệu lịch, học phí, thanh toán; không tạo bảng báo cáo trùng nguồn |
| CFG | billing_settings, reminder_settings, tuition_templates |

### 6.1. View logic đề xuất (không tính vào danh sách bảng)

- `v_student_current_status`: chọn trạng thái hiệu lực tại ngày hiện tại.
- `v_tuition_current_due`: chọn bản chốt hiện hành theo statement.
- `v_statement_balance`: tổng phân bổ từ giao dịch ACTIVE và số dư theo statement FINALIZED.
- `v_monthly_cash_received`: tổng giao dịch ACTIVE theo tháng nhận tiền.
- `v_lesson_summary`: số buổi theo ngày dạy và trạng thái.

## 7. Kiểm tra nhất quán bằng ví dụ

| Tình huống | Kết quả mong đợi |
|---|---|
| 8 buổi đã dạy, phí 200.000/buổi | Học phí kỳ 1.600.000 VND |
| Chốt kỳ, ghi nhận 1.000.000 VND | Phải thu 1.600.000; đã trả 1.000.000; nợ 600.000; trạng thái thanh toán một phần |
| Sang kỳ tiếp theo, chưa trả phần còn lại | Vẫn nợ 600.000 ở kỳ gốc, không tạo khoản 600.000 mới |
| Nhận 600.000 ở kỳ sau | Khoản gốc tất toán; thực thu kỳ sau 600.000 |
| Chuyển một buổi sang tháng khác trước khi xác nhận | Cùng lessons.id, cùng occurrence_key; không tính phí ở lịch cũ |
| Đổi giá mặc định sau khi đã xác nhận | Giá đã chụp của buổi cũ và bản chốt không đổi |

## 8. Quyết định thiết kế và nội dung cần xác nhận

- Thiết kế đề xuất PostgreSQL, UUID, mô hình một giáo viên/một học sinh cho mỗi buổi; lựa chọn công nghệ chưa phải cam kết trong SRS.
- Chọn email làm định danh đăng nhập, thông báo IN_APP là kênh ban đầu, múi giờ Asia/Ho_Chi_Minh; phương thức khôi phục và kênh nhắc ngoài website cần xác nhận.
- Lớp, môn học, ngày bắt đầu học là tùy chọn; chưa mô hình hóa nhiều môn với mức phí riêng hoặc lớp nhiều học sinh.
- Mặc định nghỉ 0 đồng, hủy không phát sinh phí; chính sách miễn phí, thu phí nghỉ/hủy, chốt khi còn buổi chưa xử lý, xử lý lịch tương lai và nhắc muộn phải được duyệt.
- Hạn thanh toán, phân bổ nhiều kỳ, hủy giao dịch ghi nhầm, trả trước/trả dư/hoàn tiền cần thống nhất. Thiết kế hiện tại chặn số dư âm và chưa hỗ trợ giao dịch hoàn tiền.
- FR-FEE-007, FR-FEE-009 và FR-CFG-004 là phạm vi đề xuất/mở rộng. Cấu trúc đã dự phòng version/snapshot nhưng chỉ triển khai chức năng tương ứng khi được phê duyệt.
- Không tạo bảng riêng cho dashboard, báo cáo hay xuất file: dùng truy vấn và tạo tệp theo yêu cầu; nếu cần lưu tệp xuất/audit tải xuống sẽ bổ sung sau.
- Chương 4 SRS chưa hoàn thành; các thông số bảo mật, lưu trữ, hiệu năng, sao lưu và chính sách giữ nhật ký chưa được chốt. Tài liệu này chưa phải migration SQL đã chạy trên DB.

## Bổ sung phân quyền

Theo phạm vi cập nhật: chỉ có admin và tutor. Admin dùng API quản trị riêng để quản lý tài khoản/dữ liệu toàn hệ thống; tutor luôn giới hạn theo user_id của phiên. Không thêm bảng roles/permissions. Cột users.role hiện mới được khai báo trong entity, chưa tạo/chạy migration. Quy tắc và API xem `../ngoclinh_be/src/modules/users/README.md`.
