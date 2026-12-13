# Phân quyền cố định admin/tutor

## Phạm vi

Chỉ có hai role trong `users.role`: `admin` và `tutor`; tài khoản mới mặc định tutor. Không có bảng role/permission động. Chưa tạo/chạy migration, seed hoặc thay đổi DB thật.

| Phạm vi | Admin | Tutor |
|---|---|---|
| Profile, mật khẩu, phiên | Của chính mình | Của chính mình |
| Quản trị tài khoản | `/admin/users` | Không được phép |
| Sản phẩm mẫu | `/admin/products`, có thể chọn tutor | `/products`, luôn lọc theo chủ sở hữu |
| Dữ liệu nghiệp vụ mới | Qua API admin được khai báo riêng | Theo tutor trong phiên |

Auth kiểm tra chữ ký, issuer/audience, phiên và trạng thái tài khoản. Role lấy từ bản ghi user hiện tại của phiên, không lấy từ body/query hoặc claim role trong JWT. Role không hợp lệ bị từ chối. Frontend dùng trường role trong profile để hiển thị giao diện; backend vẫn kiểm tra quyền độc lập.

`JwtAuthGuard` chạy trước `RolesGuard`. `@Roles()` được khai báo trên từng API trong code hiện tại; không đặt quyền ở cấp controller. Những endpoint dùng chung như profile yêu cầu JWT hợp lệ và cho cả hai role. `@Public()` chỉ dành cho endpoint công khai được khai báo rõ. Swagger có extension `x-roles` trên các API giới hạn vai trò.

## API quản trị tài khoản

Tất cả có tiền tố `/api/v1`, yêu cầu Bearer token của admin.

| Method | Endpoint | Payload/query |
|---|---|---|
| GET | `/admin/users` | q, role, is_active, page, page_size, sort_by, sort_order |
| GET | `/admin/users/{id}` | UUID tài khoản |
| POST | `/admin/users` | login_email, full_name, password, confirm_password, role? |
| PATCH | `/admin/users/{id}/role` | role, row_version |
| PATCH | `/admin/users/{id}/status` | is_active, row_version |

Create mặc định role=tutor và is_active=true. Password dài 12–72 byte UTF-8, xác nhận phải khớp. Không trả password_hash hoặc token trong response. Thông tin mật khẩu ban đầu do admin cấp qua kênh phù hợp; API không tự gửi mật khẩu qua email và không có chức năng giả danh tutor.

Danh sách lọc role/trạng thái, tìm không phân biệt hoa thường, escape ký tự LIKE, phân trang và chỉ cho sort created_at/login_email/full_name. Không có endpoint xóa vật lý tài khoản hoặc chuyển dữ liệu sang tutor khác.

## Thay đổi quyền và bảo vệ admin cuối cùng

Tạo tài khoản và đổi quyền dùng transaction READ COMMITTED. Trước khi khóa user, repository lấy PostgreSQL transaction advisory lock dùng chung cho thao tác quản trị. Sau khi có lock, service kiểm tra lại actor vẫn là admin hoạt động, kiểm tra phiên bản của target rồi mới ghi.

Không được hạ quyền/khóa admin hoạt động cuối cùng. Khóa chung bảo đảm hai yêu cầu hạ quyền đồng thời không cùng đọc một số lượng admin cũ. Không dùng cách đếm ngoài transaction.

Đổi role hoặc is_active thật sự sẽ tăng row_version và thu hồi toàn bộ auth_sessions/password_reset_tokens của target trong cùng transaction. Yêu cầu cùng giá trị hiện tại không ghi lại và không thu hồi phiên; vẫn kiểm tra row_version. Nếu admin tự hạ quyền khi còn admin khác, phiên của chính họ cũng bị thu hồi.

Mã lỗi chính: 401 chưa có phiên/phiên bị thu hồi; 403 sai role; 404 không tồn tại hoặc ngoài phạm vi tutor; 409 email trùng, phiên bản cũ hoặc LAST_ACTIVE_ADMIN.

## Cô lập dữ liệu tutor

- API tutor luôn lấy user_id từ phiên; không nhận owner từ body/query.
- Danh sách, count, chi tiết, kiểm tra trùng, sửa và xóa đều có điều kiện owner.
- API admin được khai báo riêng; không cho phép bỏ owner bằng cách truyền undefined vào hàm truy vấn tutor.
- TypeORM runtime/CLI được cấu hình ném lỗi khi điều kiện WHERE có null/undefined; muốn SQL IS NULL phải dùng IsNull().
- Bảng con trong module nghiệp vụ sau này phải kiểm tra owner qua bảng cha; các ID liên kết trong cùng thao tác phải thuộc cùng tutor.
- Báo cáo, notification, worker và quyền tải file phải áp dụng cùng phạm vi. Các module này chưa được triển khai; không coi RBAC hiện tại là đã bảo vệ những API chưa tồn tại.

Mẫu Products có đủ API admin đọc/lọc toàn hệ thống, tạo cho tutor, sửa/xóa đúng phiên bản. Dùng chung quy tắc nghiệp vụ và phương thức CRUD có scope; không thay đổi owner khi PATCH. Không được tạo sản phẩm mới cho admin hoặc tutor bị khóa. Lịch sử dữ liệu vẫn giữ nguyên chủ sở hữu khi tài khoản thay đổi role/trạng thái.

## Bootstrap admin đầu tiên — chưa thực thi

Sau khi có migration/schema được duyệt, đặt BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_FULL_NAME, BOOTSTRAP_ADMIN_PASSWORD trong môi trường rồi chạy thủ công `npm run seed`.

Seeder lấy cùng advisory lock và chỉ tạo admin khi chưa có admin hoạt động. Nếu email thuộc tài khoản khác thì từ chối; không tự nâng tài khoản tutor đầu tiên thành admin, không đổi mật khẩu tài khoản có sẵn. Không có mật khẩu bootstrap mặc định và không ghi credential vào log. Xóa biến bootstrap khỏi môi trường sau khi dùng. Không chạy lệnh seed trước khi schema sẵn sàng.

## Kiểm thử và giới hạn

Có kiểm thử RolesGuard, truy vấn SQL metadata offline, quy tắc service và HTTP với admin/tutor A/tutor B. HTTP dùng JWT/guard/service/DTO/module thật, persistence và SMTP giả. Có trường hợp hai admin hạ quyền đồng thời dưới khóa giả lập, kiểm tra session bị thu hồi và giả role trong JWT.

Chưa kiểm chứng advisory lock, transaction rollback hoặc race condition trên PostgreSQL thật. Không mở kết nối DB trong bộ kiểm thử này. Khi tiếp tục phần DB cần kiểm thử tích hợp transaction và migration trên schema rỗng/bản dữ liệu cũ, bảo đảm tài khoản cũ mặc định tutor và có quy trình cấp admin rõ ràng.

## Tổ chức UsersModule

Không có AdminUsersModule riêng. UsersModule chứa controller/service/repository/DTO/mapper tài khoản:

- ProfileController: GET /api/v1/users/me và PATCH /api/v1/users/me; từng API cho admin và tutor, chỉ lấy tài khoản từ phiên.
- UsersController: các API /api/v1/admin/users; từng API gắn @Roles(UserRole.ADMIN).
- UsersService: nghiệp vụ profile và quản trị tài khoản.
- UserRepository: truy vấn tài khoản và thu hồi credential của tài khoản trong cùng transaction; service không truy vấn DB trực tiếp và không phụ thuộc AuthService.

PATCH /api/v1/me/profile cũ được thay bằng PATCH /api/v1/users/me. GET /api/v1/users/me giữ nguyên.
