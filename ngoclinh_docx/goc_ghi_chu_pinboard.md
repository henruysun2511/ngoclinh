# Góc ghi chú — Pinboard

Trang `/pinboard`, dành cho gia sư và admin, theo mẫu `ngoclinh_ui/ngoc-linh-pinboard.html`.

## Chức năng

- Note, checklist tối đa 30 dòng, ảnh Polaroid có chú thích và thay ảnh.
- 11 màu giấy, màu tùy chọn; giấy trơn, kẻ dòng, ô ly, giấy xé; chữ thường hoặc Patrick Hand đã có trong hệ thống.
- 15 kiểu phụ kiện: băng trơn, kẻ chéo, chấm bi, caro, kraft, trong, hai góc, ghim, nơ, kẹp giấy, kẹp bướm, tim, sao, nam châm hoặc không dùng. Đổi màu phụ kiện.
- 6 nền bảng; kéo thả, đổi kích thước, xoay ±30°, đưa trước/sau, nhân bản, xóa; tối đa 150 mục trên bảng 1120 × 790.
- Hoàn tác/làm lại 25 bước trong phiên. Phím Delete, Ctrl/⌘ Z, Ctrl/⌘ Shift Z hoặc Ctrl/⌘ Y; phím mũi tên di chuyển giấy 5px, giữ Shift là 20px.
- Phóng to, thu nhỏ, vừa bảng; bảng cuộn trên điện thoại, tùy chỉnh dạng panel.
- Sao lưu JSON kèm dữ liệu ảnh; khôi phục có kiểm tra cấu trúc, dung lượng và xác nhận thay bảng.

## Lưu trữ và API

Dữ liệu chính lưu PostgreSQL, không dùng localStorage. Mỗi tài khoản có một bảng riêng. Migration `1797180000000-CreatePinboards.ts` tạo `pinboards` và `pinboard_images`, đều có `user_id` liên kết `users`.

- `GET /api/v1/pinboard`: trả `{ board, row_version, updated_at }`; bảng mới trả rỗng, phiên bản 0.
- `PUT /api/v1/pinboard`: nhận `{ board, row_version, request_id }`. Toàn bộ nội dung, vị trí, kích thước, thứ tự và trang trí lưu JSONB trong một transaction. Khóa theo tài khoản, kiểm tra phiên bản; request_id và hash tránh lưu trùng khi thử lại.
- `POST /api/v1/pinboard/images`: multipart `file`, ảnh JPG/PNG/WebP tối đa 5 MB, kiểm tra chữ ký file. Dùng `StorageService.uploadImage` hiện có và lưu metadata vào `pinboard_images`. Frontend đọc ảnh nguồn tối đa 25 MB, nén JPEG cạnh dài tối đa 1000px trước khi gửi.

Ảnh của bảng được kiểm tra quyền sở hữu bằng `image_id`; URL khi lưu do backend lấy từ metadata, không tin URL trong request. File ảnh dùng cơ chế Cloudinary hiện có của hệ thống. Ảnh đã tải lên được giữ để hỗ trợ hoàn tác và tham chiếu từ bản sao; thao tác xóa giấy không xóa ngay file ảnh.

Frontend tự lưu sau 650ms, chỉ gửi một request tại một thời điểm và tiếp tục lưu các thay đổi phát sinh trong lúc chờ. Mất mạng giữ bản đang sửa trong phiên, cho thử lại cùng request_id; tự thử lại khi online. Lỗi 409 giữ nội dung hiện tại để sao lưu rồi tải phiên bản mới. Trước khi đóng/tải lại tab khi còn thay đổi chưa lưu, trình duyệt yêu cầu xác nhận.

## Kiểm tra

- Backend: 8 ca validation DTO; 5 ca PostgreSQL trong schema tạm riêng: lưu/đọc, phân quyền, lưu trùng, cạnh tranh phiên bản, ảnh và giới hạn vị trí.
- Frontend: kiểm thử hàng đợi autosave, lỗi mạng và xung đột; Playwright kiểm tra note/checklist/ảnh, kéo/resize, lưu API, tải lại, xuất/nhập bản sao và chiều rộng mobile.
