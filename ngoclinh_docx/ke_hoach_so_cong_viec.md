# Kế hoạch triển khai Sổ công việc — FR-TSK

Trạng thái: đã triển khai V1.0 theo chỉ đạo tiếp theo của người dùng. Chi tiết kỹ thuật và cách kiểm thử xem `so_cong_viec_v1.md`; V1.1/V1.2 tiếp tục là các giai đoạn sau.

Căn cứ: bản đề xuất FR-TSK do người dùng cung cấp và cấu trúc mã nguồn hiện tại. Những lựa chọn ghi “đề xuất” dưới đây chưa phải yêu cầu đã chốt.

## 1. Mục tiêu và vị trí trong sản phẩm

- Trang `/tasks`, tên hiển thị **Sổ công việc**, menu đặt ngay dưới Tổng quan, trong nhóm Không gian làm việc.
- Phục vụ gia sư đã đăng nhập; từng tài khoản chỉ xem và thao tác dữ liệu của mình. Đề xuất chưa mở tính năng này cho vai trò admin ở bản đầu.
- Quản lý cả việc giảng dạy và cá nhân, liên kết được với học sinh/buổi học hiện có.
- Hoàn thành công việc chỉ cập nhật công việc. Thao tác xác nhận buổi học, chốt học phí, thu tiền tiếp tục đi qua API và giao diện nghiệp vụ tương ứng.

## 2. Giao diện đề xuất

### Bố cục

1. Đầu trang: tiêu đề, mô tả ngắn, nút **+ Thêm việc**.
2. Thẻ tóm tắt: Cần làm, Đang làm, Hoàn thành, Quá hạn; số liệu lấy từ truy vấn tổng hợp trên toàn bộ tập lọc, không tính từ trang dữ liệu đang tải.
3. Chuyển chế độ: **Hôm nay / Kanban / Danh sách**. Lịch và Thống kê bổ sung ở các phiên bản sau, không hiển thị nút chưa hoạt động.
4. Tìm kiếm và bộ lọc: trạng thái, ưu tiên, danh mục, thời hạn, học sinh, nguồn; bộ lọc phụ thu gọn trên mobile, có nút đặt lại.
5. Nội dung theo chế độ; bấm thẻ/dòng mở dialog chi tiết, không bắt người dùng rời trang.

### Hành vi từng chế độ

- **Hôm nay**, đề xuất là chế độ mặc định: nhóm Quá hạn, Đến hạn hôm nay, Sắp đến hạn trong 7 ngày; có truy cập nhanh các việc chưa đặt hạn. Không coi công việc hoàn thành/hủy là việc đang cần xử lý.
- **Kanban**: ba cột Cần làm, Đang làm, Hoàn thành. Có lựa chọn hiện Tạm hoãn và Đã hủy; khi lọc trực tiếp các trạng thái này phải hiện cột tương ứng. Mỗi cột có tổng số và tải thêm riêng, tránh bỏ sót việc do phân trang chung.
- **Danh sách**: bảng trên desktop, thẻ gọn trên mobile; phân trang, tìm kiếm và sắp xếp phía server.
- Kéo thả giữa các cột dùng cùng API chuyển trạng thái với menu. Mobile và bàn phím luôn có menu đổi trạng thái thay thế.
- Đề xuất V1 chỉ kéo thả để đổi trạng thái; thứ tự trong cột theo ưu tiên/hạn. Sắp thứ tự thủ công trong cột cần cơ chế lưu vị trí riêng, không trộn với cách sắp xếp mặc định.
- **Chi tiết**: tên, trạng thái, ưu tiên, hạn, mô tả, checklist, liên kết nguồn, nhắc nhở, lịch sử ngắn và menu thao tác.
- Form thêm/sửa: các trường thường dùng hiện trước; liên kết, nhắc nhở và checklist ở các nhóm có thể mở rộng. Giữ dữ liệu đang nhập khi lưu lỗi.
- Hoàn thành khi checklist chưa đủ: cảnh báo và cho xác nhận; không tự tick các mục còn lại.

### Phong cách

- Dùng component hiện có: `Dialog`, `ConfirmDialog`, `Button`, `Field`, `SelectDropdown`, các trạng thái rỗng/lỗi/đang tải.
- Nền giấy ô ly, viền mực, vàng/hồng/mint, font Be Vietnam Pro và Patrick Hand; dùng nhãn chữ cùng màu để phân biệt trạng thái.
- Bám giao diện sáng hiện tại. Dark Mode trong bản đề xuất được tách thành mở rộng toàn hệ thống, tránh chỉ đổi riêng trang công việc.
- Empty State và lời nhắc Admin Mèo dùng ngắn gọn; thông báo lỗi cần mô tả rõ nguyên nhân và cách thử lại.
- Dialog hỗ trợ Escape, quản lý focus, cuộn nội dung và thao tác được trên màn hình nhỏ.

## 3. Chia phiên bản và phạm vi FR

| Phiên bản | Phạm vi | Kết quả bàn giao |
|---|---|---|
| V1.0 — Nền tảng | FR-TSK-001–011, 013–015, 017 | CRUD, chi tiết, vòng đời, ưu tiên, hạn, 5 danh mục mặc định, lọc/sắp xếp, checklist, Hôm nay/Danh sách/Kanban, nhắc trong ứng dụng, liên kết học sinh/buổi học |
| V1.1 — Tự động hóa | FR-TSK-012, 016, 018 | Công việc lặp, quy tắc tự tạo việc có bật/tắt, lịch ngày/tuần/tháng và tùy chọn hiện lịch dạy |
| V1.2 — Mở rộng | FR-TSK-019–022 | Thống kê, tra cứu lịch sử đầy đủ, kho lưu trữ/khôi phục, sao chép |

Lịch sử thay đổi được ghi ngay từ V1.0; V1.2 chỉ mở rộng màn hình tra cứu và bộ lọc. Đính kèm chưa nằm trong 22 FR có đặc tả đầy đủ, cần xác định phạm vi riêng. Danh mục tùy chỉnh cũng là phần mở rộng, chưa đưa vào V1.0.

## 4. Các quy tắc cần thống nhất

### Trạng thái

| Trạng thái hiện tại | Trạng thái đích được phép |
|---|---|
| Cần làm | Đang làm, Hoàn thành, Tạm hoãn, Đã hủy |
| Đang làm | Hoàn thành, Tạm hoãn, Đã hủy |
| Tạm hoãn | Cần làm, Đang làm, Đã hủy |
| Hoàn thành | Cần làm hoặc Đang làm, bắt buộc lý do mở lại |
| Đã hủy | Không mở lại; V1.2 có thể sao chép thành việc mới |

- Tạm hoãn/hủy cần lý do. Gửi lại cùng trạng thái không tạo thêm sự kiện thay đổi.
- `completed_at` được đặt khi hoàn thành, xóa khi mở lại; lịch sử hoàn thành cũ được giữ.
- Quá hạn là giá trị tính từ thời hạn và thời gian hiện tại; không tạo trạng thái `OVERDUE`.
- Checklist 100% không tự hoàn thành việc chính; việc không có checklist hiển thị “Không có checklist”, không mặc định 0%.
- Lưu trữ và xóa mềm độc lập với trạng thái. Xóa công việc không xóa các đối tượng liên kết.

### Ngày giờ và nhắc nhở

- Múi giờ nghiệp vụ `Asia/Ho_Chi_Minh`, nhất quán với lịch dạy.
- Lưu rõ loại hạn: không hạn / chỉ ngày / ngày giờ. Hạn chỉ ngày có hiệu lực đến cuối ngày địa phương, không chuyển thành đầu ngày UTC.
- Đề xuất nhắc mặc định **tắt**. Khi bật, người dùng chọn thời điểm cụ thể hoặc khoảng trước hạn; kênh V1 chỉ trong ứng dụng.
- Đề xuất dừng nhắc khi tạm hoãn; khi tiếp tục chỉ lập lịch cho các mốc tương lai. Hoàn thành/hủy/lưu trữ/xóa luôn dừng nhắc.
- Đổi hạn hoặc cấu hình nhắc tăng phiên bản lịch nhắc, vô hiệu lịch cũ. Mở lại/khôi phục không gửi bù mốc đã qua.
- Nhắc tương đối cần có hạn; mốc nhắc đã qua phải được báo rõ, không âm thầm gửi ngay.
- Tiến trình định kỳ dùng lịch lưu trong DB và chạy theo phút; sau khởi động lại có thể tiếp tục xử lý các lịch đang hoạt động đến hạn. Không dùng timer trong bộ nhớ làm nguồn lịch chính.

### Liên kết và giới hạn đề xuất

- Tên tối đa 150 ký tự; mô tả 3.000 ký tự; nội dung checklist 200 ký tự/mục. Giới hạn số mục và số lịch nhắc cần xác định trước khi triển khai API tương ứng.
- Mọi mã học sinh/buổi học đều được kiểm tra quyền sở hữu ở server. Nếu chọn cả hai, buổi học phải thuộc học sinh đó.
- Chọn buổi học trước có thể tự điền học sinh; đổi học sinh phải xác nhận bỏ buổi học không phù hợp.
- Liên kết lưu bằng ID; giao diện đọc ngày giờ và trạng thái hiện hành. Học sinh ngừng học/buổi học bị hủy vẫn được mô tả rõ, không tự hủy công việc.
- Xóa mềm chưa có lịch xóa vĩnh viễn tự động; thời gian giữ và khả năng phục hồi việc đã xóa cần quyết định riêng. Khôi phục ở FR-TSK-021 chỉ áp dụng việc lưu trữ.

## 5. Thiết kế dữ liệu dự kiến

V1.0 tạo các bảng sau bằng migration:

| Bảng | Dữ liệu chính |
|---|---|
| `tasks` | UUID, `user_id`, tên/mô tả, trạng thái, ưu tiên, danh mục, ngày bắt đầu, loại hạn/ngày hạn/thời điểm hạn, `student_id`, `lesson_id`, nguồn, `completed_at`, `archived_at`, `deleted_at`, `request_key`, `row_version`, thời gian tạo/sửa |
| `task_checklist_items` | Công việc, nội dung, thứ tự, cờ và thời điểm hoàn thành |
| `task_reminders` | Công việc, kiểu nhắc, cấu hình, mốc thực thi, phiên bản lịch, trạng thái, thông tin retry/claim |
| `task_history` | Công việc, người/hệ thống thực hiện, loại thao tác, trước/sau, lý do, thời điểm |

V1.1 thêm mẫu lặp, cấu hình tự tạo việc, khóa sự kiện và tham chiếu nguồn tài chính khi cần. Mỗi kỳ lặp là một `Task` độc lập. V1.2 mới cần `task_categories` nếu danh mục tùy chỉnh được đưa vào phạm vi.

Các ràng buộc chính:

- Unique `(user_id, request_key)` chống tạo lặp; gửi lại cùng khóa nhưng nội dung khác phải báo xung đột.
- Dùng `row_version` cho mọi thay đổi, kể cả checklist/chuyển trạng thái. Kiểm tra và cập nhật có điều kiện trong transaction; không chỉ đọc rồi so sánh phiên bản ở mã ứng dụng.
- Cập nhật task, checklist, lịch nhắc và lịch sử tương ứng trong cùng transaction.
- Chỉ mục theo chủ sở hữu/trạng thái/thời hạn, bản đang hoạt động và lịch nhắc đến hạn; chỉ mục tìm kiếm bổ sung theo nhu cầu truy vấn thực tế.
- Không cascade xóa từ công việc sang học sinh, buổi học hoặc tài chính.

## 6. Backend và API

Tạo `ngoclinh_be/src/modules/tasks/` theo cấu trúc hiện có: constants, entities, dto, services, controllers và module. Đăng ký vào `AppModule`; dùng guard đăng nhập và role gia sư.

API V1 dự kiến, dưới tiền tố `/api/v1`:

| API | Công dụng |
|---|---|
| `GET /tasks` | Tìm kiếm, lọc, sắp xếp, phân trang |
| `GET /tasks/summary` | Số lượng theo trạng thái, quá hạn, hôm nay, không hạn |
| `GET /tasks/board` | Tổng số và trang dữ liệu từng cột Kanban, dùng cùng bộ lọc |
| `POST /tasks` | Tạo cùng checklist/nhắc nhở tùy chọn, nhận khóa chống lặp |
| `GET /tasks/:id` | Chi tiết và thông tin nguồn hiện hành |
| `PATCH /tasks/:id` | Sửa nội dung, hạn, liên kết, ưu tiên, có phiên bản |
| `PATCH /tasks/:id/status` | Chuyển trạng thái, lý do và xác nhận cần thiết |
| `DELETE /tasks/:id` | Xóa mềm, kiểm tra phiên bản và xác nhận |
| `PUT /tasks/:id/checklist` | Lưu checklist/thứ tự trong transaction, kiểm tra phiên bản task |
| `PUT /tasks/:id/reminders` | Cập nhật cấu hình nhắc, hủy lịch cũ |
| `GET /tasks/:id/history` | Lịch sử rút gọn có phân trang; mở rộng bộ lọc ở V1.2 |

Các route cố định như `summary`, `board` phải đăng ký trước route `:id`. Chuẩn phân trang, lỗi và UUID theo backend hiện tại. Lỗi xung đột trả mã phù hợp để frontend giữ bản nháp và cho tải dữ liệu mới.

### Tích hợp thông báo

- Mở rộng notification thêm `task_id` và loại `TASK_REMINDER`; cập nhật DTO lọc và kiểu dữ liệu frontend.
- Tách khái niệm loại thông báo khỏi bốn `ReminderType` của cài đặt lịch dạy/học phí hiện tại; nhắc từng công việc do `task_reminders` quản lý.
- Tái sử dụng bảng thông báo và phần ghi thông báo. Đề xuất tách writer chung để Tasks phụ thuộc một chiều vào Notifications; tránh hai module import qua lại.
- Worker claim lịch nhắc trong DB, kiểm tra lại trạng thái/phiên bản task và ghi notification trong transaction. Unique key theo công việc + lịch nhắc + phiên bản đảm bảo nhiều tiến trình hoặc retry không gửi trùng.
- Thêm nhánh xử lý trong `notification-action-dialog.tsx`: bấm Mở hiển thị `TaskDetailDialog`; đánh dấu đọc không đồng nghĩa hoàn thành.
- Có đường dẫn `/tasks?task_id=...` để mở lại đúng dialog từ liên kết trực tiếp; task không còn khả dụng có trạng thái thông báo rõ ràng.
- Kiểm thử lại bốn loại thông báo hiện có sau migration và thay đổi kiểu dữ liệu.

## 7. Frontend

Tạo `ngoclinh_fe/src/features/tasks/` gồm:

- `types`, `schemas`, `services`, `queries`: hợp đồng API, kiểm tra form, cache và mutation.
- `tasks-view`, `task-today-view`, `task-list`, `task-board`, `task-card`.
- `task-form-dialog`, `task-detail-dialog`, `task-status-dialog`, `task-checklist`, `task-reminder-fields`, `task-history`.
- Route `src/app/(workspace)/tasks/page.tsx` và mục menu trong `src/config/navigation.ts`.

Nguyên tắc đồng bộ:

- Các view dùng chung bộ lọc và API nghiệp vụ; lưu view/bộ lọc vào URL để tải lại không mất ngữ cảnh.
- Mutation cập nhật lại chi tiết, danh sách, board và số liệu; không tự sửa cache của lịch dạy/học phí khi chỉ đổi task.
- Kéo thả có phản hồi ngay nhưng hoàn nguyên khi lỗi/xung đột; thao tác cần lý do mở dialog trước khi gửi.
- Nếu bổ sung thư viện kéo thả, chọn sau khi đối chiếu React 19, touch và hỗ trợ bàn phím; không mặc định thêm thư viện lịch/kéo thả chỉ để dựng prototype.
- Việc liên quan buổi học mở được dialog nghiệp vụ hiện có; xử lý nguồn xong chỉ gợi ý hoàn thành task, không tự đổi trạng thái task.

## 8. Thứ tự thực hiện và điều kiện hoàn thành

| Bước | Công việc | Hoàn thành khi |
|---|---|---|
| 1 | Chốt phạm vi V1, vòng đời, loại hạn, quy tắc nhắc và hợp đồng API | Có quyết định rõ cho các trường hợp biên, không còn cách hiểu khác nhau giữa FE/BE |
| 2 | Dựng giao diện Hôm nay/Danh sách/Kanban và dialog bằng dữ liệu minh họa | Xem được desktop/mobile; dữ liệu mẫu được ghi rõ và chưa trộn với dữ liệu thật |
| 3 | Migration + API CRUD + quyền sở hữu + phiên bản + lịch sử | Tạo/sửa/xóa an toàn, không truy cập chéo tài khoản, không tạo trùng |
| 4 | Tích hợp dữ liệu thật, checklist, bộ lọc và liên kết học sinh/buổi học | Các view và số liệu khớp sau mọi thao tác; bỏ dữ liệu mẫu khỏi luồng sử dụng |
| 5 | Kéo thả/menu trạng thái và toàn bộ quy tắc vòng đời | Kéo thả/menu tương đương; lỗi hoàn nguyên; mobile và bàn phím dùng được |
| 6 | Nhắc việc và mở dialog từ thông báo | Lịch cũ được hủy đúng, retry không trùng, không nhắc việc đã kết thúc |
| 7 | Kiểm thử tích hợp, migration và nghiệm thu V1 | Đạt ma trận kiểm thử dưới đây và kiểm tra build/typecheck/lint phù hợp |
| 8 | V1.1: lặp → lịch → tự tạo việc | Mẫu lặp không trùng kỳ, không sửa lịch sử; sự kiện nguồn không bị thất bại vì tạo task lỗi |
| 9 | V1.2: lưu trữ/sao chép → lịch sử đầy đủ → thống kê | Bảo toàn lịch sử; công thức thống kê được định nghĩa và đối chiếu dữ liệu |

Không ước lượng lịch bàn giao cố định trước khi chốt phạm vi và mức độ tương tác của prototype.

## 9. Quy tắc cho các phiên bản sau

- Lặp ngày/tuần/tháng có preview; đề xuất ngày 29–31 rơi vào tháng ngắn dùng ngày cuối tháng. Không tự sinh bù kỳ quá khứ.
- Khóa sinh việc lặp theo mẫu + kỳ; sửa các lần tương lai dùng phiên bản mẫu mới, không sửa các bản lịch sử. Dừng mẫu không xóa các task đã sinh.
- Tự tạo việc dùng cấu hình bật/tắt từng loại. Nên bắt đầu bằng học sinh mới, buổi học chưa xác nhận và công nợ quá hạn, sau đó mở rộng các mẫu còn lại.
- Sự kiện tự tạo việc được ghi nhận bền vững hoặc được đối soát lại từ nguồn; không chỉ dùng callback trong bộ nhớ. Consumer retry có khóa sự kiện chống trùng và không làm hỏng giao dịch nguồn.
- Khi nguồn không còn cần xử lý, hiển thị trạng thái nguồn và gợi ý đóng task; không tự hoàn thành task.
- Tránh nhắc kép giữa thông báo nghiệp vụ cũ và task tự sinh: quyết định rõ sự kiện nào tạo việc, sự kiện nào phát nhắc, và cấu hình mặc định trước khi bật.
- Lịch có khu vực việc không hạn. Đổi hạn task không đổi lịch buổi học.
- Lưu trữ giữ trạng thái; khôi phục chỉ nhắc các mốc tương lai. Sao chép tạo bản độc lập, nguồn MANUAL, checklist chưa xong và không mang lịch sử/nhắc đã gửi.
- Thống kê tách số tạo theo `created_at`, số hoàn thành theo lịch sử sự kiện hoàn thành, và trạng thái hiện hành theo `completed_at`. Phải chốt cách tính khi một việc được hoàn thành rồi mở lại/hoàn thành nhiều lần.
- Tỷ lệ hoàn thành cần định nghĩa rõ tập việc của kỳ; tỷ lệ đúng hạn chỉ xét việc hoàn thành có hạn. Mẫu số 0 hiển thị không áp dụng. Không dùng dữ liệu giả khi chưa có số liệu.

## 10. Ma trận nghiệm thu tối thiểu

- Quyền sở hữu: list, detail, sửa, xóa, checklist, lịch nhắc, lịch sử và nguồn liên kết đều không lộ hoặc thay đổi dữ liệu tài khoản khác.
- Toàn vẹn: hai tab sửa cùng phiên bản; hai request tạo cùng khóa; checklist cập nhật đồng thời; task/history/reminder rollback cùng nhau khi transaction lỗi.
- Vòng đời: toàn bộ chuyển trạng thái hợp lệ và không hợp lệ; mở lại có lý do; quá hạn không đổi trạng thái; checklist không tự hoàn thành task.
- Ngày giờ: không hạn, hạn ngày, hạn ngày giờ, đúng ranh giới nửa đêm Việt Nam, bắt đầu sau hạn, hạn quá khứ có xác nhận.
- Danh sách/board: kết hợp bộ lọc, thứ tự ổn định, phân trang/tải thêm không mất hoặc trùng task, số thẻ tóm tắt tính toàn bộ tập lọc.
- Liên kết: sai chủ sở hữu, sai học sinh, học sinh ngừng học, buổi bị dời/hủy hoặc nguồn không còn khả dụng.
- Nhắc: đổi hạn trước lúc nhắc, hoàn thành/hủy/xóa/tạm hoãn đồng thời với worker, khởi động lại worker, nhiều worker, retry và lịch đã bị thay thế.
- Giao diện: giữ bản nháp khi lỗi, chống nhấn lưu lặp, kéo thả thất bại hoàn nguyên, focus/keyboard/mobile, không tràn ngang, trạng thái rỗng và thử lại.
- Hồi quy: lịch dạy, xác nhận buổi học, học phí, thanh toán và bốn loại thông báo đang có.
- V1.1/V1.2: tháng ngắn/năm nhuận, sửa tương lai của mẫu lặp, sự kiện bị phát lại, lưu trữ/khôi phục không nhắc bù, sao chép độc lập và công thức thống kê.

Sau khi chốt phạm vi, cập nhật tài liệu màn hình/API, thiết kế cơ sở dữ liệu và ma trận FR–AC–test trong `ngoclinh_docx`; giữ phân biệt yêu cầu gốc với các quyết định mở rộng đã duyệt.
