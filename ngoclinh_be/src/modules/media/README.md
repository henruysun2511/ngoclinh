# Media — ảnh Cloudinary

- `POST /api/v1/media/upload`: Bearer token, multipart/form-data, một trường `file`. Chấp nhận JPEG, PNG, WebP, GIF tối đa 5 MB. Trả HTTP 201 với `data`: `key`, `url`, `size` (byte), `mime_type`, `original_name`.
- `DELETE /api/v1/media?key=<key>`: dùng đúng key từ upload, không truyền URL. Trả HTTP 204; xóa lại ảnh không tồn tại vẫn thành công. Yêu cầu Cloudinary làm mới CDN qua `invalidate: true`; bộ nhớ đệm có thể cần thời gian để cập nhật.
- Cả admin và tutor đều dùng được; mỗi tài khoản chỉ xóa ảnh trong thư mục của mình. Server tự tạo `ngoclinh/images/<user_id>/<uuid>`, không nhận folder hoặc public_id từ client.
- Kiểm tra MIME và chữ ký tệp trước khi gửi. Cloudinary giải mã ảnh, chỉ chấp nhận định dạng được cho phép. Không cho upload SVG, PDF, video.
- Cấu hình `STORAGE_DRIVER=cloudinary`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` trong môi trường backend; không đưa API secret ra frontend.
- Không thêm bảng, không cần migration. Key/URL được trả để module nghiệp vụ lưu khi gắn ảnh vào dữ liệu; module này chưa quản lý danh sách ảnh, trạng thái sử dụng hoặc tự dọn ảnh chưa được gắn. Xóa ảnh không tự cập nhật các bản ghi nghiệp vụ đang tham chiếu ảnh.
- URL ảnh là công khai. Phân quyền áp dụng cho upload/xóa, không giới hạn người xem URL.
- Test đặt ở `test/unit/modules/media`, `test/unit/infrastructures/storage/cloudinary-image.spec.ts` và `test/e2e/media.e2e-spec.ts`; dùng mock, không gọi Cloudinary hay database thật.
