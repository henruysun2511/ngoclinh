# THỨ TỰ TRIỂN KHAI MODULE – WEBSITE QUẢN LÝ GIA SƯ

> Căn cứ: SRS Chương 3 (53 FR) và `thiet_ke_co_so_du_lieu.md` (22 bảng). Đây là thứ tự triển khai đề xuất, không phải tiến độ đã cam kết. PostgreSQL là phương án thiết kế hiện tại; không giả định framework backend/frontend cụ thể.

## 1. Sơ đồ phụ thuộc module

```mermaid
flowchart TD
    BASE[Khởi tạo dự án và cơ sở dữ liệu] --> ACC[01 - ACC: Tài khoản]
    ACC --> CFG[02 - CFG: Cài đặt nền tảng]
    ACC --> STU[03 - STU: Học sinh]
    CFG --> SCH[04 - SCH: Lịch dạy]
    STU --> SCH
    SCH --> SES[05 - SES: Trạng thái buổi học]
    SES --> FEE[06 - FEE: Học phí]
    CFG --> FEE
    FEE --> PAY[07 - PAY: Thanh toán và công nợ]
    PAY --> NTF[08 - NTF: Nhắc nhở và thông báo]
    CFG --> NTF
    SCH --> NTF
    PAY --> RPT[09 - RPT: Báo cáo và thống kê]
    SES --> RPT
    RPT --> DSH[10 - DSH: Trang tổng quan]
    NTF --> DSH
    DSH --> EXT[Chức năng đề xuất và mở rộng đã duyệt]
    EXT --> QA[Kiểm thử tích hợp và triển khai]
```

Mũi tên biểu thị phụ thuộc triển khai chính, không phải quan hệ gọi API bắt buộc. Những chức năng tùy chọn chưa được duyệt có thể bỏ qua để chuyển thẳng sang QA.

## 2. Danh sách thứ tự code

| Thứ tự | Module | Mã | Phụ thuộc chính | Bảng chính |
|---:|---|---|---|---|
| 0 | Nền tảng dự án | BASE | Không | Migration, cấu hình DB |
| 1 | Quản lý tài khoản | ACC | BASE | users, auth_sessions, password_reset_tokens |
| 2 | Quản lý cài đặt hệ thống | CFG | ACC | billing_settings, reminder_settings, tuition_templates |
| 3 | Quản lý học sinh | STU | ACC | students, student_status_history, student_fee_rates |
| 4 | Quản lý lịch dạy | SCH | STU, CFG | recurring_schedules, lessons, lesson_history, schedule_generation_attempts |
| 5 | Quản lý trạng thái buổi học | SES | SCH, STU | lessons, lesson_history, student_fee_rates |
| 6 | Quản lý học phí | FEE | SES, CFG | billing_periods, tuition_statements, tuition_adjustments, tuition_statement_versions, tuition_statement_items |
| 7 | Quản lý thanh toán và công nợ | PAY | FEE | payments, payment_allocations, payment_history |
| 8 | Quản lý nhắc nhở và thông báo | NTF | CFG, SCH, SES, FEE, PAY | notifications, reminder_settings |
| 9 | Báo cáo và thống kê | RPT | SCH, SES, FEE, PAY | Truy vấn/view từ bảng nghiệp vụ |
| 10 | Trang tổng quan | DSH | STU, SCH, SES, FEE, PAY, RPT, NTF | Truy vấn tổng hợp từ bảng nghiệp vụ |

## 3. Checklist triển khai theo module

Quy ước: mỗi checkbox FR gồm backend, frontend và kiểm thử tương ứng. Mỗi FR xuất hiện một lần trong checklist; mục mở rộng được hoãn đến giai đoạn cuối nếu chưa duyệt. Các bước kỹ thuật không phải FR bổ sung.

### 0. Khởi tạo dự án (BASE)

- [ ] Khởi tạo backend, frontend, cấu hình môi trường và quản lý secret.
- [ ] Thiết lập PostgreSQL, migration, dữ liệu khởi tạo phục vụ kiểm thử.
- [ ] Tạo lớp xử lý lỗi, validation, phân trang, quyền sở hữu dữ liệu và transaction.
- [ ] Chuẩn hóa UUID, ngày giờ, múi giờ Asia/Ho_Chi_Minh, tiền VND nguyên đồng.
- [ ] Thiết lập môi trường test độc lập, kiểm tra migration trên DB rỗng.

**Hoàn thành khi:** ứng dụng kết nối DB, migration chạy được, cấu hình môi trường không chứa secret trong repository.

### 1. Quản lý tài khoản (ACC)

- [ ] FR-ACC-001 – Đăng nhập, đăng xuất và quản lý phiên.
- [ ] FR-ACC-002 – Đổi và khôi phục mật khẩu (kênh xác minh cần duyệt).
- [ ] FR-ACC-003 – Quản lý hồ sơ cá nhân.

**Thứ tự kỹ thuật:** users → auth_sessions → password_reset_tokens → giao diện đăng nhập/hồ sơ → kiểm thử quyền truy cập.

**Hoàn thành khi:** phiên hết hạn hoặc đã đăng xuất không truy cập được tài nguyên bảo vệ; mật khẩu và token không lưu dạng rõ; hồ sơ chỉ được truy cập đúng chủ sở hữu.

### 2. Quản lý cài đặt hệ thống (CFG)

- [ ] FR-CFG-002 – Cài đặt kỳ tổng kết học phí.
- [ ] FR-CFG-003 – Cài đặt thời hạn thanh toán.
- [ ] FR-CFG-001 – Cài đặt thời gian nhắc nhở.
- [ ] FR-CFG-004 – Cài đặt mẫu bảng học phí (đề xuất, hoàn thiện ở giai đoạn mở rộng nếu được duyệt).

**Thứ tự kỹ thuật:** billing_settings → reminder_settings → mẫu mặc định; xây dựng màn hình cấu hình và lịch sử hiệu lực. Tạo giao diện dịch vụ cấu hình trước khi các module khác sử dụng. Tích hợp tính lại nhắc chưa gửi ở bước NTF, kiểm tra mẫu ở bước FEE.

**Hoàn thành khi:** có cấu hình mặc định hợp lệ; đổi cấu hình không hồi tố kỳ đã chốt, ngày đến hạn đã lưu hoặc dữ liệu lịch sử.

### 3. Quản lý học sinh (STU)

- [ ] FR-STU-002 – Thêm học sinh.
- [ ] FR-STU-001 – Quản lý danh sách học sinh.
- [ ] FR-STU-003 – Cập nhật thông tin học sinh.
- [ ] FR-STU-004 – Quản lý trạng thái học sinh.
- [ ] FR-STU-006 – Thiết lập mức học phí của học sinh.
- [ ] FR-STU-005 – Xem chi tiết và lịch sử học sinh (hồ sơ trước, tích hợp các tab lịch/học phí/thanh toán khi có dữ liệu).

**Thứ tự kỹ thuật:** students → student_status_history → student_fee_rates → biểu mẫu và danh sách. Tích hợp xử lý lịch tương lai khi SCH hoàn thành.

**Hoàn thành khi:** lưu và xem được hồ sơ, lớp/môn/ngày bắt đầu tùy chọn; mức phí có ngày hiệu lực; trạng thái nghỉ/ngừng học không xóa lịch sử.

### 4. Quản lý lịch dạy (SCH)

- [ ] FR-SCH-008 – Kiểm tra và cảnh báo trùng lịch (dịch vụ dùng chung trước các thao tác ghi).
- [ ] FR-SCH-002 – Thiết lập lịch học cố định.
- [ ] FR-SCH-004 – Thêm buổi học phát sinh.
- [ ] FR-SCH-001 – Xem lịch dạy.
- [ ] FR-SCH-005 – Cập nhật lịch dạy (phần sửa thông tin; đổi giờ dùng luồng chuyển lịch).
- [ ] FR-SCH-006 – Chuyển lịch dạy.
- [ ] FR-SCH-007 – Hủy buổi học.
- [ ] FR-SCH-003 – Tự động tạo buổi học theo lịch cố định.

**Thứ tự kỹ thuật:** recurring_schedules → lessons → lesson_history → kiểm tra trùng → CRUD buổi → tác vụ tạo lịch → schedule_generation_attempts. Tác vụ tự động dùng chung validation và transaction với luồng tạo thủ công. Tích hợp cập nhật nhắc khi NTF hoàn thành.

**Hoàn thành khi:** lịch lặp và lịch phát sinh hoạt động; chạy lại tác vụ không tạo buổi trùng; chuyển/hủy không tái tạo lần xuất hiện gốc; buổi nối tiếp đúng ranh giới không bị cảnh báo trùng.

### 5. Quản lý trạng thái buổi học (SES)

- [ ] FR-SES-004 – Quản lý ghi chú buổi học.
- [ ] FR-SES-005 – Điều chỉnh học phí của buổi học.
- [ ] FR-SES-001 – Xác nhận buổi học đã dạy.
- [ ] FR-SES-002 – Xác nhận buổi học nghỉ.
- [ ] FR-SES-003 – Điều chỉnh trạng thái buổi học.

**Thứ tự kỹ thuật:** quy tắc chuyển trạng thái → mức phí áp dụng riêng → lịch sử thay đổi → thao tác xác nhận/điều chỉnh. Chuẩn bị giao diện dịch vụ kiểm tra kỳ đã chốt và tính phí; liên kết thật khi triển khai FEE.

**Hoàn thành khi:** giáo viên xác nhận chủ động, thay đổi trạng thái có lịch sử, xác nhận lặp không gây tác động trùng; không tự xác nhận buổi quá giờ.

### 6. Quản lý học phí (FEE)

- [ ] FR-FEE-001 – Tự động tính học phí.
- [ ] FR-FEE-002 – Tổng hợp học phí theo tháng.
- [ ] FR-FEE-003 – Xem chi tiết học phí.
- [ ] FR-FEE-004 – Điều chỉnh học phí.
- [ ] FR-FEE-005 – Xem trước bảng tổng kết học phí.
- [ ] FR-FEE-006 – Chốt học phí.
- [ ] FR-FEE-008 – Tra cứu lịch sử học phí.
- [ ] FR-FEE-007 – Điều chỉnh học phí đã chốt (đề xuất; triển khai sau PAY nếu duyệt).
- [ ] FR-FEE-009 – Xuất bảng tổng kết học phí (mở rộng; triển khai sau khi mẫu và bản chốt ổn định).

**Thứ tự kỹ thuật:** billing_periods → tuition_statements → tính phí từ lessons → tuition_adjustments → xem trước → tuition_statement_versions và tuition_statement_items → chốt trong transaction. Hoàn thiện kiểm tra kỳ đã chốt tại SES/SCH, tích hợp thay đổi phí tại STU. Thiết kế snapshot ngay từ đầu, kể cả khi chức năng sửa sau chốt chưa được duyệt.

**Hoàn thành khi:** tổng tiền khớp chi tiết; chốt không trùng; dữ liệu lịch sử không tự thay đổi khi sửa phí mặc định; không tạo thanh toán tự động; kỳ dự kiến không được coi là nợ chính thức.

### 7. Quản lý thanh toán và công nợ (PAY)

- [ ] FR-PAY-003 – Quản lý trạng thái thanh toán (hàm tính số dư/trạng thái dùng chung).
- [ ] FR-PAY-001 – Ghi nhận thanh toán.
- [ ] FR-PAY-002 – Cập nhật thông tin thanh toán.
- [ ] FR-PAY-004 – Theo dõi công nợ học phí.
- [ ] FR-PAY-005 – Quản lý công nợ qua các tháng.
- [ ] FR-PAY-006 – Tra cứu lịch sử thanh toán.

**Thứ tự kỹ thuật:** payments → payment_allocations → payment_history → tính dư nợ → ghi nhận/sửa giao dịch trong transaction → danh sách công nợ và lịch sử. Hoàn thiện tab học phí/thanh toán của hồ sơ học sinh.

**Hoàn thành khi:** đóng một phần hoặc đủ cập nhật đúng dư nợ; không vượt khoản phải thu theo chính sách hiện tại; nợ cũ giữ kỳ gốc; thực thu theo ngày nhận; sửa giao dịch không nhân đôi số tiền. Không tạo bảng công nợ riêng.

### 8. Quản lý nhắc nhở và thông báo (NTF)

- [ ] FR-NTF-005 – Quản lý danh sách thông báo (nền tảng lưu, đọc/chưa đọc).
- [ ] FR-NTF-001 – Tự động nhắc nhở lịch dạy.
- [ ] FR-NTF-002 – Nhắc xác nhận trạng thái buổi học.
- [ ] FR-NTF-003 – Nhắc tổng kết học phí.
- [ ] FR-NTF-004 – Nhắc nhở công nợ.

**Thứ tự kỹ thuật:** notifications → dịch vụ tạo thông báo chống trùng → worker/scheduler → các loại nhắc → giao diện thông báo → tích hợp CFG/SCH/SES/FEE/PAY. Mặc định đề xuất IN_APP; không tự tích hợp kênh bên ngoài.

**Hoàn thành khi:** đúng thời điểm nhắc, chạy lại không gửi trùng, chuyển/hủy lịch cập nhật nhắc chưa gửi, trả đủ ngừng nhắc nợ mới, đánh dấu đọc không đổi nghiệp vụ.

### 9. Báo cáo và thống kê (RPT)

- [ ] FR-RPT-001 – Thống kê hoạt động giảng dạy.
- [ ] FR-RPT-002 – Thống kê học phí phát sinh.
- [ ] FR-RPT-003 – Thống kê thu nhập thực tế.
- [ ] FR-RPT-004 – Thống kê công nợ.

**Thứ tự kỹ thuật:** truy vấn/view tổng hợp lịch → phí theo kỳ → thực thu theo ngày nhận → dư nợ hiện hành → giao diện lọc và thống kê. Không tạo bảng báo cáo riêng; dùng chung định nghĩa chỉ số với Dashboard.

**Hoàn thành khi:** tổng khớp dữ liệu chi tiết, không đếm trùng lịch chuyển, không cộng nợ cũ vào phí mới, không cộng giao dịch vô hiệu vào thực thu.

### 10. Trang tổng quan (DSH)

- [ ] FR-DSH-001 – Xem tổng quan hoạt động giảng dạy.
- [ ] FR-DSH-002 – Xem lịch dạy và các công việc cần xử lý.
- [ ] FR-DSH-003 – Xem tổng quan học phí và công nợ.

**Thứ tự kỹ thuật:** tái sử dụng truy vấn nghiệp vụ và báo cáo → API tổng quan → giao diện chỉ số, lịch sắp tới, công việc chờ xử lý → liên kết tới module chi tiết. Có thể dựng layout Dashboard sớm nhưng tích hợp dữ liệu thật ở bước này.

**Hoàn thành khi:** số liệu khớp các trang chi tiết; dữ liệu rỗng khác với lỗi tải; không tính trùng phí dự kiến/đã chốt.

## 4. Giai đoạn mở rộng sau khi được duyệt

- FR-FEE-007: thực hiện sau PAY để kiểm tra số dư và ảnh hưởng thanh toán; giữ bản chốt gốc.
- FR-CFG-004: hoàn thiện tùy chỉnh mẫu sau khi có bảng xem trước, giữ thông tin bắt buộc.
- FR-FEE-009: thực hiện sau bản chốt và mẫu hiển thị ổn định; không tự gửi tệp cho phụ huynh.
- Các chính sách trả trước, trả dư, hoàn tiền, nhiều học sinh/buổi, nhiều môn/mức phí hoặc tích hợp ngoài hệ thống cần xác nhận và có thể yêu cầu cập nhật SRS/ERD trước khi code.

## 5. Quy trình code cho mỗi module

1. Đọc FR, DR, BR, AC, EX và ST liên quan trong SRS.
2. Kiểm tra schema, migration, khóa ngoại và ràng buộc cần thiết theo thiết kế DB.
3. Viết lớp truy cập dữ liệu, validation, nghiệp vụ, transaction và phân quyền.
4. Viết API và kiểm thử backend (unit/integration); kiểm tra cả trường hợp lỗi và thao tác đồng thời khi liên quan.
5. Viết giao diện, trạng thái loading/empty/error và kết nối API.
6. Kiểm thử luồng thực tế từ giao diện; đối chiếu AC/ST, cập nhật checklist.
7. Tích hợp với module phụ thuộc; không đánh dấu FR hoàn thành nếu vẫn còn dữ liệu giả hoặc tích hợp bắt buộc chưa thực hiện.

## 6. Kiểm thử tích hợp cuối dự án

- [ ] Đăng nhập → thêm học sinh → đặt mức phí → thiết lập lịch lặp → sinh buổi tự động.
- [ ] Thêm buổi phát sinh, kiểm tra trùng, chuyển qua tháng khác, hủy; chạy lại tạo lịch không nhân đôi.
- [ ] Nhắc trước giờ → nhắc xác nhận → xác nhận đã dạy/nghỉ → tính lại phí khi điều chỉnh.
- [ ] Tổng kết → xem trước → chốt → ghi nhận thanh toán từng phần → chuyển tháng → thanh toán phần còn lại.
- [ ] Kiểm tra lỗi chốt lặp, thanh toán đồng thời, dữ liệu lỗi thời, truy cập ngoài quyền và rollback khi lỗi.
- [ ] Đối chiếu Dashboard, báo cáo, bảng học phí, công nợ và lịch sử thanh toán.
- [ ] Kiểm tra responsive, bảo mật, hiệu năng và sao lưu/phục hồi theo Chương 4 khi được hoàn thiện.

## 7. Tổng kết

- Tổng số module nghiệp vụ: 10; tổng số FR: 53 (bao gồm chức năng đề xuất/mở rộng).
- BASE là bước kỹ thuật, không tính là nhóm FR.
- Không cần tạo bảng mới cho Dashboard, báo cáo, công nợ hoặc xuất file trong phạm vi thiết kế hiện tại.
- Thứ tự này ưu tiên triển khai lõi nghiệp vụ trước, không phải ước lượng thời gian. Những phần tích hợp chéo được hoàn thiện khi cả hai module đã sẵn sàng; cần xác nhận các chính sách còn mở trước nghiệm thu.
