# Website quản lý gia sư — đặc tả chức năng và nghiệp vụ cho AI Coding

> Nguồn chính: [SRS GIA SƯ — tab đặc tả](https://docs.google.com/document/d/1rtkKlFNHjKTuQ5Jl39MLcOOadq3reNhj4_DvwnU45Kg/edit?tab=t.h1ya8v43k15v#heading=h.6qbtxx1ohvekr), Chương 1–3, đọc ngày 13/12/2026. Revision: `AIABs584x0Hauyhhtnr6SR6guH98h8ASEysr2-B8kn094xg0pNG5RwDQF1bF-XVHYtqBz3yT80hwfFtCUU9mi26mtUfvOEzn-2h5CbO_W5s`.
>
> Đây là bản tổng hợp triển khai, không phải bản sao nguyên văn. Bao phủ 53 FR thuộc 10 nhóm của SRS; giữ mã FR, mức ưu tiên và các quy tắc nghiệp vụ, dữ liệu, luồng ngoại lệ chính. Các gợi ý mô hình, API, test và thứ tự triển khai ở cuối là đề xuất kỹ thuật, không phải yêu cầu đã được khách hàng phê duyệt. Chương 4 trong tab nguồn mới có tiêu đề, chưa có đặc tả NFR chi tiết. Không sử dụng tài liệu iTEST hoặc prototype MGTA làm yêu cầu cho hệ thống này.

## 0. Chỉ dẫn cho AI Coding

- Đọc toàn bộ file trước khi thiết kế hoặc viết code. Đối chiếu mã FR với SRS gốc khi cần chi tiết DR/BR/AC/EX/ST nguyên văn.
- Không tự mở rộng phạm vi, chọn công nghệ, suy diễn quy tắc tài chính, hay biến phương án đề xuất thành quy định đã duyệt. Nếu repo đã có stack, convention và migration thì giữ chúng trừ khi có chỉ dẫn khác.
- Phân loại: **Cao / Trung bình / Thấp** là ưu tiên theo SRS, không đồng nghĩa đã duyệt. **Đề xuất / mở rộng / cần xác nhận** phải tách khỏi chức năng đã xác định; không âm thầm bật.
- Tất cả kiểm tra quyền, trạng thái, tiền, trùng lịch và tính nhất quán phải được thực hiện ở tầng xử lý nghiệp vụ phía server; frontend chỉ hỗ trợ hiển thị và xác thực sớm. Đây là hướng triển khai đề xuất để đảm bảo BR.
- Mỗi thay đổi phải có kiểm thử cho luồng thành công, dữ liệu sai, không có quyền, trạng thái không cho phép, thao tác lặp, cập nhật đồng thời và rollback khi phù hợp. Không báo thành công giả.

## 1. Bài toán và phạm vi

Website phục vụ một gia sư cá nhân quản lý tập trung học sinh, lịch dạy, mức phí theo buổi, xác nhận kết quả giảng dạy, nhắc nhở, học phí tháng, thanh toán và công nợ. Truy cập qua trình duyệt máy tính hoặc điện thoại.

### 1.1. Tác nhân

| Tác nhân | Trách nhiệm / quyền |
|---|---|
| Giáo viên | Người dùng trực tiếp duy nhất trong phạm vi ban đầu: đăng nhập, quản lý hồ sơ của mình, học sinh, lịch, phí, xác nhận buổi, chốt, ghi nhận thực nhận, báo cáo, thiết lập. |
| Hệ thống | Sinh buổi từ lịch mẫu, tính phí, tổng hợp, nhắc nhở, suy ra công nợ và trạng thái thanh toán. Không tự xác nhận việc đã dạy, đã nhận tiền hoặc tự chốt. |
| Học sinh / phụ huynh | Đối tượng được quản lý và thanh toán; không có tài khoản hoặc thao tác trực tiếp trên website. |

Mọi truy xuất và thao tác phải giới hạn dữ liệu của giáo viên đang đăng nhập. Không có vai trò quản trị trung tâm hoặc phân công nhiều giáo viên trong phạm vi này.

### 1.2. Ngoài phạm vi ban đầu

- Video/Zoom hoặc lớp học online; bài tập, điểm số, đề thi, đánh giá học tập chuyên sâu.
- Cổng học sinh/phụ huynh; tài khoản của họ; tự gửi nhắc nợ cho họ.
- Cổng thanh toán, giao dịch ngân hàng, tự động đối soát; tính lương giáo viên; trung tâm nhiều giáo viên.
- Ứng dụng Android/iOS độc lập; tích hợp Zalo, Google Calendar và dịch vụ ngoài chưa được thống nhất.
- Điều chỉnh sau chốt, xuất ảnh/PDF, tùy chỉnh mẫu và các quy trình mở rộng: chỉ bật khi được duyệt (xem mục 6).

### 1.3. Quy trình tổng thể

1. Giáo viên đăng nhập → tạo hồ sơ học sinh → thiết lập phí có ngày hiệu lực → thiết lập một hoặc nhiều khung lịch tuần.
2. Hệ thống sinh các buổi tương lai hợp lệ, kiểm tra trùng, lập nhắc trước giờ; giáo viên có thể thêm buổi phát sinh.
3. Giáo viên chuyển/hủy lịch khi cần; hệ thống giữ lịch sử, cập nhật nhắc tương ứng. Sau buổi, giáo viên xác nhận đã dạy hoặc nghỉ; nếu chưa xác nhận thì nhắc xử lý.
4. Hệ thống tính phí dự kiến từ buổi đủ điều kiện; giáo viên xem chi tiết, xử lý dữ liệu thiếu, thêm điều chỉnh hợp lệ, xem trước và chủ động chốt học phí từng học sinh/kỳ.
5. Hệ thống tạo căn cứ phải thu đúng một lần; giáo viên ghi nhận tiền thực nhận, hệ thống tính số đã trả, còn nợ, quá hạn và thực thu. Nợ chưa trả tiếp tục theo dõi ở kỳ gốc.
6. Dashboard và báo cáo đọc cùng nguồn nghiệp vụ, không thay đổi dữ liệu.

## 2. Quy tắc lõi xuyên module

### 2.1. Định danh, thời gian, dữ liệu và nhất quán

- Học sinh, lịch mẫu, lần xuất hiện của lịch mẫu, buổi cụ thể, khoản điều chỉnh, bảng chốt/kỳ, khoản phải thu và giao dịch phải phân biệt bằng định danh phù hợp. Không lấy tên học sinh làm khóa.
- Phân biệt lịch mẫu lặp theo tuần với buổi học cụ thể; một lần xuất hiện gốc phải có khóa chống sinh lại kể cả đã chuyển/hủy/nghỉ. Một buổi chuyển nhiều lần vẫn là cùng buổi nghiệp vụ.
- Ngày giờ dùng một múi giờ nghiệp vụ thống nhất; mặc định Việt Nam là đề xuất. Kỳ tháng lịch = từ đầu ngày đầu tháng đến trước đầu ngày đầu tháng sau. Không dùng ngày tạo hay ngày xác nhận để gán kỳ phí. Thực thu dùng ngày thực nhận.
- Số tiền là số nguyên VND, không dùng số thực làm tiền. Mức phí không âm; 0 là miễn phí chỉ khi chính sách cho phép, không dùng 0 thay dữ liệu thiếu. Thanh toán và độ lớn khoản cộng/giảm phải dương. Tổng phí không âm theo phương án đề xuất; không hỗ trợ nợ âm/dư tiền khi chưa duyệt.
- Không xóa vật lý hoặc ghi đè mất lịch sử nghiệp vụ trong các luồng đổi trạng thái, chuyển/hủy, phí và thanh toán. Không tự hồi tố phí hoặc cấu hình lên bản đã chốt.
- Các thao tác liên quan nhiều dữ liệu (chuyển lịch/nhắc, chốt/phải thu, thanh toán/phân bổ/số dư) phải nhất quán. Khi lỗi, bảo toàn dữ liệu trước thao tác; tránh hai thao tác cùng lúc ghi đè hoặc nhân đôi.
- Chỉ xem/tra cứu/preview/export/đánh dấu thông báo đã đọc không làm phát sinh thanh toán, khoản phải thu hay xác nhận buổi.

### 2.2. Trạng thái và điều kiện tính phí

| Đối tượng | Trạng thái/ý nghĩa nghiệp vụ |
|---|---|
| Học sinh | Đang học / Tạm nghỉ / Ngừng học (tập trạng thái đề xuất). Tạm nghỉ/ngừng học dừng sinh buổi mới từ ngày hiệu lực nhưng vẫn theo dõi lịch sử và nợ. |
| Buổi học | Chưa xác nhận / Đã dạy / Nghỉ / Hủy. Buổi quá giờ vẫn chưa xác nhận nếu giáo viên chưa thao tác. Chuyển lịch là thay đổi thời gian, không phải trạng thái kết quả thứ năm. |
| Bảng học phí | Dự kiến/chưa chốt; đã chốt; bản điều chỉnh có phiên bản nếu FR-FEE-007 được duyệt. Không nhầm dự kiến với khoản phải thu. |
| Thanh toán của khoản phải thu | Chưa thanh toán / Thanh toán một phần / Đã thanh toán đủ / Không phải thu (phải thu = 0). Quá hạn là cờ bổ sung. |
| Thông báo | Trạng thái gửi cần phân biệt chưa gửi, gửi thành công, thất bại, hủy nhắc; trạng thái đọc độc lập với gửi và nghiệp vụ liên quan. Tên enum cụ thể là thiết kế. |

| Trạng thái buổi | Phí phát sinh |
|---|---|
| Chưa xác nhận | Không phát sinh; có thể có mức phí áp dụng đã thiết lập. |
| Đã dạy | Mức phí riêng nếu có, nếu không dùng mức phí áp dụng đã lưu của buổi. |
| Nghỉ | Mặc định 0 theo phương án đề xuất; phí nghỉ đột xuất chỉ khi đã duyệt chính sách. |
| Hủy | Không phát sinh; chính sách phí hủy ngoài luồng ban đầu. |
| Chuyển lịch | Không tính ở lịch cũ; tính duy nhất tại ngày dạy mới nếu sau đó đủ điều kiện. |

Chuyển trạng thái buổi: tạo → chưa xác nhận → đã dạy/nghỉ hoặc hủy; chuyển lịch giữ chưa xác nhận. Điều chỉnh chưa chốt cho phép chuyển giữa chưa xác nhận, đã dạy, nghỉ kèm lý do; không dùng luồng đó để chuyển/hủy. Không sửa lịch thông thường đối với buổi đã xác nhận/hủy; không sửa trực tiếp dữ liệu tài chính thuộc kỳ đã chốt. Chốt chỉ do giáo viên xác nhận sau preview còn hiệu lực.

### 2.3. Công thức học phí, thanh toán và báo cáo

```text
phí_buổi = mức_phí_áp_dụng nếu đã dạy
         = phí_nghỉ được duyệt nếu nghỉ có chính sách
         = 0 nếu nghỉ mặc định, hủy hoặc chưa xác nhận
         = lỗi cần xử lý nếu thiếu/sai dữ liệu phí cần thiết

phí_dự_kiến(học_sinh, kỳ) = SUM(phí_buổi đủ điều kiện duy nhất theo ngày dạy)
                           + SUM(khoản cộng hợp lệ) - SUM(khoản giảm hợp lệ)
phải_thu(học_sinh, kỳ) = giá trị bản chốt hiện hành (nếu đã chốt)
đã_trả(khoản) = SUM(phân bổ hợp lệ vào khoản)
còn_nợ(khoản) = phải_thu - đã_trả
nợ_cũ = SUM(dư nợ dương của các khoản kỳ gốc trước kỳ đang xem)
tổng_còn_phải_trả = nợ_cũ + dư nợ kỳ hiện tại
thực_thu(khoảng ngày) = SUM(số tiền giao dịch hợp lệ theo ngày thực nhận)
quá_hạn = (còn_nợ > 0) AND (ngày hiện tại > ngày đến hạn)
```

- Mức phí riêng thay thế, không cộng thêm vào mức mặc định; khoản điều chỉnh kỳ không sửa giá phí từng buổi.
- Chưa chốt không có công nợ chính thức; phí dự kiến không đồng nghĩa phải thu hoặc thực thu. Nợ cũ không là phí phát sinh mới, không nhân bản qua tháng.
- Khoản phải thu bằng 0 → không phải thu. Phải thu > 0, đã trả = 0 → chưa thanh toán. 0 < đã trả < phải thu → trả một phần. Phải thu > 0, còn nợ = 0 → trả đủ. Không cho người dùng sửa trực tiếp trạng thái thanh toán mà không có căn cứ giao dịch.
- Nếu đa kỳ được duyệt, tổng phân bổ phải bằng số tiền giao dịch, từng phần không vượt dư nợ, cùng học sinh và giáo viên; thực thu đếm giao dịch một lần.
- Chỉ dùng bản chốt/phiên bản giao dịch hiệu lực trong tổng hiện hành, không cộng bản gốc và bản điều chỉnh cùng lúc.

## 3. Đặc tả 53 yêu cầu chức năng

Mỗi mục dưới đây giữ ID và ưu tiên gốc; nội dung gộp đầu vào, DR/BR, luồng chính và kết quả/ngoại lệ cần kiểm thử. Quy tắc chung: đầu vào sai báo lỗi, ngoài quyền từ chối, không có dữ liệu hiển thị rỗng hợp lệ, lỗi tải cho thử lại và không giả lập tổng 0, lỗi lưu không làm mất dữ liệu cũ.

### 3.1. ACC — Quản lý tài khoản (SRS 3.2)

#### FR-ACC-001 — Đăng nhập, đăng xuất và quản lý phiên [Cao]
- Tài khoản đã được cấp, được phép truy cập. Nhập định danh email hoặc username theo cấu hình và mật khẩu, cả hai bắt buộc. Mật khẩu đối chiếu nguyên trạng, không trim.
- Kiểm tra dữ liệu, xác thực, cấp phiên hợp lệ, chuyển Dashboard; các trang quản lý cần phiên đúng tài khoản và chưa hết hạn. Đăng xuất vô hiệu phiên hiện tại và về đăng nhập.
- Sai mật khẩu/tài khoản bị hạn chế: từ chối bằng thông báo chung, không tiết lộ tồn tại tài khoản. Thiếu trường báo lỗi tại trường; phiên hết hạn yêu cầu đăng nhập lại. Không lưu/log/hiển thị mật khẩu rõ; lỗi xác thực không cấp phiên.
- Thời hạn phiên, giới hạn thử sai chưa có ngưỡng được xác nhận trong Chương 4.

#### FR-ACC-002 — Đổi và khôi phục mật khẩu [Cao]
- Đổi: yêu cầu phiên hợp lệ, mật khẩu hiện tại, mật khẩu mới và xác nhận trùng; xác minh mật khẩu hiện tại trước khi lưu. Khôi phục: định danh và xác minh quyền sở hữu theo kênh đăng ký; thông tin xác minh đúng tài khoản, còn hạn, dùng một lần.
- Yêu cầu khôi phục phản hồi chung, không lộ tài khoản tồn tại. Sau thành công, mật khẩu cũ không dùng được; xử lý phiên cũ theo chính sách bảo mật được xác nhận.
- Sai xác minh/hết hạn/đã dùng/không thể xác minh hoặc mật khẩu không hợp lệ thì từ chối; lỗi lưu hay phiên hết hạn giữ nguyên mật khẩu. Không làm thay đổi hồ sơ học sinh, lịch, phí.
- Chính sách mật khẩu, kênh khôi phục, thời hạn token và thu hồi phiên cần thống nhất.

#### FR-ACC-003 — Quản lý hồ sơ cá nhân [Trung bình]
- Xem/sửa hồ sơ của mình: họ tên bắt buộc, điện thoại, email liên hệ, avatar tùy chọn; trim họ tên/điện thoại/email, kiểm tra định dạng. Đề xuất tên tối đa 100 ký tự, email 254, JPG/JPEG/PNG/WEBP tối đa 5 MB.
- Chỉ sửa trường hồ sơ; đổi/xóa avatar, ảnh mặc định là đề xuất. Email liên hệ không tự đổi định danh đăng nhập (đề xuất). Không sửa dữ liệu giảng dạy/tài chính/xác thực.
- Lưu hợp lệ rồi hiển thị hồ sơ mới; ảnh lỗi giữ ảnh cũ; hủy hoặc lỗi lưu giữ hồ sơ cũ.

### 3.2. DSH — Trang tổng quan (SRS 3.3)

#### FR-DSH-001 — Xem tổng quan hoạt động giảng dạy [Trung bình]
- Khoảng ngày/tháng mặc định kỳ hiện tại, bắt đầu ≤ kết thúc. Hiển thị số học sinh đang học theo trạng thái hiện tại, số buổi theo ngày dạy và từng trạng thái.
- Không đếm trùng học sinh/buổi chuyển lịch, không coi buổi qua giờ là đã dạy. Không có dữ liệu hiển thị 0 và rỗng; lỗi tải phân biệt với 0 thật.

#### FR-DSH-002 — Xem lịch dạy và các công việc cần xử lý [Cao]
- Lấy thời điểm hiện tại, khoảng ngày, lịch, trạng thái, công việc học phí. Buổi sắp tới còn hiệu lực, chưa kết thúc/hủy, bắt đầu ≥ hiện tại; sắp theo giờ tăng dần, mỗi buổi một lần.
- Danh sách cần xác nhận: đã qua giờ kết thúc nhưng còn chưa xác nhận; loại buổi đã dạy/nghỉ/hủy. Hiển thị công việc tổng kết và công nợ theo dữ liệu thực tế; liên kết đến đúng buổi/kỳ/khoản.
- Chuyển lịch phản ánh giờ mới; khi dữ liệu vừa thay đổi tải lại; không xử lý tự động chỉ vì mở dashboard.

#### FR-DSH-003 — Xem tổng quan học phí và công nợ [Cao]
- Chọn kỳ hợp lệ; hiển thị phí dự kiến, phí đã chốt, thực thu theo ngày nhận, còn phải thu từ khoản đã chốt/phân bổ hợp lệ; tách các khái niệm rõ ràng.
- Chưa chốt có nhãn rõ; nợ chuyển kỳ không cộng hai lần. Đối chiếu FR-FEE-002, FR-PAY-004, lịch sử thanh toán và báo cáo.

### 3.3. STU — Quản lý học sinh (SRS 3.4)

#### FR-STU-001 — Quản lý danh sách học sinh [Cao]
- Danh sách tên, liên hệ nếu có, trạng thái, phí hiện hành; tìm kiếm theo tên/liên hệ, trim từ khóa, tìm không phân biệt hoa thường là đề xuất; lọc trạng thái, kết hợp lọc/tìm kiếm, phân trang nếu dài.
- Một hồ sơ một dòng, học sinh ngừng học vẫn tra cứu được; cập nhật sau tải lại; bộ lọc sai báo lỗi, không khớp hiển thị rỗng.

#### FR-STU-002 — Thêm học sinh [Cao]
- Họ tên bắt buộc (không toàn khoảng trắng, tối đa 100 ký tự đề xuất); liên hệ học sinh/phụ huynh, ghi chú tùy chọn; kiểm tra điện thoại/email nếu nhập. Lớp, môn học, ngày bắt đầu tùy chọn theo đề xuất, văn bản/ngày hợp lệ. Phí có thể nhập ngay hoặc trước khi lập lịch. Trạng thái ban đầu đang học theo đề xuất.
- Phí VND nguyên không âm, miễn phí 0 phải được xác nhận. Cấp ID riêng và gắn giáo viên hiện tại. Cảnh báo hồ sơ tên/liên hệ tương tự, cho xác nhận hoặc hủy; không cấm trùng tên tuyệt đối.
- Không tự tạo lịch hoặc khoản phải thu khi chưa thiết lập; môn học chỉ mang tính mô tả, không mặc nhiên có học nhóm/giá theo môn. Lưu lặp không sinh hồ sơ trùng; lỗi giữ dữ liệu nhập.

#### FR-STU-003 — Cập nhật thông tin học sinh [Cao]
- Mã hồ sơ bất biến; sửa họ tên, liên hệ, ghi chú, lớp, môn, ngày bắt đầu theo DR-STU-002. Các trường không chọn giữ nguyên; kiểm tra quyền và phiên bản.
- Không sửa lịch sử, phí chốt hoặc tự tạo/xóa/chuyển lịch khi đổi thông tin hành chính. Đổi trạng thái qua STU-004, đổi mức phí qua STU-006. Dữ liệu đã thay đổi yêu cầu tải lại.

#### FR-STU-004 — Quản lý trạng thái học sinh [Cao]
- Chọn trạng thái mới, ngày hiệu lực và lý do tùy chính sách. Đề xuất đang học/tạm nghỉ/ngừng học; lưu lịch sử trạng thái, thời điểm.
- Tạm nghỉ/ngừng học: dừng sinh buổi tự động từ ngày hiệu lực, cảnh báo và cho rà soát lịch tương lai đã có, không tự xóa. Cách xử lý lịch đã sinh cần duyệt.
- Quay lại đang học chỉ sinh tương lai theo mẫu còn hiệu lực, không bù quá khứ. Lịch sử và nợ luôn giữ. Lỗi cập nhật không đổi trạng thái/lịch.

#### FR-STU-005 — Xem chi tiết và lịch sử học sinh [Cao]
- Chọn học sinh đúng quyền, khoảng thời gian/kỳ tùy chọn; hiển thị hồ sơ hiện tại, lớp/môn/ngày bắt đầu nếu có (ghi rõ chưa cung cấp nếu thiếu), phí hiện hành, lịch, buổi, lịch sử học phí, thanh toán và công nợ.
- Phân biệt dự kiến, đã chốt, đã nhận; buổi chuyển chỉ tính tại giờ mới và có lịch sử thay đổi; ngừng học vẫn tra cứu. Nếu một nhóm dữ liệu lỗi tải phải báo nhóm đó, không suy diễn.

#### FR-STU-006 — Thiết lập mức học phí của học sinh [Cao]
- Nhập mức phí VND nguyên không âm, ngày hiệu lực, lý do tùy chọn. Các khoảng hiệu lực không mâu thuẫn; tra mức theo ngày dạy, lưu lịch sử và phí áp dụng từng buổi.
- Mức mới không hồi tố buổi đã xác nhận hoặc bảng đã chốt. Với buổi tương lai đã tạo, đề xuất xem phạm vi ảnh hưởng và xác nhận cập nhật. Không ghi đè phí riêng của buổi ngoài chính sách.
- Thiếu phí/sai ngày báo lỗi; dùng SES-005 để chỉnh một buổi, FEE-007 cho bản chốt nếu được duyệt. Lỗi giữ mức cũ.

### 3.4. SCH — Quản lý lịch dạy (SRS 3.5)

#### FR-SCH-001 — Xem lịch dạy [Cao]
- Ngày/tuần/tháng, mặc định theo cài đặt/ngày hiện tại; ngày tham chiếu, bộ lọc học sinh/trạng thái; hiển thị tên, giờ bắt đầu/kết thúc, trạng thái, mở chi tiết.
- Chỉ giờ hiện hành, mỗi buổi một lần; lịch cũ chuyển không là buổi riêng; có thể lọc hủy. Dữ liệu cập nhật sau reload; không tự xác nhận khi qua giờ.

#### FR-SCH-002 — Thiết lập lịch học cố định [Cao]
- Học sinh đang học; một hoặc nhiều khung thứ trong tuần, giờ bắt đầu/kết thúc, ngày bắt đầu hiệu lực bắt buộc; ngày kết thúc và ghi chú tùy chọn. Kết thúc sau bắt đầu; không qua ngày trong phương án ban đầu; ngày hết hiệu lực ≥ ngày bắt đầu.
- Kiểm tra khung cùng mẫu, mẫu khác và buổi cụ thể theo SCH-008; chặn trùng chưa xử lý theo đề xuất. Mẫu chỉ để sinh buổi, không phải buổi đã dạy/phải thu.
- Lưu lịch sử mẫu và hiệu lực; khi đổi chỉ áp dụng tương lai, hiển thị buổi tương lai bị ảnh hưởng để giáo viên xác nhận; giữ buổi đã xác nhận và buổi phát sinh độc lập. Sinh buổi theo SCH-003.

#### FR-SCH-003 — Tự động tạo buổi học theo lịch cố định [Cao]
- Hệ thống đọc học sinh đang học, mẫu còn hiệu lực, khoảng sinh hợp lệ, thứ/giờ và phí theo ngày dạy. Chỉ sinh buổi tương lai, chưa xác nhận, chưa phát sinh phải thu; không sinh bù quá khứ tự động.
- Khóa lần xuất hiện gốc ngăn tạo lại nếu đã tồn tại, chuyển, hủy hoặc nghỉ; job chạy lại chỉ bổ sung buổi hợp lệ còn thiếu. Không tạo trùng với buổi khác, kể cả học sinh khác; thiếu phí/mẫu sai hoặc xung đột phải bỏ qua và báo xử lý.
- Lưu kết quả thành công/bỏ qua/lỗi; lỗi không báo thành công giả. Khoảng tạo lịch và tần suất job chưa được thống nhất.

#### FR-SCH-004 — Thêm buổi học phát sinh [Cao]
- Chọn học sinh đang học, ngày giờ bắt đầu/kết thúc, phí mặc định theo ngày dạy hoặc mức riêng được xác nhận, ghi chú tùy chọn. Giờ và phí hợp lệ, kiểm tra xung đột.
- Mặc định tương lai và chưa xác nhận; ghi nhận quá khứ cần chính sách riêng. Buổi có ID và nguồn tạo riêng, không thay đổi mẫu. Lưu lặp không tạo trùng, không tạo phải thu trước điều kiện; cập nhật nhắc.

#### FR-SCH-005 — Cập nhật lịch dạy [Cao]
- Chọn buổi chưa xác nhận đủ điều kiện, sửa ghi chú/nội dung lịch; ID và học sinh không được đổi (cần hủy/tạo lại nếu nhầm học sinh). Đổi ngày giờ qua SCH-006; phí qua SES-005.
- Không sửa mẫu, phí, trạng thái, bản chốt ngoài luồng tương ứng. Lưu lịch sử; kiểm tra phiên bản, buổi đã xác nhận/hủy bị từ chối trong luồng thông thường.

#### FR-SCH-006 — Chuyển lịch dạy [Cao]
- Chọn buổi chưa xác nhận đúng quyền, ngày giờ mới khác cũ, kết thúc > bắt đầu, mặc định tương lai; lý do tùy chọn. Không chuyển buổi đã xác nhận, hủy hoặc thuộc kỳ đã chốt. Kiểm tra trùng, loại trừ chính buổi đang chuyển.
- Giữ nguyên ID buổi và khóa lần xuất hiện gốc; lưu cũ/mới/lịch sử chuyển; giờ cũ không còn hoạt động, không tái sinh; không đổi mẫu cố định. Buổi vẫn chưa xác nhận, không tính phí cũ, kỳ mới theo ngày dạy mới.
- Nếu phí mặc định theo ngày mới khác, hiển thị mức trước/sau để xác nhận; giữ mức riêng theo chính sách được duyệt. Hủy nhắc chưa gửi cũ và lập nhắc mới; giữ lịch sử đã gửi. Lỗi toàn bộ giữ lịch cũ, không để hai lịch hoạt động.

#### FR-SCH-007 — Hủy buổi học [Cao]
- ID buổi, xác nhận hủy bắt buộc, lý do tùy chọn; chỉ trạng thái cho phép, không hủy trực tiếp buổi đã xác nhận hoặc kỳ đã chốt. Không xác nhận thì giữ nguyên.
- Đổi trạng thái hủy, không xóa lịch sử, không tính phí mặc định, không hủy mẫu; lần xuất hiện đã hủy không tái sinh. Hủy nhắc chưa gửi; giữ nhắc cũ. Hủy lặp không phát sinh tác động thêm. Lưu thời điểm/lý do.

#### FR-SCH-008 — Kiểm tra và cảnh báo trùng lịch [Cao]
- Hai khung trùng khi `a.start < b.end && b.start < a.end`; liền kề đúng ranh giới không trùng. Cùng múi giờ, kết thúc sau bắt đầu.
- So với buổi chưa hủy thuộc giáo viên kể cả học sinh khác; lịch cũ đã chuyển không chặn; chỉ loại trừ đúng buổi sửa. Kiểm tra cả mẫu lặp có giao hiệu lực và buổi đã có trong khoảng lập lịch.
- Nêu rõ buổi/thời gian xung đột; đề xuất chặn lưu cho đến khi xử lý. Kiểm tra lại lúc lưu chống thao tác đồng thời; job tự sinh bỏ qua và ghi cảnh báo. Không thể kiểm tra do lỗi thì không giả định không trùng.

### 3.5. SES — Quản lý trạng thái buổi học (SRS 3.6)

#### FR-SES-001 — Xác nhận buổi học đã dạy [Cao]
- Giáo viên chọn buổi chưa xác nhận, xác nhận đã dạy, ghi chú tùy chọn; phí hợp lệ. Đề xuất chỉ xác nhận sau khi kết thúc buổi.
- Lưu trạng thái và thời điểm xác nhận, tính phí dự kiến đúng một lần theo FEE-001; bỏ khỏi danh sách và ngừng nhắc xác nhận. Không tự xác nhận; thiếu phí yêu cầu bổ sung; lặp không nhân phí, kỳ chốt từ chối.

#### FR-SES-002 — Xác nhận buổi học nghỉ [Cao]
- Buổi/trạng thái đúng quyền, xác nhận nghỉ, lý do tùy chọn. Nghỉ khác hủy/chuyển; lưu lịch sử, mặc định không thu phí, phí nghỉ chỉ khi có chính sách.
- Không tự sinh buổi bù; cần thì thêm phát sinh hoặc chuyển theo luồng phù hợp. Ngừng nhắc xác nhận và nhắc lịch chưa gửi; không sửa kỳ chốt, lặp không tạo phí/buổi thêm.

#### FR-SES-003 — Điều chỉnh trạng thái buổi học [Cao]
- ID, trạng thái mới (chưa xác nhận/đã dạy/nghỉ), lý do không rỗng; điều kiện đã dạy vẫn áp dụng. Không dùng để chuyển/hủy.
- Hiển thị trạng thái và phí trước/sau, giáo viên xác nhận; lưu lịch sử, lý do, thời điểm; tính lại dự kiến thay thế giá trị cũ. Trả về chưa xác nhận thì cập nhật việc cần xử lý và nhắc phù hợp.
- Chỉ kỳ chưa chốt; không sửa giao dịch thanh toán; kiểm tra cập nhật đồng thời và rollback.

#### FR-SES-004 — Quản lý ghi chú buổi học [Trung bình]
- ID buổi và ghi chú văn bản, đề xuất tối đa 2.000 ký tự; rỗng để xóa khi xác nhận. Không thực thi mã; gắn đúng buổi, không tự sao chép.
- Sửa/xóa không đổi thời gian, trạng thái, phí hoặc thanh toán. Lịch sử buổi hủy/học sinh ngừng học vẫn tra cứu; nếu ghi chú thuộc bản chốt thì snapshot giữ nguyên.

#### FR-SES-005 — Điều chỉnh học phí của buổi học [Cao]
- ID, mức phí riêng mới VND nguyên không âm, lý do bắt buộc; xem mức mặc định/hiện tại trước/sau. 0 cần chính sách miễn phí. Không chỉnh buổi hủy/nghỉ trái chính sách, không chỉnh kỳ chốt.
- Lưu mức trước/sau, lý do, thời điểm; chỉ áp dụng đúng buổi, không đổi mức mặc định. Chưa xác nhận chưa có phải thu, buổi đủ điều kiện tính lại dự kiến; mức riêng thay thế, không cộng dồn. Chuyển lịch giữ mức riêng theo chính sách được duyệt.

### 3.6. NTF — Nhắc nhở và thông báo (SRS 3.7)

#### FR-NTF-001 — Tự động nhắc nhở lịch dạy [Cao]
- Dựa trên ID buổi, học sinh, giờ hiện hành, cấu hình khoảng nhắc dương, múi giờ/kênh, lịch sử. `remindAt = startAt - leadTime`. Chỉ buổi chưa xác nhận, chưa hủy/nghỉ, còn sắp diễn ra.
- Khóa chống lặp theo buổi, loại và lần lịch hiện hành; ghi nhận gửi thành công/thất bại thật. Thông báo có học sinh, thời gian, liên kết đúng buổi. Chuyển lịch/đổi cấu hình hủy nhắc chưa gửi, lập lại; không thu hồi nhắc đã gửi.
- Nhắc muộn khi giờ nhắc đã qua nhưng buổi chưa bắt đầu chỉ gửi một lần nếu được duyệt; không gửi nhắc trước giờ cho buổi đã qua. Tắt/buổi không hiệu lực bỏ qua; thiếu cấu hình báo, lỗi kênh retry theo chính sách chống trùng.

#### FR-NTF-002 — Nhắc xác nhận trạng thái buổi học [Cao]
- Sau `endAt + khoảng chờ không âm`, nếu còn chưa xác nhận thì nhắc giáo viên đến buổi/danh sách. Tần suất lặp cần duyệt; chống lặp từng lần nhắc.
- Ngừng khi đã dạy/nghỉ/hủy hoặc chuyển sang tương lai chưa đến hạn; kiểm tra lại trước gửi. Không tự xác nhận hay tính phí; không có buổi cần xử lý thì không tạo.

#### FR-NTF-003 — Nhắc tổng kết học phí [Trung bình]
- Kỳ/thời điểm nhắc hợp lệ; theo dõi số học sinh chưa chốt và buổi chưa xác nhận riêng, thông báo mở đúng kỳ. Nhắc phần còn lại nếu chốt một phần; kỳ hoàn tất thì ngừng.
- Không tự chốt; không phát trùng một lần nhắc; tần suất lặp cần duyệt; không có việc thì bỏ qua, lỗi ghi nhận đúng.

#### FR-NTF-004 — Nhắc nhở công nợ [Trung bình]
- Dựa trên khoản phải thu đã chốt, kỳ gốc, số dư dương, ngày đến hạn, cấu hình và lịch sử; chỉ nhắc khi đạt điều kiện. Thiếu hạn báo cần xử lý.
- Người nhận là giáo viên, không tự gửi phụ huynh. Trả một phần cập nhật số dư; trả đủ ngừng nhắc mới; kiểm tra lại trước gửi. Nợ chuyển kỳ không nhắc thành hai khoản; chống trùng từng lần, tần suất cần duyệt.

#### FR-NTF-005 — Quản lý danh sách thông báo [Trung bình]
- Hiển thị nội dung, loại, thời gian, đã đọc/chưa đọc; mới nhất trước. Lọc loại/trạng thái đọc/khoảng ngày; mở đúng đối tượng hiện tại hoặc báo không còn khả dụng; giữ lịch sử nếu lịch đổi/hủy.
- Đánh dấu đọc, số chưa đọc khớp danh sách; đánh dấu lặp không giảm sai. Mở/đọc không đồng nghĩa xác nhận buổi, chốt, trả tiền. Lỗi cập nhật giữ trạng thái cũ.

### 3.7. FEE — Quản lý học phí (SRS 3.8)

#### FR-FEE-001 — Tự động tính học phí [Cao]
- Đọc ID buổi, học sinh, ngày dạy hiện hành, trạng thái, mức phí áp dụng và chính sách nghỉ. Kiểm tra tiền VND nguyên không âm, dữ liệu đúng quyền, kỳ theo ngày dạy.
- Đã dạy tính phí áp dụng; nghỉ mặc định 0, phí nghỉ khác 0 chỉ theo chính sách duyệt; hủy/chưa xác nhận không phát sinh. Phí riêng thay mức mặc định. Không hồi tố buổi đã xác nhận khi đổi giá mặc định.
- Một ID buổi tính một lần; tính lại thay giá trị dự kiến, chuyển kỳ chỉ tính kỳ mới, không sửa bản chốt. Không tự tạo thanh toán. Thiếu phí đánh dấu lỗi cần xử lý, không gán 0 giả; chạy lại không cộng trùng.

#### FR-FEE-002 — Tổng hợp học phí theo tháng [Cao]
- Chọn kỳ, một hoặc tất cả học sinh; dữ liệu buổi, phí, điều chỉnh kỳ và bản chốt; kỳ hợp lệ không chồng lấn. Tổng phí kỳ dự kiến = tổng các buổi đủ điều kiện theo ngày dạy + khoản cộng - khoản giảm. Tổng không âm theo đề xuất.
- Hiển thị riêng số buổi đã dạy/nghỉ/hủy/chưa xác nhận, số tiền và cảnh báo phí thiếu; học sinh ngừng học có phát sinh vẫn tổng hợp. Kỳ rỗng có chú thích.
- Dự kiến lấy dữ liệu hiện hành, đã chốt lấy phiên bản chốt hiện hành; không cộng cả hai. Nợ cũ và thực thu nếu hiển thị phải tách riêng, đối chiếu PAY-004, không nhân bản khoản phải thu. Lỗi tải không hiển thị 0 giả.

#### FR-FEE-003 — Xem chi tiết học phí [Cao]
- ID học sinh và kỳ, bộ lọc trạng thái tùy chọn, phiên bản nếu đã chốt; kiểm tra quyền và phiên bản đúng học sinh/kỳ.
- Hiển thị ngày dạy, trạng thái, phí áp dụng, khoản tính phí, tổng; phân biệt miễn phí hợp lệ và thiếu phí. Điều chỉnh kỳ có dòng riêng và lý do. Dự kiến đọc dữ liệu hiện hành, đã chốt đọc snapshot tương ứng.
- Tổng toàn kỳ không đổi khi lọc dòng; nếu có tổng lọc phải ghi rõ. Chỉ xem, không thay đổi trạng thái, phí, giao dịch.

#### FR-FEE-004 — Điều chỉnh học phí [Cao]
- Chọn học sinh/kỳ chưa chốt, loại cộng hoặc giảm, độ lớn VND nguyên dương, lý do bắt buộc; chọn ID khoản khi sửa/hủy. Tổng sau điều chỉnh không âm theo đề xuất.
- Điều chỉnh kỳ là dòng riêng, không đổi giá từng buổi (SES-005). Hiển thị tổng trước/sau, xác nhận; lưu lịch sử giá trị, lý do và thời điểm; hủy giữ dấu vết.
- Không coi điều chỉnh là thực thu; lặp không nhân khoản. Nếu kỳ vừa chốt hoặc dữ liệu không hợp lệ, từ chối/tải lại; lỗi giữ tổng và khoản cũ.

#### FR-FEE-005 — Xem trước bảng tổng kết học phí [Cao]
- Chọn học sinh/kỳ; dựng từ tổng hợp hiện hành và mẫu được duyệt nếu có. Hiển thị học sinh, kỳ, danh sách buổi và phí, điều chỉnh, tổng, nợ cũ nếu có tách riêng; nhãn chưa chốt rõ ràng.
- Cảnh báo buổi chưa xác nhận, thiếu phí hoặc dữ liệu sai; dẫn tới xử lý. Xem trước không chốt, không tạo phải thu/thanh toán, không gửi phụ huynh. Dữ liệu đổi sau preview phải làm mới trước chốt.

#### FR-FEE-006 — Chốt học phí [Cao]
- Giáo viên chọn học sinh/kỳ, kiểm tra preview hiện hành, xác nhận chốt. Phương án đề xuất không còn buổi chưa xác nhận hoặc thiếu phí trong phạm vi chốt. Tổng phải thu nguyên VND không âm, khớp các dòng/điều chỉnh.
- Lưu snapshot chi tiết buổi, phí, điều chỉnh, tổng và thời điểm chốt; dữ liệu nguồn đổi về sau không tự sửa snapshot. Một bản chốt gốc và một căn cứ phải thu duy nhất cho mỗi học sinh/kỳ; nợ cũ không tạo lại.
- Kiểm tra dữ liệu khớp bản vừa xem ngay khi chốt; preview lỗi thời → từ chối và yêu cầu xem lại. Đã chốt/lặp/đồng thời → không sinh bản chốt hoặc phải thu trùng. Không tự chốt khi hết tháng, không suy diễn đã thanh toán.
- Chốt và tạo căn cứ công nợ phải nhất quán, rollback nếu thất bại. Sau chốt chỉ điều chỉnh qua FEE-007 nếu được duyệt; nếu chưa duyệt thì khóa thay đổi tài chính trực tiếp.

#### FR-FEE-007 — Điều chỉnh học phí đã chốt [Trung bình — đề xuất, chưa duyệt mặc định]
- Chọn bản chốt và phiên bản hiện hành, nội dung sai, giá trị mới/chênh lệch VND, lý do bắt buộc; xem số đã trả, số dư và ảnh hưởng trước/sau. Tổng mới không âm.
- Không ghi đè/xóa bản gốc. Tạo phiên bản hoặc bản điều chỉnh liên kết, lưu giá trị trước/sau, lý do, thời điểm; giá trị hiện hành lấy bản mới đã xác nhận. Không tạo khoản phải thu thứ hai cho kỳ, không nhân bản nợ cũ.
- Không tự sửa/xóa giao dịch; đối chiếu phân bổ và dư nợ. Nếu tổng mới nhỏ hơn đã trả, chặn khi chưa có chính sách dư tiền, không nợ âm. Kiểm tra phiên bản; cập nhật khoản phải thu và công nợ nguyên tử, lỗi giữ nguyên. Chưa duyệt tính năng thì từ chối.

#### FR-FEE-008 — Tra cứu lịch sử học phí [Cao]
- Lọc theo học sinh/từ khóa, kỳ/khoảng kỳ, trạng thái chốt; mở bảng/phiên bản đúng quyền. Hiển thị học sinh, kỳ, tổng phải thu, thời điểm chốt, phiên bản hiện hành.
- Xem bản gốc/phiên bản điều chỉnh nếu có, phân biệt lịch sử và hiện hành; không tính lại snapshot bằng phí mặc định mới hay trạng thái buổi hiện tại. Nếu hiện số nợ/thanh toán hiện tại thì ghi rõ; học sinh ngừng học vẫn xem được. Không sửa dữ liệu khi tra cứu.

#### FR-FEE-009 — Xuất bảng tổng kết học phí [Thấp — mở rộng, cần duyệt]
- Chọn học sinh/kỳ, phiên bản hoặc dự kiến, định dạng đã hỗ trợ (PDF/ảnh là đề xuất), mẫu được duyệt. Tệp phải có học sinh, kỳ, chi tiết buổi/phí, điều chỉnh, tổng; nợ cũ tách riêng, nhãn dự kiến/đã chốt và phiên bản.
- Chỉ xuất dữ liệu cần thiết, đúng quyền và đúng bản nguồn; không tính lại lịch sử. Không tự chốt, phát sinh phải thu, thanh toán hoặc gửi phụ huynh. Nếu thiếu dữ liệu/preview đổi, yêu cầu làm mới; lỗi tạo tệp không cung cấp tệp sai. Chưa duyệt không bật.

### 3.8. PAY — Quản lý thanh toán và công nợ (SRS 3.9)

#### FR-PAY-001 — Ghi nhận thanh toán [Cao]
- Chọn học sinh và khoản phải thu đã chốt/kỳ, nhập số tiền thực nhận VND nguyên > 0, ngày thực nhận không sau hiện tại. Phương thức tiền mặt/chuyển khoản/khác theo danh mục, ghi chú, mã tham chiếu tùy chọn.
- Cho trả một phần hoặc đủ. Tổng phân bổ bằng tiền ghi nhận; mỗi khoản phân bổ không vượt số dư hiện hành; các khoản cùng học sinh/giáo viên. Đa kỳ chỉ khi duyệt và xác nhận từng phân bổ; trả trước/nhận dư cần chính sách riêng.
- Giáo viên xác nhận thực nhận; không giao dịch ngân hàng/tự đối soát. Lưu ID duy nhất, tiền, ngày nhận, phân bổ, thời điểm ghi và lịch sử; mã tham chiếu không được dùng để nhân bản.
- Tính lại dư nợ/trạng thái/thực thu nhất quán; không sửa tổng học phí chốt. Trả đủ ngừng nhắc nợ mới. Kiểm tra số dư ngay khi lưu, chống lặp/cạnh tranh; nếu khoản chưa chốt, vượt nợ, phân bổ sai hoặc dữ liệu mới thay đổi thì từ chối/yêu cầu tải lại; lỗi rollback.

#### FR-PAY-002 — Cập nhật thông tin thanh toán [Cao]
- ID giao dịch, phiên bản hiện hành, trường sửa, lý do bắt buộc. Có thể sửa số tiền, ngày nhận, phương thức, ghi chú hoặc phân bổ theo phạm vi; không đổi ID/học sinh. DR theo PAY-001; kiểm tra dư nợ loại trừ tác động phân bổ cũ của chính giao dịch.
- Lưu trước/sau, lý do, thời điểm; thay tác động cũ bằng tác động mới, không ghi như thanh toán mới. Tổng phân bổ mới bằng tiền mới và không vượt dư nợ khả dụng sau loại trừ cũ.
- Hủy ghi nhận nhầm chỉ khi được duyệt: đánh dấu không hiệu lực, đảo tác động một lần, giữ lịch sử, không phải hoàn tiền ngân hàng. Ngày nhận đổi thì thực thu kỳ cũ/mới đổi tương ứng. Tính lại trạng thái/nợ/nhắc các khoản liên quan; không sửa tổng phí chốt. Chống ghi đè và rollback.

#### FR-PAY-003 — Quản lý trạng thái thanh toán [Cao]
- Trạng thái suy ra từ phải thu hiện hành, tổng phân bổ hợp lệ, hạn và ngày hiện tại. Không cho toggle đã trả bằng tay; không có công nợ chính thức cho bảng chưa chốt.
- Phải thu = 0: không phải thu; phải thu > 0 và chưa trả: chưa thanh toán; 0 < đã trả < phải thu: một phần; phải thu > 0 và dư nợ 0: đủ. Quá hạn là cờ riêng khi dư nợ dương và đã qua hạn.
- Tính lại khi chốt, điều chỉnh hợp lệ hoặc ghi/sửa thanh toán. Tiền không âm, đã trả không vượt phải thu khi chưa hỗ trợ dư tiền; dữ liệu mâu thuẫn cảnh báo, không hiển thị trạng thái giả.

#### FR-PAY-004 — Theo dõi công nợ học phí [Cao]
- Lọc học sinh/kỳ gốc/quá hạn; mặc định các khoản còn nợ dương, có thể xem tất toán qua lịch sử. Hiển thị học sinh, kỳ gốc, phải thu, đã trả, còn nợ, hạn và quá hạn.
- Tổng nợ = tổng số dư các khoản duy nhất theo phạm vi lọc, chỉ khoản đã chốt, khớp PAY-003. Tạm nghỉ/ngừng học vẫn theo dõi. Không cộng trùng nợ chuyển kỳ, không tự xóa nợ quá hạn hay gửi phụ huynh. Không có nợ thì 0 thật; nguồn mâu thuẫn phải cảnh báo.

#### FR-PAY-005 — Quản lý công nợ qua các tháng [Cao]
- Chọn học sinh, kỳ gốc và kỳ đang xem; nợ cũ là dư nợ khoản kỳ trước, giữ nguyên ID/kỳ gốc. Tổng còn trả = dư nợ kỳ cũ + dư nợ kỳ đang xem; không tạo khoản mới vì sang tháng.
- Thanh toán nợ cũ giảm khoản kỳ gốc; thực thu tính ngày nhận. Nếu đa kỳ được duyệt, giáo viên chọn/xác nhận từng phân bổ; FIFO kỳ cũ nhất chỉ là đề xuất. Không tự áp dụng nếu chưa duyệt.
- Điều chỉnh đã chốt (nếu duyệt) cập nhật khoản gốc. Khoản tất toán bỏ khỏi danh sách nợ cũ hiện hành, giữ lịch sử. Phân bổ sai/vượt nợ từ chối, không sinh khoản chuyển kỳ/giao dịch trùng.

#### FR-PAY-006 — Tra cứu lịch sử thanh toán [Cao]
- Lọc học sinh, khoảng ngày thực nhận, kỳ gốc, phương thức, trạng thái giao dịch; ngày nhận và kỳ gốc là hai tiêu chí riêng. Mở chi tiết ID đúng quyền.
- Hiển thị ngày nhận, tiền, học sinh, phương thức, khoản/kỳ phân bổ, hiệu lực; lịch sử sửa/hủy có trước/sau, lý do. Không cộng phiên bản cũ hoặc giao dịch hủy vào thực thu hiện hành; đa kỳ chỉ đếm một giao dịch một lần khi tính thực thu.
- Học sinh ngừng học vẫn xem; chỉ tra cứu không sửa/hủy/tạo giao dịch, lỗi tải không hiển thị tổng giả.

### 3.9. RPT — Báo cáo và thống kê (SRS 3.10)

#### FR-RPT-001 — Thống kê hoạt động giảng dạy [Trung bình]
- Khoảng ngày/tháng mặc định kỳ hiện tại, lọc học sinh/trạng thái, nhóm ngày/tuần/tháng. Theo ngày dạy hiện hành, đếm từng trạng thái riêng; không dùng ngày tạo/xác nhận, không đếm lịch cũ hoặc suy diễn đã dạy.
- Học sinh ngừng học có buổi lịch sử vẫn tính. Tổng khớp chi tiết. Nếu có số giờ dạy thì tính thời lượng lịch của buổi đã dạy, ghi rõ là thời lượng theo lịch, không suy diễn giờ thực tế. Không thay đổi nguồn; dữ liệu thiếu/mâu thuẫn cảnh báo.

#### FR-RPT-002 — Thống kê học phí phát sinh [Trung bình]
- Lọc kỳ/khoảng kỳ, học sinh; nhóm kỳ không chồng lấn. Dự kiến lấy FEE-001/002, phí chốt lấy bản hiện hành; phân biệt rõ dự kiến và phải thu chính thức.
- Không cộng bản gốc và điều chỉnh hoặc dự kiến và chốt cùng học sinh/kỳ. Không cộng nợ cũ vào phí phát sinh mới; thanh toán không làm giảm phí phát sinh. Khoản cộng/giảm đúng dấu, cảnh báo phí thiếu; tổng khớp FEE-002.

#### FR-RPT-003 — Thống kê thu nhập thực tế [Trung bình]
- Lọc khoảng ngày nhận/tháng, học sinh, phương thức. Tổng thực thu = tổng giao dịch hợp lệ phiên bản hiện hành theo ngày thực nhận, kể cả trả nợ kỳ trước.
- Giao dịch đa kỳ chỉ đếm một lần khi thống kê thực thu; nếu nhóm theo kỳ phí thì dùng số phân bổ, ghi rõ. Sửa số tiền/ngày nhận cập nhật báo cáo, giao dịch hủy không tính; không cộng phiên bản cũ. Phí đã chốt chưa nhận tiền không là thực thu.
- Tổng khớp PAY-006 cùng bộ lọc; là tiền học phí thực thu, không phải lợi nhuận sau chi phí. Không giả thực thu khi lỗi.

#### FR-RPT-004 — Thống kê công nợ [Trung bình]
- Lọc học sinh/kỳ gốc/quá hạn; tính tổng dư nợ dương từ khoản đã chốt theo PAY-004, chia chưa đến hạn và quá hạn không chồng lấn. Mỗi khoản theo ID và kỳ gốc, không nhân nợ chuyển tháng.
- Học sinh ngừng học còn nợ vẫn tính, đã tất toán loại khỏi tổng hiện hành. Sau thanh toán/điều chỉnh hợp lệ cập nhật số dư; tổng nhóm khớp chi tiết. Mặc định số dư tại thời điểm xem; lịch sử số dư tại ngày tùy chọn là mở rộng cần duyệt. Cảnh báo mâu thuẫn/dư tiền, không suy diễn nợ âm.

### 3.10. CFG — Quản lý cài đặt hệ thống (SRS 3.11)

#### FR-CFG-001 — Cài đặt thời gian nhắc nhở [Cao]
- Bật/tắt nhắc lịch và khoảng nhắc trước (phút nguyên dương khi bật); khoảng chờ sau buổi không âm; kênh, thời điểm/tần suất nhắc xác nhận/tổng kết/nợ, múi giờ theo phạm vi duyệt. Giới hạn thời gian/kênh cụ thể chưa thống nhất; mặc định Việt Nam là đề xuất.
- Hiển thị phạm vi tương lai ảnh hưởng trước lưu. Tắt hủy nhắc chưa gửi tương ứng, không xóa lịch sử. Đổi thời gian tính lại nhắc tương lai chưa gửi, không phát trùng/hồi tố; chỉ nhắc muộn nếu duyệt, không nhắc trước cho buổi đã qua.
- Kênh ngoài website chỉ bật khi duyệt và cấu hình thành công. Không đổi giờ dạy/trạng thái/tiền/nợ; lỗi không áp dụng một phần, cấu hình chỉ hiệu lực sau lưu thành công.

#### FR-CFG-002 — Cài đặt kỳ tổng kết học phí [Cao]
- Kỳ tháng lịch theo múi giờ, mỗi ngày thuộc đúng một kỳ; ngày đầu đến trước đầu tháng kế tiếp. Ngày/giờ nhắc và bật/tắt tùy chọn. Tháng ngắn nếu ngày nhắc không tồn tại cần chính sách, đề xuất ngày cuối tháng; kiểm tra năm nhuận.
- Kỳ không chồng lấn/bỏ trống; không đổi ranh giới lịch sử chốt. Ngày hiệu lực hợp lệ; chế độ kỳ khác tháng lịch là mở rộng cần duyệt, chỉ áp dụng tương lai với phương án chuyển tiếp.
- Đổi ngày nhắc không tự chốt, không đổi tổng hoặc snapshot, chỉ cập nhật nhắc phù hợp chưa gửi. Lưu lịch sử cấu hình hiệu lực; lỗi giữ cấu hình cũ.

#### FR-CFG-003 — Cài đặt thời hạn thanh toán [Trung bình]
- Quy tắc số ngày sau chốt hoặc ngày cố định theo kỳ (cần thống nhất), giá trị và ngày hiệu lực bắt buộc theo lựa chọn; ngày/số ngày hợp lệ (số nguyên không âm), mặc định hạn không trước thời điểm xác nhận phải thu. Tháng ngắn xử lý theo chính sách đã duyệt (đề xuất ngày cuối tháng).
- Hiển thị hạn minh họa trước lưu. Lưu hạn cụ thể tại lúc tạo khoản phải thu; thay đổi mặc định chỉ áp dụng khoản chốt mới từ hiệu lực, không sửa hạn cũ trừ quy trình riêng được duyệt. Quá hạn dựa trên dư nợ và ngày đã lưu, không đổi trạng thái thanh toán vì quá hạn.
- Nhắc theo NTF-004; trả đủ ngừng nhắc mới. Đổi hạn không đổi giá trị, giao dịch/kỳ gốc; lưu lịch sử hiệu lực, lỗi giữ thiết lập cũ.

#### FR-CFG-004 — Cài đặt mẫu bảng học phí [Thấp — đề xuất, cần duyệt]
- Tên hiển thị giáo viên, tiêu đề, lời nhắn/hướng dẫn thanh toán, trường tùy chọn, mẫu mặc định; nội dung văn bản an toàn, giới hạn độ dài cần duyệt. Không ẩn học sinh, kỳ, căn cứ phí, tổng, nhãn dự kiến/chốt; nợ cũ tách riêng nếu hiện.
- Chỉ ảnh hưởng trình bày, không đổi công thức/tiền/nợ. Xem thử dữ liệu minh họa ghi rõ dữ liệu mẫu, không tạo chốt; lưu mẫu áp dụng preview sau đó, bản chốt giữ dữ liệu/nội dung lịch sử hoặc ghi rõ phiên bản nguồn khi trình bày lại.
- Tệp xuất nếu được duyệt theo FEE-009 tuân mẫu và đủ trường bắt buộc; khôi phục mặc định là đề xuất, không xóa bản cũ. Chưa duyệt chỉ dùng mặc định; lỗi lưu/kết xuất giữ mẫu hiện hành.

## 4. Gợi ý tổ chức code và dữ liệu (không phải schema bắt buộc của SRS)

SRS không quy định stack, API, mô hình database cụ thể. Bảng này chỉ định hướng để AI mapping nghiệp vụ vào repo hiện có. Có thể đổi tên bảng/field, không được bỏ ràng buộc nghiệp vụ.

| Thực thể logic | Dữ liệu chính / ràng buộc |
|---|---|
| TeacherAccount / Session / PasswordRecovery | ID, định danh đăng nhập, password hash, trạng thái, phiên/expiry/revocation, thông tin xác minh một lần; không lưu mật khẩu rõ. |
| TeacherProfile | teacherId, họ tên, email liên hệ, điện thoại, avatar; độc lập định danh đăng nhập. |
| Student | ID, teacherId, tên, thông tin liên hệ học sinh/phụ huynh, ghi chú, lớp, môn, ngày bắt đầu, trạng thái, phiên bản; lịch sử trạng thái/hiệu lực riêng. |
| StudentRate | studentId, giá VND, khoảng hiệu lực, lý do, lịch sử; không có hiệu lực giao nhau mâu thuẫn. |
| RecurringSchedule / ScheduleSlot | studentId, thứ, giờ bắt đầu/kết thúc, khoảng hiệu lực, ghi chú, lịch sử mẫu; nhiều slot/học sinh. |
| LessonOccurrence | ID, teacherId, studentId, nguồn (mẫu/phát sinh), khóa lần xuất hiện gốc nếu có, startAt/endAt hiện hành, status, phí áp dụng, phí riêng nếu có, ghi chú, confirmedAt, version. |
| LessonHistory | lessonId, loại thay đổi (chuyển/hủy/trạng thái/phí/ghi chú), trước/sau, lý do nếu yêu cầu, thời điểm; không tính như buổi mới. |
| Notification / ReminderJob | teacherId, loại, đối tượng, phiên lịch/lần nhắc, thời điểm dự kiến, tình trạng gửi, thời điểm gửi, trạng thái đọc, lịch sử lỗi; khóa chống gửi lặp. |
| FeePeriod / FeeAdjustment | kỳ và ranh giới, studentId, loại cộng/giảm, số tiền, lý do, hiệu lực/lịch sử; chỉ kỳ mở. |
| FeeStatement / StatementVersion / StatementLine | học sinh+kỳ, snapshot buổi/điều chỉnh/tổng, thời điểm chốt, phiên bản, chỉ một bản chốt gốc; nếu chưa duyệt điều chỉnh thì bản chốt bất biến. |
| Receivable | teacherId, studentId, kỳ gốc, liên kết bảng chốt, phải thu hiện hành, hạn cụ thể; ID duy nhất không nhân bản theo tháng. Dư nợ/trạng thái tính từ phân bổ. |
| Payment / PaymentAllocation / PaymentRevision | ID giao dịch, số tiền, ngày thực nhận, ghi nhận lúc nào, phương thức, tham chiếu, hiệu lực, phiên bản; phân bổ theo receivableId, tổng phân bổ khớp tiền; lịch sử trước/sau. |
| TeacherSettings / SettingsHistory | múi giờ, khoảng nhắc/kênh/loại, kỳ, thời điểm nhắc, quy tắc hạn, mẫu bảng (nếu duyệt), lịch sử hiệu lực. |

### 4.1. Các bất biến cần cưỡng chế tại nơi lưu dữ liệu

- Scope `teacherId` lấy từ phiên đã xác thực, không tin owner ID do client truyền. Các quan hệ giữa học sinh, buổi, bảng chốt và thanh toán phải cùng phạm vi.
- Unique khóa lần xuất hiện gốc của lịch mẫu; unique `(teacherId, studentId, period)` cho bản chốt gốc/khoản phải thu. ID giao dịch và idempotency key phù hợp; không dùng tên học sinh làm unique.
- Kiểm tra overlap trên dữ liệu lịch mới nhất và đồng bộ thao tác cạnh tranh (transaction/locking hoặc constraint tương đương); chỉ ràng buộc unique giờ bắt đầu là không đủ để ngăn overlap.
- Snapshot lịch sử phải chứa dữ liệu cần truy vết, không join sang phí hiện tại để tính lại bản chốt; version khi sửa để phát hiện stale update/preview.
- Khi ghi payment hoặc sửa payment, kiểm tra tổng phân bổ và dư nợ trong cùng transaction; cập nhật tất cả khoản bị ảnh hưởng cùng lúc. Tránh lưu trạng thái công nợ độc lập có thể bị lệch; nếu cache, phải đồng bộ với nguồn.
- Tính lịch và tiền dùng các hàm domain chung. Dashboard/report không viết công thức riêng dễ lệch. Phân biệt lỗi tải với kết quả rỗng.
- Tác vụ nền kiểm tra điều kiện lại tại thời điểm thực hiện; dùng khóa idempotency, lưu lần thực thi/lỗi. Nếu kênh ngoài hệ thống được duyệt, cần cơ chế chống gửi trùng khi retry; không tuyên bố đã gửi khi chưa có kết quả.

### 4.2. Gợi ý màn hình/nhóm endpoint

| Màn hình / nhóm xử lý | FR liên quan |
|---|---|
| Đăng nhập, đổi/quên mật khẩu, hồ sơ | ACC-001..003 |
| Dashboard, lịch sắp tới, việc cần xử lý | DSH-001..003 |
| Danh sách/thêm/sửa/chi tiết học sinh, lịch sử và mức phí | STU-001..006 |
| Lịch ngày/tuần/tháng, lịch lặp, thêm/sửa/chuyển/hủy buổi | SCH-001..008 |
| Chi tiết buổi, xác nhận/điều chỉnh, ghi chú và giá riêng | SES-001..005 |
| Danh sách thông báo, tác vụ nhắc | NTF-001..005 |
| Học phí tháng, chi tiết/điều chỉnh/preview/chốt/lịch sử | FEE-001..009 (007/009 tùy duyệt) |
| Thanh toán, sửa, nợ, lịch sử và phân bổ | PAY-001..006 |
| Thống kê dạy, phí, thực thu, nợ | RPT-001..004 |
| Cài đặt nhắc, kỳ, hạn, mẫu | CFG-001..004 (004 tùy duyệt) |

Không mặc định các URL/API, tên component, role enum, DB engine hoặc scheduler cụ thể. Nếu thiết kế API, nên có lệnh riêng cho nghiệp vụ chuyển lịch, hủy, xác nhận, preview/chốt, ghi/sửa thanh toán; không dùng một API CRUD chung cho phép sửa mọi field và vượt qua quy tắc.

## 5. Tiêu chí nghiệm thu và bộ tình huống kiểm thử trọng yếu

Danh sách dưới đây là bộ kiểm thử tích hợp tóm tắt theo FR, không thay thế toàn bộ AC/ST nguyên văn trong từng bảng SRS. Mỗi FR phải có test riêng cho dữ liệu bắt buộc/sai, quyền, điều kiện trạng thái và lỗi lưu/tải thích hợp. Dữ liệu dưới đây là ví dụ minh họa tự tạo để kiểm chứng công thức, không phải chính sách học phí thực tế.

| ID đề xuất | Tình huống / kết quả kỳ vọng | FR |
|---|---|---|
| INT-01 | Đăng nhập đúng → dashboard, sai → thông báo chung; logout/expiry → phiên cũ không truy cập được. Không log mật khẩu. | ACC-001 |
| INT-02 | Đổi mật khẩu sai mật khẩu cũ/confirm sai → không đổi; token khôi phục hết hạn/đã dùng → từ chối; thành công → mật khẩu cũ không dùng được. | ACC-002 |
| INT-03 | Hai học sinh cùng tên được tạo sau cảnh báo xác nhận; lưu lặp một thao tác chỉ có một hồ sơ; truy cập ID ngoài quyền bị từ chối. | STU-001..003 |
| INT-04 | Học sinh tạm nghỉ/ngừng học → dừng sinh mới từ hiệu lực, không mất lịch sử/nợ; tái học không tự sinh quá khứ. | STU-004, SCH-003 |
| INT-05 | Giá 150.000 trước 1/2, 200.000 từ 1/2: buổi đã xác nhận trước đó giữ nguyên; buổi mới đúng giá ngày dạy; buổi tương lai đã sinh chỉ đổi theo xác nhận. | STU-006, SES-005 |
| INT-06 | Sinh cùng mẫu/khoảng 2 lần, cả khi buổi gốc đã chuyển/hủy/nghỉ → không nhân bản. Thiếu phí hoặc xung đột bỏ qua và cảnh báo. | SCH-003 |
| INT-07 | A 18:00–19:00, B 18:30–19:30 → trùng; B 19:00–20:00 → không trùng. Trùng học sinh khác cũng kiểm tra, khi sửa bỏ qua chính buổi; chạy đồng thời không lưu cả hai buổi trùng. | SCH-002/004/006/008 |
| INT-08 | Chuyển 31/1 sang 2/2 → cùng ID, tháng 1 không tính buổi, tháng 2 chỉ tính sau xác nhận; giờ cũ không chặn lịch, mẫu không đổi, nhắc cũ hủy và nhắc mới lập. | SCH-006, FEE-001, NTF-001 |
| INT-09 | Buổi hủy không bị sinh lại, không tính phí, ngừng nhắc, lưu lịch sử; hủy lặp không có tác động thêm. | SCH-007, SCH-003 |
| INT-10 | Buổi quá giờ chưa xác nhận vẫn chưa tính phí; giáo viên xác nhận đã dạy → phí đúng một lần và ngừng nhắc. Xác nhận sớm bị chặn theo chính sách đề xuất. | DSH-002, SES-001, NTF-002 |
| INT-11 | Nghỉ mặc định 0, không sinh bù; chuyển đã dạy → nghỉ trước chốt với lý do, phí dự kiến giảm thay vì cộng dồn; thiếu lý do từ chối. | SES-002/003, FEE-001 |
| INT-12 | Giá riêng 180.000 thay giá mặc định 150.000 → buổi đã dạy tính 180.000, không 330.000; không đổi giá học sinh. | SES-005 |
| INT-13 | Đổi lead time, chuyển buổi, tắt nhắc, retry tác vụ → không gửi nhắc cũ chưa gửi/nhắc trùng; lỗi kênh không ghi thành công; đã đọc không tự xác nhận buổi. | CFG-001, NTF-001/005 |
| INT-14 | 3 buổi đã dạy × 150.000, 1 nghỉ 0, 1 hủy, cộng 50.000, giảm 20.000 → dự kiến 480.000. Nợ cũ 100.000 hiển thị riêng, không biến phí tháng thành 580.000. | FEE-001..005 |
| INT-15 | Có buổi chưa xác nhận/thiếu phí → cảnh báo và chặn chốt theo đề xuất; thiếu phí không được gán 0 miễn phí. | FEE-002/005/006 |
| INT-16 | Preview 480.000, nguồn đổi trước chốt → từ chối bản cũ, yêu cầu preview lại. Chốt thành công hai request cùng kỳ → một bản gốc và một khoản phải thu; lỗi giữa các bước → rollback. | FEE-006 |
| INT-17 | Chốt 480.000, sau đó đổi mức phí mặc định → snapshot vẫn 480.000; chỉnh buổi thuộc kỳ chốt bị từ chối. | STU-006, FEE-006/008 |
| INT-18 | Nếu FEE-007 được duyệt: chốt 480.000, đã trả 200.000, điều chỉnh thành 450.000 → bản gốc còn, nợ 250.000, giao dịch cũ nguyên. Giảm xuống 150.000 → chặn khi chưa có chính sách tiền dư. | FEE-007 |
| INT-19 | Chưa chốt không được ghi payment theo luồng này; khoản chốt 480.000, trả 200.000 → còn 280.000, một phần; trả tiếp 280.000 → đủ, nợ 0, ngừng nhắc; trả vượt/0/âm/ngày tương lai → từ chối. | PAY-001/003, NTF-004 |
| INT-20 | Hai request trả 280.000 cùng lúc khi dư nợ 280.000 → không thu trùng/vượt nợ. Lỗi lưu phân bổ không tạo payment dở dang. | PAY-001 |
| INT-21 | Sửa payment 200.000 thành 150.000 trên khoản 480.000 → dư 330.000; thực thu giảm 50.000, không cộng 350.000. Đổi ngày nhận sang tháng khác → thực thu chuyển kỳ. | PAY-002/006, RPT-003 |
| INT-22 | Tháng 1 nợ 280.000, tháng 2 chốt 300.000 → tổng nợ 580.000, phí phát sinh tháng 2 chỉ 300.000; tháng 2 trả 100.000 vào tháng 1 → nợ tháng 1 còn 180.000, tổng 480.000, thực thu tháng 2 tăng 100.000. | PAY-004/005, RPT-002/003/004 |
| INT-23 | Nếu đa kỳ được duyệt: giao dịch 300.000 phân bổ 100.000 kỳ cũ + 200.000 kỳ hiện tại → thực thu đúng 300.000; sai tổng phân bổ hoặc khác học sinh → từ chối. | PAY-001/005/006 |
| INT-24 | Phải thu 0 → không phải thu, không hiển thị đã nhận tiền; nợ dương sau ngày đến hạn → cờ quá hạn, không sửa trạng thái trả một phần. | PAY-003, CFG-003 |
| INT-25 | Đổi hạn mặc định → khoản cũ giữ ngày đến hạn; đổi mẫu preview/nhắc tổng kết không sửa số tiền hoặc tự chốt. | CFG-002/003/004 |
| INT-26 | Kỳ 2 năm nhuận có 29 ngày, ngày đầu tháng sau thuộc kỳ mới; ngày nhắc không tồn tại xử lý theo chính sách đã duyệt. | CFG-002 |
| INT-27 | Dashboard/báo cáo/chi tiết với cùng bộ lọc → số buổi, phí, thực thu, nợ khớp; truy xuất lỗi báo lỗi thay vì 0; báo cáo chỉ đọc. | DSH, RPT, FEE-002, PAY-004/006 |
| INT-28 | Nếu xuất được duyệt: xuất đúng bản dự kiến hoặc bản chốt lịch sử, có nhãn/phiên bản, tổng khớp; không tạo phải thu, không gửi phụ huynh. | FEE-009, CFG-004 |

## 6. Các chính sách cần xác nhận trước khi chốt thiết kế

Không tự coi các giá trị trong bảng là chính sách đã được duyệt. Đây là các điểm chưa thống nhất hoặc phương án dự kiến xuất hiện trong SRS, gom lại để AI Coding tránh suy diễn.

| Chủ đề | Nội dung cần quyết định | FR |
|---|---|---|
| Xác thực | Email hay username; cơ chế cấp tài khoản; chính sách mật khẩu, thử sai, timeout phiên, token recovery, kênh khôi phục và xử lý phiên cũ. | ACC-001/002 |
| Hồ sơ | Giới hạn tên/email/ảnh và định dạng liên hệ; avatar mặc định; email liên hệ có độc lập định danh không. | ACC-003, STU-002/003 |
| Học sinh | Tập trạng thái, ngày hiệu lực/lý do; trường lớp/môn/ngày bắt đầu có bắt buộc không; cách xử lý từng buổi tương lai khi tạm nghỉ/ngừng học; tìm kiếm không phân biệt hoa thường. | STU-001..005 |
| Mức phí | Có cho 0 miễn phí; cách áp dụng mức mới lên buổi tương lai đã sinh; giữ giá riêng khi chuyển lịch; mức phí nghỉ đột xuất, phí hủy (nếu có phải đặc tả riêng). | STU-006, SCH-004/006/007, SES-002/005 |
| Lịch | Cho khung qua ngày hay không (ban đầu không); độ dài khoảng sinh/tần suất; nhập buổi quá khứ; chặn trùng chưa xử lý (đề xuất); quy trình cập nhật buổi đã sinh khi đổi mẫu. | SCH-002..008 |
| Xác nhận | Chỉ xác nhận đã dạy sau khi kết thúc (đề xuất); độ dài ghi chú; quy tắc điều chỉnh trạng thái và dữ liệu khi kỳ chốt. | SES-001/003/004 |
| Nhắc nhở | Kênh website/ngoài website, thời gian/giới hạn lead time, khoảng chờ, gửi muộn, tần suất lặp, retry, loại nhắc được duyệt; múi giờ mặc định Việt Nam. | NTF, CFG-001 |
| Kỳ & chốt | Tháng lịch; ngày nhắc tháng ngắn (đề xuất ngày cuối tháng); có chặn chốt khi còn buổi chưa xác nhận/thiếu phí; tổng không âm; có hỗ trợ kỳ khác tháng hay không. | FEE-002/006, CFG-002 |
| Sau chốt | FR-FEE-007 có triển khai không, quy trình phiên bản, điều chỉnh giảm dưới số đã thanh toán; không tự áp dụng quy trình dư tiền. | FEE-007 |
| Thanh toán | Nhận dư, trả trước, phân bổ đa kỳ, FIFO, hủy ghi nhận nhầm; danh mục phương thức. Chưa duyệt thì chỉ ghi nhận vào khoản đã chốt và không vượt dư nợ. | PAY-001/002/005 |
| Thời hạn | Số ngày sau chốt hay ngày cố định theo kỳ; giới hạn, tháng ngắn, ngày hiệu lực, sửa hạn cũ; điều kiện nhắc nợ. | CFG-003, NTF-004 |
| Trình bày | Xuất PDF/ảnh, định dạng, tùy chỉnh mẫu, giới hạn độ dài, khôi phục mẫu mặc định; chỉ dùng dữ liệu được phép. | FEE-009, CFG-004 |
| Báo cáo | Có thống kê giờ dạy theo lịch; số dư tại ngày quá khứ là mở rộng. | RPT-001/004 |
| NFR | Chương 4 chưa có nội dung chi tiết; cần định lượng hiệu năng, bảo mật, độ tin cậy/phục hồi, lưu trữ, UX, tương thích, bảo trì/mở rộng. | Chương 4 |

## 7. Yêu cầu phi chức năng — nguồn chưa đặc tả chi tiết

SRS tab được đọc có các tiêu đề 4.1 Hiệu năng; 4.2 Bảo mật; 4.3 Tính ổn định và khả năng phục hồi; 4.4 Tính toàn vẹn và lưu trữ dữ liệu; 4.5 Khả năng sử dụng; 4.6 Tính tương thích; 4.7 Khả năng bảo trì và mở rộng. Chưa có ngưỡng/SLA/NFR ID cụ thể. Không được tự bịa tiêu chí đã được khách hàng xác nhận.

Gợi ý kỹ thuật cần xem xét (không phải NFR chính thức): password hashing an toàn, HTTPS, xác thực/phân quyền server, chống brute force và XSS/SQL injection, kiểm tra upload; DB transaction và unique constraint; sao lưu/kiểm thử khôi phục; logging không chứa mật khẩu hoặc dữ liệu cá nhân không cần thiết; responsive desktop/mobile; kiểm thử domain và tích hợp; quản lý migration/cấu hình bí mật; job retry và giám sát lỗi. Các con số cụ thể về latency, dung lượng, RPO/RTO, retention, số người dùng và giới hạn phiên phải được duyệt trước khi đưa vào nghiệm thu.

## 8. Trình tự triển khai đề xuất

1. Kiểm tra repo hiện tại, xác nhận phạm vi và các policy chặn; định nghĩa invariant, sơ đồ quan hệ dữ liệu, transaction boundary, quyền truy cập.
2. ACC và STU: tài khoản/hồ sơ, danh sách/hồ sơ học sinh, lịch sử trạng thái và phí hiệu lực.
3. SCH và SES: lịch mẫu, phát sinh, chống trùng, chuyển/hủy, xác nhận trạng thái/giá riêng; kiểm thử idempotency và lịch sử.
4. CFG cơ bản + NTF: kỳ/múi giờ, cấu hình nhắc, job tạo lịch/nhắc và danh sách thông báo.
5. FEE cốt lõi: tính phí, tổng hợp, chi tiết, điều chỉnh, preview, chốt và snapshot; kiểm thử stale preview và rollback.
6. PAY: khoản phải thu, ghi/sửa thanh toán, phân bổ, trạng thái suy ra, công nợ nhiều tháng, lịch sử, hạn.
7. DSH/RPT: tổng quan và báo cáo dùng cùng nguồn domain; đối chiếu số liệu; hoàn thiện UI responsive.
8. Kiểm thử liên module, review policy và các chức năng tùy chọn (FEE-007, FEE-009, CFG-004 và các luồng đề xuất khác) chỉ khi đã được duyệt.

### 8.1. Definition of Done cho mỗi module (đề xuất)

- Đủ FR thuộc phạm vi đã chọn, liên kết mã FR trong task/test/PR; không bỏ BR/DR khi chuyển thành code.
- Backend validation và authorization, UI có loading/empty/error/success rõ ràng, không dùng số liệu giả cho dữ liệu thực.
- Kiểm thử đơn vị cho công thức và chuyển trạng thái; tích hợp database cho race condition, idempotency, rollback; kiểm thử luồng người dùng end-to-end khi phù hợp.
- Migration và dữ liệu mẫu không làm mất dữ liệu lịch sử; không đưa thông tin cá nhân thật vào seed/test.
- Đối chiếu các case ở mục 5 và AC/ST gốc; liệt kê chính sách chưa duyệt, chức năng chưa làm, hạn chế và cách kiểm chứng.

## 9. Checklist truy vết phạm vi

| Nhóm | Dải yêu cầu | Số FR |
|---|---|---:|
| ACC | FR-ACC-001..003 | 3 |
| DSH | FR-DSH-001..003 | 3 |
| STU | FR-STU-001..006 | 6 |
| SCH | FR-SCH-001..008 | 8 |
| SES | FR-SES-001..005 | 5 |
| NTF | FR-NTF-001..005 | 5 |
| FEE | FR-FEE-001..009 | 9 |
| PAY | FR-PAY-001..006 | 6 |
| RPT | FR-RPT-001..004 | 4 |
| CFG | FR-CFG-001..004 | 4 |
| **Tổng** | | **53** |

Nguồn chuẩn để truy vết chi tiết: SRS GIA SƯ, Chương 3, các bảng 3.1–3.53 (mỗi bảng có mã FR, tác nhân, điều kiện tiên quyết, dữ liệu đầu vào, DR, BR, AC, luồng chính, EX, ST và ưu tiên). Bản Markdown này cô đọng nội dung và cung cấp chỉ dẫn triển khai; khi có khác biệt, cần đối chiếu SRS gốc và quyết định khách hàng thay vì suy diễn.
