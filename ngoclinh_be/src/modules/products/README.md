# Products — module CRUD mẫu

Module mẫu để sao chép cấu trúc cho các module tiếp theo. Không thuộc nghiệp vụ quản lý gia sư. Đã đăng ký `ProductsModule` trong `AppModule`, chưa tạo/chạy migration hoặc seed.

## Cấu trúc

```text
products/
  constants/products.constant.ts
  controllers/products.controller.ts
  dto/request/
    create-product.dto.ts
    update-product.dto.ts
    delete-product.dto.ts
    product-query.dto.ts
  dto/response/
    product-response.dto.ts
    product-list.dto.ts
  entities/product.entity.ts
  exceptions/product.exception.ts
  mapper/product.mapper.ts
  repositories/product.repository.ts
  services/products.service.ts
  products.module.ts
```

Controller nhận DTO và thông tin tài khoản từ phiên, gọi service và trả `ApiResponse`. Service kiểm tra quy tắc nghiệp vụ, không truy vấn DB. Repository wrapper chứa toàn bộ TypeORM/SQL và nhận `EntityManager` nếu được gọi trong transaction. Mapper chỉ trả các trường công khai.

## API

Các API tutor trong bảng dưới dùng `Authorization: Bearer <access_token>` và yêu cầu role tutor. `user_id` luôn lấy từ phiên, không nhận từ body/query. Tài nguyên của tài khoản khác hoặc đã xóa trả 404.

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/api/v1/products` | Tạo sản phẩm, 201 |
| GET | `/api/v1/products` | Danh sách, bộ lọc, sắp xếp và phân trang, 200 |
| GET | `/api/v1/products/{id}` | Chi tiết sản phẩm, 200 |
| PATCH | `/api/v1/products/{id}` | Cập nhật một phần cùng `row_version`, 200 |
| DELETE | `/api/v1/products/{id}?row_version=1` | Xóa mềm đúng phiên bản, 204 không có body |

Body tạo mẫu:

```json
{
  "sku": "PEN-001",
  "name": "Bút bi xanh",
  "description": "Ngòi 0.5 mm",
  "category": "Văn phòng phẩm",
  "price_vnd": "15000",
  "stock": 100,
  "status": "active",
  "is_featured": false
}
```

Bắt buộc: `sku`, `name`, `price_vnd`. Các trường còn lại có thể bỏ qua; tồn kho mặc định 0, trạng thái draft, nổi bật false, mô tả/danh mục null. Chuẩn hóa SKU chữ hoa, duy nhất trong các sản phẩm chưa xóa của từng tài khoản. Sau xóa mềm có thể sử dụng lại SKU. Giá VND là chuỗi số nguyên không âm tối đa 15 chữ số; không chuyển sang float.

Body cập nhật mẫu:

```json
{
  "name": "Bút bi xanh phiên bản mới",
  "stock": 0,
  "is_featured": false,
  "description": null,
  "row_version": 1
}
```

`UpdateProductDto` kế thừa `PartialType(CreateProductDto, {skipNullProperties:false})`. Không đưa default value vào DTO tạo để PATCH không ghi đè trường bị bỏ qua. Chỉ mô tả/danh mục chấp nhận null; false và 0 được cập nhật đúng. PATCH phải có ít nhất một trường thay đổi, ngoài row_version. Cập nhật kiểm tra owner/version/deleted_at và tăng phiên bản trong cùng câu SQL. Xóa cũng kiểm tra phiên bản; lỗi thời trả 409.

## Bộ lọc và phân trang

Các bộ lọc kết hợp bằng AND; không có giá trị thì bỏ qua điều kiện đó.

| Query | Quy tắc |
|---|---|
| `q` | Tìm trong tên, SKU, mô tả; không phân biệt hoa thường; tối đa 200 ký tự. `%`, `_`, `!` được tìm như ký tự thật |
| `status` | `draft`, `active`, `archived` |
| `category` | Khớp chính xác danh mục, không phân biệt hoa thường |
| `is_featured` | `true` hoặc `false`; giá trị khác trả 400 |
| `in_stock` | `true`: stock > 0; `false`: stock = 0 |
| `price_min`, `price_max` | Chuỗi VND, bao gồm hai đầu; min không vượt max |
| `created_from` | ISO 8601 có múi giờ; bao gồm mốc bắt đầu |
| `created_to` | ISO 8601 có múi giờ; không bao gồm mốc kết thúc; phải sau created_from |
| `sort_by` | `created_at` (mặc định), `updated_at`, `name`, `sku`, `price_vnd`, `stock` |
| `sort_order` | `DESC` (mặc định) hoặc `ASC` |
| `page` | Số nguyên từ 1 đến 1000000; mặc định 1 |
| `page_size` | Số nguyên từ 1 đến 100; mặc định 20 |

Ví dụ:

```http
GET /api/v1/products?q=pen&status=active&is_featured=false&price_min=10000&price_max=50000&sort_by=price_vnd&sort_order=ASC&page=2&page_size=10
Authorization: Bearer <access_token>
```

Dùng query builder của HTTP client để mã hóa từ khóa tiếng Việt và dấu `+` trong múi giờ. `q` không hỗ trợ bỏ dấu: "but" không mặc định khớp "bút". Thêm `id ASC` làm khóa phụ để phân trang có thứ tự xác định khi trường sắp xếp trùng nhau. Đây là offset pagination; ghi dữ liệu đồng thời vẫn có thể làm thay đổi các trang giữa hai lần gọi.

Response danh sách có dạng:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Lấy danh sách sản phẩm thành công",
  "data": {
    "items": [],
    "page": 1,
    "page_size": 20,
    "total": 0,
    "total_pages": 0,
    "has_next": false,
    "has_previous": false
  },
  "timestamp": "2026-12-13T08:00:00.000Z"
}
```

`total` là tổng bản ghi sau lọc, trước phân trang. Trang vượt phạm vi trả items rỗng và giữ nguyên total. Câu đếm và câu lấy trang không tạo snapshot nhất quán khi có ghi đồng thời; nếu nghiệp vụ cần snapshot, bổ sung transaction isolation phù hợp.

## Bảo vệ dữ liệu

- UUID được kiểm tra tại controller; DTO từ chối trường ngoài danh sách cho phép.
- Mọi thao tác đọc/ghi được scope bằng user_id, bao gồm kiểm tra SKU trùng.
- Sản phẩm đã xóa không xuất hiện trong list/detail hoặc bị ghi lại bởi update.
- Điều kiện tìm kiếm dùng tham số; chỉ trường sort trong whitelist được dùng làm tên cột SQL.
- Unique index `(user_id,sku) WHERE deleted_at IS NULL` bảo vệ cả tình huống tạo/sửa đồng thời. Repository chỉ đổi lỗi 23505 của index này thành `PRODUCT_SKU_ALREADY_EXISTS`; không che lỗi DB khác.
- Giá/tồn kho/SKU/tên có check constraint và index được khai báo tại entity. Khi viết migration phải giữ đủ các ràng buộc này; không bật synchronize.
- Không có dữ liệu phụ thuộc sản phẩm trong mẫu này. Khi thêm bảng liên quan, bổ sung kiểm tra ràng buộc trước khi xóa theo nghiệp vụ.

## Kiểm thử

```sh
npm run build
npm test
npm run test:e2e
```

Unit test kiểm tra validation, quy tắc service, mapping và SQL do TypeORM sinh bằng metadata PostgreSQL offline. HTTP test dùng module/controller/service/DTO/mapper thật, thay repository bằng fake và dùng phiên giả; xác thực JWT thật được kiểm tra ở auth.e2e-spec.ts. Không kết nối DB, không chạy migration, không tạo dữ liệu thật.

Chưa kiểm chứng thực thi SQL, unique constraint, rollback hoặc race condition trên PostgreSQL thật. Những kiểm tra đó thực hiện khi tiếp tục phần database.

## API admin bổ sung

Nhóm này chỉ cho role admin, qua RolesGuard và JWT lấy role hiện tại từ DB. Không dùng `/products` để tự bỏ điều kiện owner.

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | `/api/v1/admin/products` | Toàn hệ thống, có thêm bộ lọc tutor_id |
| GET | `/api/v1/admin/products/{id}` | Chi tiết sản phẩm bất kỳ |
| POST | `/api/v1/admin/tutors/{tutorId}/products` | Tạo cho tutor hoạt động |
| PATCH | `/api/v1/admin/products/{id}` | Cập nhật, vẫn yêu cầu row_version |
| DELETE | `/api/v1/admin/products/{id}?row_version=1` | Xóa mềm đúng phiên bản |

Response admin bổ sung tutor_id. Create/PATCH dùng DTO sản phẩm đã có, không chấp nhận user_id/tutor_id trong body. Không chuyển chủ sở hữu bằng PATCH. Admin vẫn chịu cùng quy tắc SKU trùng, validation, soft delete và phiên bản. Xem [phân quyền](../users/README.md) để áp dụng cho module tiếp theo.
