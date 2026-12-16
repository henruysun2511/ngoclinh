<div align="center">

# 🌸 MÈO BÉO NGỌC LINH

### *A Smart & Personalized Tutor Management Platform*

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

NGỌC LINH là nền tảng quản lý gia sư cá nhân, hỗ trợ quản lý học sinh, lịch giảng dạy, xác nhận buổi học, học phí, thanh toán và công nợ. Hệ thống kết hợp sổ công việc, góc ghi chú Pinboard, nhắc nhở và chat realtime trong một không gian làm việc thống nhất.

Bên cạnh giao diện dành cho gia sư, hệ thống cung cấp các chức năng quản trị tài khoản, broadcast, phản hồi và nhật ký hoạt động.

</div>

<!-- Ảnh chụp tổng quan ứng dụng với dữ liệu minh họa. -->
<div align="center">
  <img src="ngoclinh_ui/images/overview.png" alt="NGỌC LINH — Tổng quan ứng dụng" width="85%">
</div>

---

## 📋 Mục lục

- [✨ Tính năng](#features)
- [🛠️ Công nghệ sử dụng](#technology)
- [🏗️ Kiến trúc hệ thống](#architecture)
- [📁 Cấu trúc dự án](#structure)
- [🚀 Cài đặt & Chạy dự án](#installation)
- [⚙️ Biến môi trường](#environment)
- [🖥️ Các màn hình chính](#screens)
- [🔐 Xác thực & Phân quyền](#auth)
- [📊 Dashboard](#dashboard)
- [🎓 Quản lý học sinh](#students)
- [📅 Quản lý lịch dạy](#schedule)
- [✅ Quản lý buổi học](#sessions)
- [💰 Quản lý học phí](#tuition)
- [💳 Thanh toán & Công nợ](#payments)
- [📝 Sổ công việc](#tasks)
- [📌 Góc ghi chú Pinboard](#pinboard)
- [🔔 Hệ thống nhắc nhở](#notifications)
- [💬 Chat & Realtime](#chat)
- [📈 Báo cáo & Cài đặt](#reports-settings)
- [🛡️ Bảng quản trị](#admin)


---

<a id="features"></a>
## ✨ Tính năng

Ngọc Linh là website quản lý gia sư cá nhân, kết hợp quản lý nghiệp vụ giảng dạy và không gian làm việc cá nhân hóa. Hệ thống hỗ trợ hai vai trò: Tutor (gia sư) và Admin (quản trị viên).

| Nhóm chức năng | Mô tả |
|---|---|
| Quản lý học sinh | Hồ sơ, liên hệ phụ huynh, trạng thái học tập, lịch sử mức phí, ghi chú và bảng học tập tháng |
| Lịch giảng dạy | Lịch cố định theo tuần, buổi phát sinh, sinh lịch, kiểm tra trùng, chuyển/hủy lịch |
| Xác nhận buổi học | Đã dạy, nghỉ học, hủy, điều chỉnh phí, ghi nội dung và lịch sử |
| Học phí | Tổng hợp theo kỳ, khoản cộng/giảm, xem trước, chốt, lưu phiên bản và điều chỉnh sau chốt |
| Thanh toán | Ghi nhận tiền thực nhận, phân bổ, chỉnh sửa/hủy giao dịch và theo dõi nợ |
| Dashboard và báo cáo | Tổng quan giảng dạy, học phí phát sinh, thực thu, công nợ |
| Sổ công việc | Trạng thái, ưu tiên, checklist, hạn hoàn thành, nhắc nhở |
| Pinboard | Nhiều bảng ghi chú, ảnh, âm thanh, trang trí và ghim nghiệp vụ |
| Nhắc nhở | Nhắc lịch dạy, xác nhận buổi, học phí, nợ và công việc |
| Chat | Tin nhắn, tệp đính kèm, trạng thái online, đang nhập, đã đọc |
| Cá nhân hóa | Hồ sơ, mật khẩu, cấu hình tính phí và nhắc nhở |
| Quản trị | Tài khoản, Popup Broadcast, Mini Broadcast, phản hồi và audit log |

Website hướng đến gia sư sử dụng trên trình duyệt. Học sinh và phụ huynh là đối tượng được quản lý, không phải vai trò có tài khoản riêng trong triển khai hiện tại. Thanh toán là nghiệp vụ ghi nhận tiền đã nhận, không phải tích hợp cổng thanh toán trực tuyến.

Module Products trong backend là CRUD mẫu tách khỏi nghiệp vụ gia sư.

---

<a id="technology"></a>
## 🛠️ Công nghệ sử dụng

| Phân hệ | Công nghệ | Phiên bản khai báo / Vai trò |
|---|---|---|
| Frontend | Next.js, React | 16.5.1, 19.3.1 |
| Frontend | TypeScript, Tailwind CSS | 5.x, 4.x |
| Frontend | TanStack Query, Zustand | 5.x, 5.x — quản lý server/client state |
| Frontend | Axios | REST API |
| Frontend | React Hook Form, Zod | Form và validation |
| Frontend | Framer Motion, Lucide React | Animation và icon |
| Frontend | Be Vietnam Pro, Patrick Hand | Typography |
| Backend | NestJS, TypeScript | 10.4.x, 5.x |
| Backend | TypeORM | 0.3.x — ORM, migration và repository |
| Backend | Passport, JWT, bcrypt | Xác thực và bảo vệ mật khẩu |
| Backend | class-validator, class-transformer, Joi | Validation |
| Backend | Nest Schedule | Tác vụ theo lịch |
| Backend | Swagger | Tài liệu REST API |
| Backend | ExcelJS | Xuất bảng tính |
| Database | PostgreSQL | 15-alpine trong Docker Compose |
| Realtime | Socket.IO, socket.io-client | 4.8.x |
| Storage | Cloudinary, AWS SDK S3 | Tải media và object storage |
| Infrastructure | MinIO | S3-compatible object storage |
| Infrastructure | Nodemailer / SMTP | Gửi email |
| Infrastructure | Docker, PostgreSQL Backup | Đóng gói dịch vụ và cấu hình sao lưu |
| Runtime | Node.js | Backend Dockerfile dùng Node 20 |

TypeORM thuộc tầng Backend Server; PostgreSQL là hệ quản trị cơ sở dữ liệu. Các phiên bản trên phản ánh khai báo của repository, không phải khuyến nghị nâng cấp dependencies.

---

<a id="architecture"></a>
## 🏗️ Kiến trúc hệ thống

Ngọc Linh được tổ chức dạng monorepo, với Next.js Frontend và NestJS Backend là hai ứng dụng độc lập trong cùng repository. Frontend trao đổi qua REST API và Socket.IO; backend xử lý quyền truy cập, nghiệp vụ, lưu trữ và tác vụ định kỳ.

```mermaid
flowchart TD
    U["Tutor / Administrator"] --> F["Next.js Frontend"]
    F -->|REST API| B["NestJS Backend Server"]
    F <-->|Socket.IO| G["Chat Gateway"]
    G --> B
    B --> C["Controller / Service"]
    C --> T["TypeORM"]
    T --> P[("PostgreSQL")]
    C --> S["Storage Service"]
    S --> CL["Cloudinary"]
    S --> M["S3 / MinIO"]
    C --> E["SMTP / Nodemailer"]
    N["Nest Schedule"] --> C
    P --> BK["PostgreSQL Backup"]
```

### Phân tầng ứng dụng

| Tầng | Trách nhiệm |
|---|---|
| Next.js App Router | Trang, layout, route và điều hướng |
| Frontend Features | Thành phần giao diện, form, hooks, query và service theo nghiệp vụ |
| HTTP Client | Gửi request, xác thực và xử lý kết quả |
| Controller / Guard | Nhận request, xác thực JWT, kiểm tra vai trò, validation |
| Service | Quy tắc nghiệp vụ, tính tiền, chuyển trạng thái, quản lý transaction |
| Repository / TypeORM | Truy xuất entity, ánh xạ và lưu dữ liệu |
| PostgreSQL | Dữ liệu quan hệ, lịch sử và bản ghi nghiệp vụ |
| Infrastructure | Storage, mailer, scheduler và backup |

```text
HTTP Request -> JWT / Roles Guard -> DTO Validation -> Controller
             -> Service -> TypeORM / Repository -> PostgreSQL
HTTP Response <- Controller <- Service
```

Backend áp dụng URI versioning, CORS, validation và exception filters toàn cục. Các thao tác thuộc phạm vi gia sư kiểm tra quyền sở hữu ở backend; không dựa riêng vào việc ẩn chức năng trên giao diện.

### Kiến trúc lưu trữ

StorageService hỗ trợ hai driver: Cloudinary và S3/MinIO. Tuy nhiên các API ảnh, audio và một số tệp đính kèm chuyên biệt hiện yêu cầu STORAGE_DRIVER=cloudinary. Driver S3 phục vụ các thao tác object storage được hỗ trợ; không mặc định thay thế được tất cả API media của Cloudinary.

Docker Compose khai báo PostgreSQL, dịch vụ backup PostgreSQL, MinIO và Backend API. Frontend chạy riêng; không có service Next.js trong Compose hiện tại.

---

<a id="structure"></a>
## 📁 Cấu trúc dự án

### Frontend — Next.js

```text
ngoclinh_fe/
├── public/
│   └── images/
│       ├── landing/
│       └── mascots/
├── src/
│   ├── app/
│   │   ├── (auth)/           # Đăng nhập, khôi phục mật khẩu
│   │   ├── (workspace)/      # Không gian làm việc
│   │   │   ├── dashboard/
│   │   │   ├── students/
│   │   │   ├── schedule/
│   │   │   ├── sessions/
│   │   │   ├── tuition/
│   │   │   ├── payments/
│   │   │   ├── tasks/
│   │   │   ├── pinboard/
│   │   │   ├── chat/
│   │   │   ├── notifications/
│   │   │   ├── reports/
│   │   │   ├── profile/
│   │   │   ├── settings/
│   │   │   └── admin/
│   │   └── page.tsx          # Landing page
│   ├── components/
│   └── features/
│       ├── auth/
│       ├── dashboard/
│       ├── students/
│       ├── schedule/
│       ├── sessions/
│       ├── tuition/
│       ├── payments/
│       ├── tasks/
│       ├── pinboard/
│       ├── chat/
│       ├── notifications/
│       ├── reports/
│       ├── settings/
│       ├── users/
│       ├── feedback/
│       ├── broadcasts/
│       ├── audit/
│       ├── media/
│       └── landing/
├── .env.example
├── next.config.ts
└── package.json
```

### Backend — NestJS

```text
ngoclinh_be/
├── src/
│   ├── common/              # Guard, DTO, filter, utility
│   ├── config/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeds/
│   ├── infrastructures/
│   │   ├── storage/
│   │   └── mailer/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── students/
│   │   ├── schedule/
│   │   ├── sessions/
│   │   ├── tuition/
│   │   ├── payments/
│   │   ├── dashboard/
│   │   ├── notifications/
│   │   ├── tasks/
│   │   ├── pinboard/
│   │   ├── chat/
│   │   ├── broadcasts/
│   │   ├── feedback/
│   │   ├── audit/
│   │   ├── settings/
│   │   ├── media/
│   │   └── products/        # CRUD mẫu
│   ├── health.controller.ts
│   ├── app.module.ts
│   └── main.ts
├── test/
├── .env.example
├── ormconfig.ts
├── Dockerfile
└── package.json
```

### Monorepo

```text
ngoclinh/
├── ngoclinh_fe/
├── ngoclinh_be/
├── ngoclinh_docx/            # Đặc tả và tài liệu nghiệp vụ
├── docker-compose.yml
├── ngoclinh_ui/
│   └── images/               # Ảnh chụp các màn hình trong README
└── README.md
```

---

<a id="installation"></a>
## 🚀 Cài đặt & Chạy dự án

### Yêu cầu môi trường

- Git, Node.js tương thích với Next.js và NestJS (Dockerfile backend dùng Node 20), npm.
- PostgreSQL; Docker Engine và Docker Compose nếu chạy bằng container.
- Cấu hình Cloudinary cho các API media chuyên biệt; S3/MinIO nếu sử dụng object storage tương ứng.
- SMTP nếu sử dụng tính năng gửi email và khôi phục mật khẩu qua email.

### 1. Clone repository

```bash
git clone https://github.com/henruysun2511/ngoclinh.git
cd ngoclinh
```

### 2. Backend chạy local

Từ thư mục gốc, mở terminal riêng:

```bash
cd ngoclinh_be
npm ci
cp .env.example .env
# Điền cấu hình database, JWT, storage và mail phù hợp
npm run migration:run
npm run seed
npm run start:dev
```

Chuẩn bị PostgreSQL trước khi migration. Đọc các migration và cấu hình seed trước khi chạy trên database có dữ liệu, đặc biệt vì repository chứa migration dữ liệu demo.

### 3. Frontend chạy local

Mở terminal khác tại thư mục gốc repository:

```bash
cd ngoclinh_fe
npm ci
cp .env.example .env.local
npm run dev
```

Trên Windows PowerShell có thể dùng Copy-Item thay cho cp.

### 4. Docker Compose

Từ thư mục gốc, chuẩn bị biến môi trường phù hợp với docker-compose.yml rồi chạy:

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f api
```

Docker Compose không chạy Frontend. Khởi tạo schema bằng migration đối với database tương ứng trước khi sử dụng; không mặc định Dockerfile tự chạy migration hoặc seed.

| Dịch vụ | Cổng / địa chỉ mặc định |
|---|---|
| Next.js | http://localhost:3000 |
| NestJS REST API | http://localhost:4000/api/v1 |
| Swagger (development / staging) | http://localhost:4000/api/docs |
| PostgreSQL | localhost:5432 |
| MinIO API | http://localhost:9000 |
| MinIO Console | http://localhost:9001 |

Compose cấu hình sao lưu PostgreSQL hàng ngày và các mốc lưu giữ. Cần cấu hình đường dẫn lưu trữ, bảo vệ credential, kiểm tra backup và thử khôi phục riêng trước khi dùng trong môi trường thực tế.

### 5. Build ứng dụng

```bash
# Backend: trong ngoclinh_be
npm run build
npm run start:prod

# Frontend: trong ngoclinh_fe
npm run build
npm run start
```

Các lệnh được đối chiếu với cấu hình mã nguồn, chưa được chạy thử trong lần soạn tài liệu.

---

<a id="environment"></a>
## ⚙️ Biến môi trường

### Frontend — .env.local

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
# SITE_URL=https://your-public-domain.example
```

NEXT_PUBLIC_API_URL là địa chỉ API mà trình duyệt có thể truy cập. SITE_URL có thể được cấu hình cho canonical URL, sitemap và social metadata khi triển khai.

### Backend — .env

Sao chép ngoclinh_be/.env.example rồi điền giá trị phù hợp với môi trường.

| Nhóm | Biến tiêu biểu |
|---|---|
| Application | NODE_ENV, PORT, TZ, FRONTEND_URL |
| Database | DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS |
| Database SSL | DB_SSL, DB_SSL_CA_PATH, DB_POOL_MAX |
| Authentication | JWT_SECRET, JWT_ACCESS_EXPIRES, JWT_REFRESH_EXPIRES, AUTH_RESET_EXPIRES |
| Storage driver | STORAGE_DRIVER |
| Cloudinary | CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET |
| S3 / MinIO | S3_ENDPOINT, S3_REGION, S3_ACCESS_KEY, S3_SECRET_KEY |
| Buckets | S3_BUCKET_PUBLIC, S3_BUCKET_PRIVATE, S3_FORCE_PATH_STYLE, S3_PUBLIC_URL |
| Email | MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASS, MAIL_FROM |
| CORS | CORS_ORIGINS, CORS_CREDENTIALS |
| Bootstrap admin | BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_FULL_NAME, BOOTSTRAP_ADMIN_PASSWORD |

Ví dụ cấu hình phần địa chỉ local (không bao gồm credential):

```env
NODE_ENV=development
PORT=4000
TZ=Asia/Ho_Chi_Minh
FRONTEND_URL=http://localhost:3000
DB_HOST=localhost
DB_PORT=5432
CORS_ORIGINS=http://localhost:3000
CORS_CREDENTIALS=true
STORAGE_DRIVER=cloudinary
```

Khi dùng Compose, DB_HOST trong API container là postgres; MinIO endpoint nội bộ là http://minio:9000. Compose mặc định driver S3, nhưng cần chuyển sang Cloudinary và cung cấp credential nếu dùng các endpoint ảnh/audio yêu cầu driver này.

Không commit .env thật, mật khẩu, JWT secret, storage key hoặc thông tin tài khoản bootstrap. CORS và cookie phải được cấu hình phù hợp giữa domain frontend và backend.

---

<a id="screens"></a>
## 🖥️ Các màn hình chính

| Route | Vai trò / Chức năng |
|---|---|
| / | Landing page |
| /login | Đăng nhập |
| /forgot-password | Yêu cầu đặt lại mật khẩu |
| /reset-password | Đặt lại mật khẩu |
| /dashboard | Dashboard theo vai trò |
| /students | Danh sách học sinh |
| /students/[studentId] | Hồ sơ và bảng học tập của học sinh |
| /schedule | Lịch giảng dạy |
| /sessions | Xác nhận và quản lý buổi học |
| /tuition | Học phí theo kỳ |
| /tuition/[studentId]/[periodId] | Chi tiết học phí từng học sinh |
| /payments | Thanh toán và công nợ |
| /tasks | Sổ công việc |
| /pinboard | Góc ghi chú |
| /chat | Tin nhắn |
| /notifications | Thông báo |
| /reports | Báo cáo giảng dạy và tài chính |
| /settings | Cài đặt nghiệp vụ |
| /profile | Hồ sơ cá nhân |
| /profile/password | Đổi mật khẩu |
| /admin/users | Quản lý tài khoản |
| /admin/broadcast | Quản lý Popup Broadcast |
| /admin/mini-broadcast | Quản lý Mini Broadcast |
| /admin/feedback | Quản lý phản hồi |
| /admin/audit-logs | Nhật ký hoạt động |

<div align="center">
  <img src="ngoclinh_ui/images/landing-page.png" alt="Landing Page Ngọc Linh" width="90%">
</div>

Các ảnh trong README được chụp trực tiếp từ ứng dụng với dữ liệu minh họa và lưu tại `ngoclinh_ui/images/`.

---

<a id="auth"></a>
## 🔐 Xác thực & Phân quyền

Hệ thống phân biệt hai vai trò trong UserRole:

| Vai trò | Phạm vi |
|---|---|
| tutor | Quản lý dữ liệu giảng dạy, học sinh, học phí và không gian cá nhân thuộc tài khoản |
| admin | Quản lý tài khoản, broadcast, feedback, nhật ký hoạt động và dashboard quản trị |

JWT Auth Guard và Roles Guard được đăng ký toàn cục. Backend cung cấp đăng nhập, làm mới phiên, đăng xuất, đổi mật khẩu, quên mật khẩu và đặt lại mật khẩu. Refresh cookie dùng HttpOnly và SameSite=Lax; cấu hình triển khai cần xét domain và HTTPS.

| Endpoint sau /api/v1 | Phương thức |
|---|---|
| /auth/login | POST |
| /auth/refresh | POST |
| /auth/logout | POST |
| /auth/password/change | POST |
| /auth/password/forgot | POST |
| /auth/password/reset | POST |

Hệ thống lưu phiên xác thực, token khôi phục và dữ liệu giới hạn tần suất xác thực. Các API nghiệp vụ phải kiểm tra quyền của tài khoản đang đăng nhập; dữ liệu gia sư không được lấy bằng cách thay ID tùy ý trên frontend.

<div align="center">
  <img src="ngoclinh_ui/images/login.png" alt="Màn hình đăng nhập" width="48%">
  <img src="ngoclinh_ui/images/forgot-password.png" alt="Khôi phục mật khẩu" width="48%">
</div>

---

<a id="dashboard"></a>
## 📊 Dashboard

Dashboard tổng hợp dữ liệu phục vụ việc quản lý trong ngày và theo tháng. Đối với Tutor, giao diện sử dụng dữ liệu từ tổng quan giảng dạy, tài chính và công việc; Admin có dashboard riêng theo vai trò.

| Chỉ số / khu vực | Ý nghĩa |
|---|---|
| Học sinh đang học | Số học sinh đang hoạt động |
| Buổi đã dạy | Số buổi có kết quả TAUGHT |
| Buổi chưa xác nhận | Số buổi PENDING cần xử lý |
| Học phí dự kiến | Tổng phí dự kiến theo kỳ |
| Học phí đã chốt | Giá trị bảng phí đã hoàn tất |
| Công nợ còn lại | Số tiền còn phải thu |
| Lịch sắp tới | Danh sách buổi học gần nhất |
| Công việc | Các việc cần theo dõi |

Dashboard không tự xác nhận đã dạy hoặc đã thu tiền. Dữ liệu hiển thị được tổng hợp từ các module nghiệp vụ; dự kiến, đã chốt và thực thu là các khái niệm khác nhau.

<div align="center">
  <img src="ngoclinh_ui/images/dashboard-teaching.png" alt="Dashboard — tổng quan giảng dạy" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/dashboard-finance.png" alt="Dashboard — tổng quan tài chính" width="90%">
</div>

---

<a id="students"></a>
## 🎓 Quản lý học sinh

### Hồ sơ học sinh

Gia sư quản lý danh sách học sinh thuộc tài khoản của mình: họ tên, ảnh đại diện, lớp, môn học, ngày bắt đầu, ghi chú, điện thoại/email học sinh và thông tin liên hệ phụ huynh.

Hệ thống hỗ trợ tra cứu, kiểm tra trùng, tạo/sửa hồ sơ và xem lịch sử trạng thái. Trạng thái tại một ngày cụ thể được xác định từ lịch sử thay đổi có hiệu lực; việc tạm nghỉ hoặc ngừng học không làm mất dữ liệu buổi học và công nợ trước đó.

<div align="center">
  <img src="ngoclinh_ui/images/students.png" alt="Danh sách học sinh" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/student-detail.png" alt="Chi tiết học sinh" width="48%">
  <img src="ngoclinh_ui/images/student-form.png" alt="Tạo và chỉnh sửa học sinh" width="48%">
</div>

### Mức phí theo ngày hiệu lực

Mỗi học sinh có thể có các mức học phí khác nhau theo từng giai đoạn. StudentsService cung cấp getEffectiveFeeForDate để tìm mức phí áp dụng tại ngày học, thay vì luôn sử dụng mức phí mới nhất.

Ví dụ minh họa:

| Thời gian hiệu lực | Phí mỗi buổi |
|---|---:|
| Từ 01/09 | 150.000 VND |
| Từ 01/11 | 180.000 VND |

Mức phí áp dụng phải căn cứ theo ngày nghiệp vụ và dữ liệu được lưu của từng buổi. Điều chỉnh mức phí không đồng nghĩa tự ghi đè bảng học phí đã chốt.

### Bảng học tập tháng

StudentsMonthlySheetService tổng hợp buổi học theo tháng, nội dung buổi học, ghi chú từng ngày, số buổi theo trạng thái, học phí, đã trả và còn nợ. Module có chức năng xuất Excel và gửi email cho phụ huynh khi SMTP và địa chỉ nhận được cấu hình.

<div align="center">
  <img src="ngoclinh_ui/images/student-monthly-sheet.png" alt="Bảng học tập theo tháng và ghi chú hằng ngày" width="90%">
</div>

---

<a id="schedule"></a>
## 📅 Quản lý lịch dạy

### Lịch mẫu và buổi học thực tế

| Đối tượng | Vai trò |
|---|---|
| RecurringSchedule | Khung lịch lặp theo tuần có phiên bản |
| Lesson | Buổi học cụ thể với thời gian, học sinh và mức phí |
| LessonHistory | Lưu thay đổi lịch, trạng thái, phí và ghi chú |
| ScheduleGenerationAttempt | Theo dõi kết quả từng lần sinh lịch |

LessonSource phân biệt RECURRING (từ lịch mẫu) và MANUAL (buổi phát sinh). Gia sư có thể tạo lịch cố định, xem trước và sinh lịch cho khoảng thời gian, thêm buổi thủ công, sửa, chuyển hoặc hủy lịch.

<div align="center">
  <img src="ngoclinh_ui/images/schedule-calendar.png" alt="Lịch giảng dạy" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/recurring-schedule.png" alt="Lịch học cố định theo tuần" width="48%">
  <img src="ngoclinh_ui/images/schedule-generate.png" alt="Xem trước và sinh lịch học" width="48%">
</div>

### Sinh lịch và xử lý xung đột

```mermaid
flowchart TD
    A["Thiết lập lịch mẫu"] --> B["Chọn khoảng thời gian"]
    B --> C["Xem trước các buổi dự kiến"]
    C --> D{"Có xung đột hoặc đã tồn tại?"}
    D -->|Có| E["Ghi nhận conflict / skipped"]
    D -->|Không| F["Tạo buổi học hợp lệ"]
    F --> G["Ghi kết quả sinh lịch"]
    E --> G
```

| Kết quả sinh lịch | Ý nghĩa |
|---|---|
| CREATED | Đã tạo buổi học |
| SKIPPED | Bỏ qua theo quy tắc sinh lịch |
| CONFLICT | Có xung đột |
| FAILED | Xử lý thất bại |

### Chuyển lịch và hủy buổi

Chuyển lịch cập nhật buổi hiện hữu thay vì coi là một buổi độc lập mới. Backend kiểm tra quyền sở hữu, khoảng thời gian, lịch xung đột và trạng thái trước khi lưu. Các thao tác thay đổi buổi sử dụng transaction và pessimistic write lock theo nhánh triển khai; lịch sử giúp truy vết.

<div align="center">
  <img src="ngoclinh_ui/images/lesson-reschedule.png" alt="Chuyển lịch và kiểm tra xung đột" width="90%">
</div>

---

<a id="sessions"></a>
## ✅ Quản lý buổi học

Sau khi buổi học diễn ra, gia sư xác nhận kết quả hoặc xử lý các thay đổi cần thiết. Hệ thống không tự đánh dấu đã dạy chỉ vì đã qua giờ học.

| Trạng thái | Ý nghĩa | Phí mặc định khi xác nhận |
|---|---|---|
| PENDING | Chưa xác nhận | Chưa có kết quả cuối |
| TAUGHT | Đã dạy | Mức phí áp dụng của buổi |
| ABSENT | Nghỉ học | 0 VND |
| CANCELLED | Đã hủy | 0 VND |

FeeSource phân biệt DEFAULT và OVERRIDE. Với điều chỉnh phí được hỗ trợ, giá trị ghi nhận có thể khác mức phí mặc định; không thể điều chỉnh phí cho buổi đã hủy.

<div align="center">
  <img src="ngoclinh_ui/images/sessions.png" alt="Danh sách buổi học và xác nhận" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/session-confirm.png" alt="Xác nhận kết quả buổi học" width="48%">
  <img src="ngoclinh_ui/images/session-detail.png" alt="Nội dung giảng dạy và điều chỉnh phí" width="48%">
</div>

### Luồng xử lý

```mermaid
flowchart TD
    A["Buổi học PENDING"] --> B{"Gia sư xác nhận kết quả"}
    B -->|Đã dạy| C["TAUGHT"]
    B -->|Nghỉ| D["ABSENT"]
    A -->|Hủy lịch| E["CANCELLED"]
    C --> F["Ghi nhận học phí áp dụng"]
    D --> G["Phí mặc định bằng 0"]
    E --> G
    F --> H["Cập nhật lịch sử"]
    G --> H
```

SessionsService cung cấp xem trước điều chỉnh trạng thái và phí, cập nhật nội dung buổi học và ghi lịch sử. Kiểm tra kỳ học phí đã đóng giúp tránh chỉnh sửa trực tiếp dữ liệu thuộc bảng phí đã chốt; các điều chỉnh sau chốt được xử lý bằng nghiệp vụ học phí tương ứng.

---

<a id="tuition"></a>
## 💰 Quản lý học phí

### Tổng hợp học phí theo kỳ

Mỗi học sinh có bảng học phí theo kỳ. Hệ thống tổng hợp buổi học, mức phí ghi nhận và các khoản điều chỉnh; phân biệt dữ liệu dự kiến với số tiền đã chốt.

| Thành phần | Ý nghĩa |
|---|---|
| BillingPeriod | Kỳ học phí |
| TuitionStatement | Bảng phí của học sinh trong kỳ |
| TuitionAdjustment | Khoản cộng hoặc giảm học phí |
| TuitionStatementVersion | Phiên bản bảng học phí |
| TuitionStatementItem | Chi tiết buổi, điều chỉnh hoặc correction |

<div align="center">
  <img src="ngoclinh_ui/images/tuition.png" alt="Tổng hợp học phí theo tháng" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/tuition-detail.png" alt="Chi tiết học phí học sinh" width="48%">
  <img src="ngoclinh_ui/images/tuition-adjustment.png" alt="Khoản cộng và giảm học phí" width="48%">
</div>

### Công thức học phí

```text
Học phí phát sinh = Tổng phí các buổi được tính trong kỳ
Điều chỉnh ròng = Tổng khoản cộng (ADD) - Tổng khoản giảm (DISCOUNT)
Phải thu = Học phí phát sinh + Điều chỉnh ròng
```

Backend kiểm tra tổng phí không âm. Danh sách dự kiến có thể hiển thị giá trị chặn dưới ở 0; luồng preview/chốt kiểm tra tổng thực tế và báo lỗi khi không hợp lệ.

Ví dụ minh họa một học sinh có 8 buổi được tính phí, mỗi buổi 150.000 VND, cộng 100.000 VND và giảm 50.000 VND:

| Thành phần | Số tiền |
|---|---:|
| Học phí phát sinh | 1.200.000 VND |
| Khoản cộng | +100.000 VND |
| Khoản giảm | -50.000 VND |
| Tổng phải thu | 1.250.000 VND |

### Xem trước, xác nhận và chốt

```mermaid
flowchart TD
    A["Tổng hợp dữ liệu theo kỳ"] --> B["Bảng phí DRAFT"]
    B --> C["Điều chỉnh cộng / giảm"]
    C --> D["Preview và tạo preview token"]
    D --> E{"Dữ liệu hợp lệ và token còn khớp?"}
    E -->|Không| F["Báo lỗi và xem trước lại"]
    F --> D
    E -->|Có| G["Transaction chốt học phí"]
    G --> H["FINALIZED và lưu snapshot"]
    H --> I["Theo dõi khoản phải thu"]
```

<div align="center">
  <img src="ngoclinh_ui/images/tuition-preview.png" alt="Xem trước và chốt bảng học phí" width="90%">
</div>

TuitionService kiểm tra các buổi PENDING, tổng phí, quyền sở hữu và preview_token trước khi chốt. Nếu dữ liệu thay đổi, hệ thống yêu cầu xem trước lại. Khi chốt, service dùng transaction và khóa bản ghi để lưu snapshot thông tin học sinh, giáo viên, buổi học và giá trị học phí.

| Trạng thái | Mô tả |
|---|---|
| DRAFT | Chưa chốt; có thể cập nhật dữ liệu và điều chỉnh hợp lệ |
| FINALIZED | Đã chốt; số liệu dựa trên phiên bản đã lưu |

### Điều chỉnh sau chốt

Backend có previewCorrection và createCorrection để quản lý bản điều chỉnh bằng phiên bản. Quy trình lưu phiên bản mới dựa trên snapshot trước đó và kiểm tra token, thay vì sửa mất dữ liệu cũ. Hệ thống còn cung cấp tra cứu phiên bản và xuất bảng học phí theo chức năng hiện có.

---

<a id="payments"></a>
## 💳 Thanh toán & Công nợ

### Ghi nhận tiền thực nhận

Gia sư ghi nhận khoản tiền đã nhận từ học sinh hoặc phụ huynh và phân bổ vào bảng học phí đã chốt. Hệ thống không thực hiện giao dịch ngân hàng hoặc tự xác nhận tiền đã về tài khoản.

| PaymentMethod | Ý nghĩa |
|---|---|
| CASH | Tiền mặt |
| BANK_TRANSFER | Chuyển khoản |
| OTHER | Phương thức khác |

<div align="center">
  <img src="ngoclinh_ui/images/payments.png" alt="Thanh toán và công nợ" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/payment-create.png" alt="Ghi nhận và phân bổ thanh toán" width="48%">
  <img src="ngoclinh_ui/images/debt-detail.png" alt="Chi tiết công nợ" width="48%">
</div>

### Tính số tiền còn nợ

```text
Đã trả = Tổng phân bổ thanh toán hợp lệ của bảng học phí
Còn nợ = max(0, Tổng phải thu - Đã trả)
Quá hạn = Còn nợ > 0 và ngày đến hạn đã qua
```

| DebtPaymentStatus | Điều kiện |
|---|---|
| UNPAID | Chưa thanh toán |
| PARTIAL | Đã trả một phần |
| PAID | Đã thanh toán đủ |

Quá hạn là cờ theo dõi bổ sung, không phải một phương thức thanh toán. Ví dụ phải thu 2.000.000 VND, đã nhận 1.200.000 VND thì còn nợ 800.000 VND, tương ứng thanh toán một phần.

### Phân bổ thanh toán

```mermaid
flowchart TD
    A["Nhập số tiền thực nhận"] --> B["Chọn bảng học phí đã chốt"]
    B --> C["Phân bổ theo từng khoản nợ"]
    C --> D{"Tổng phân bổ khớp và không vượt nợ?"}
    D -->|Không| E["Thông báo dữ liệu không hợp lệ"]
    E --> C
    D -->|Có| F["Xem trước kết quả"]
    F --> G["Lưu Payment và PaymentAllocation"]
    G --> H["Cập nhật số đã trả / còn nợ"]
```

Backend từ chối phân bổ trùng cùng một bảng phí, sai học sinh, bảng chưa chốt, tổng phân bổ không bằng khoản nhận hoặc phân bổ vượt nợ. Tạo, cập nhật và hủy thanh toán sử dụng transaction theo nghiệp vụ; lịch sử ghi nhận CREATE, UPDATE, VOID.

PaymentStatus phân biệt ACTIVE và VOID. Việc hủy bản ghi thanh toán trong hệ thống là điều chỉnh sổ theo dõi, không phải hoàn tiền tự động qua ngân hàng.

---

<a id="tasks"></a>
## 📝 Sổ công việc

Sổ công việc mở rộng Ngọc Linh thành không gian quản lý cá nhân, cho phép theo dõi công việc giảng dạy, học phí, học tập và việc riêng.

| Thuộc tính | Giá trị |
|---|---|
| TaskStatus | TODO, IN_PROGRESS, DONE, PAUSED, CANCELLED |
| TaskPriority | URGENT, HIGH, MEDIUM, LOW |
| TaskCategory | TEACHING, TUITION, LEARNING, PERSONAL, OTHER |
| TaskDueKind | NONE, DATE, DATETIME |
| TaskReminderKind | BEFORE_DUE, AT |

Gia sư có thể tạo công việc, quản lý checklist, hạn hoàn thành, nhắc nhở, ưu tiên và xem lịch sử.

<div align="center">
  <img src="ngoclinh_ui/images/tasks.png" alt="Sổ công việc" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/task-form.png" alt="Tạo công việc" width="48%">
  <img src="ngoclinh_ui/images/task-detail.png" alt="Checklist, deadline và trạng thái" width="48%">
</div>

### Vòng đời công việc

```mermaid
stateDiagram-v2
    [*] --> TODO
    TODO --> IN_PROGRESS
    TODO --> DONE
    TODO --> PAUSED
    TODO --> CANCELLED
    IN_PROGRESS --> DONE
    IN_PROGRESS --> PAUSED
    IN_PROGRESS --> CANCELLED
    PAUSED --> TODO
    PAUSED --> IN_PROGRESS
    PAUSED --> CANCELLED
    DONE --> TODO
    DONE --> IN_PROGRESS
```

Các chuyển trạng thái trên phản ánh TASK_TRANSITIONS trong backend; CANCELLED không có chuyển trạng thái tiếp theo trong bảng quy tắc hiện tại. TODO và IN_PROGRESS là các trạng thái công việc hoạt động.

TaskRemindersService kiểm tra nhắc đến hạn mỗi phút. Khi xử lý, service khóa task trước reminder để nhất quán với các thao tác cập nhật công việc và giảm nguy cơ đảo thứ tự khóa.

---

<a id="pinboard"></a>
## 📌 Góc ghi chú Pinboard

Pinboard là không gian ghi chú sáng tạo của Ngọc Linh, cho phép người dùng quản lý nhiều bảng và bố trí các đối tượng trên mặt bảng.

<div align="center">
  <img src="ngoclinh_ui/images/pinboard.png" alt="Tổng quan góc ghi chú Pinboard" width="90%">
</div>

### Các đối tượng hỗ trợ

| Nhóm | Loại đối tượng khai báo trong DTO |
|---|---|
| Ghi chú và danh sách | note, list |
| Hình ảnh và thư | photo, envelope |
| Lịch và sự kiện | calendar, event |
| Trang trí | botanical, stamp, string |
| Âm thanh và nghệ thuật | music, art |
| Mục tiêu và thói quen | goal, quote, habit |
| Nhắc nhở | reminder |
| Liên kết nghiệp vụ | student_note, session_pin, debt_pin, task_pin |

Các đối tượng có định danh, tọa độ, kích thước và dữ liệu tương ứng. Bảng còn lưu nét vẽ và kết nối giữa các đối tượng theo cấu trúc DTO. Pinboard hỗ trợ tạo, đổi tên, xóa và lưu nhiều bảng theo người dùng.

<div align="center">
  <img src="ngoclinh_ui/images/pinboard-elements.png" alt="Đối tượng ghi chú và trang trí" width="48%">
  <img src="ngoclinh_ui/images/pinboard-reminder.png" alt="Ghim nghiệp vụ hoặc nhắc nhở" width="48%">
</div>

### Lưu dữ liệu và đồng bộ phiên bản

PinboardService lưu snapshot bảng trong PostgreSQL, kiểm tra phiên bản khi cập nhật và trả lỗi PINBOARD_VERSION_CONFLICT nếu dữ liệu đã thay đổi. API giới hạn kích thước snapshot; mã bootstrap dành giới hạn body 8 MB cho endpoint Pinboard, với tối đa 150 đối tượng theo chú thích triển khai.

Ảnh và âm thanh được upload riêng thông qua storage service; API media chuyên biệt yêu cầu Cloudinary. Service có xử lý xóa ảnh không còn được sử dụng theo nghiệp vụ.

Các đối tượng reminder được kiểm tra mỗi phút và tạo thông báo in-app khi đến hạn. Các ghim học sinh, buổi học, nợ và task giúp liên kết góc ghi chú với dữ liệu nghiệp vụ; không thay thế màn hình quản lý chính.

---

<a id="notifications"></a>
## 🔔 Hệ thống nhắc nhở

Backend dùng Nest Schedule để kiểm tra nhắc nhở theo định kỳ. Gia sư cấu hình nhắc lịch dạy, xác nhận buổi, học phí và công nợ; Tasks và Pinboard có scheduler riêng cho nhắc nhở tương ứng.

| Loại | Nội dung | Màn hình liên quan |
|---|---|---|
| BEFORE_LESSON | Nhắc trước giờ giảng dạy | /schedule |
| CONFIRM_LESSON | Nhắc xác nhận buổi học | /sessions |
| BILLING | Nhắc tổng hợp học phí | /tuition |
| DEBT | Nhắc khoản còn nợ | /payments |
| TASK_REMINDER | Nhắc công việc | /tasks |
| PINBOARD_REMINDER | Nhắc từ bảng ghi chú | Pinboard |

```mermaid
flowchart TD
    A["Nest Schedule - mỗi phút"] --> B["Đọc cài đặt và dữ liệu đến hạn"]
    B --> C{"Có nhắc hợp lệ?"}
    C -->|Không| D["Kết thúc lượt kiểm tra"]
    C -->|Có| E["Tạo hoặc cập nhật thông báo in-app"]
    E --> F["Trung tâm thông báo"]
    F --> G["Gia sư mở chức năng liên quan"]
```

NotificationsService cung cấp danh sách thông báo, số chưa đọc, chi tiết và đánh dấu từng thông báo hoặc tất cả đã đọc. Đánh dấu đã đọc không đồng nghĩa xác nhận buổi học hay ghi nhận thanh toán.

<div align="center">
  <img src="ngoclinh_ui/images/notifications.png" alt="Trung tâm thông báo" width="48%">
  <img src="ngoclinh_ui/images/reminder-settings.png" alt="Cài đặt nhắc nhở" width="48%">
</div>

---

<a id="chat"></a>
## 💬 Chat & Realtime

Hệ thống có REST API hội thoại và Socket.IO Gateway cho trao đổi tin nhắn giữa các tài khoản được hỗ trợ. Client có thể xem hội thoại, gửi nội dung, tải tệp đính kèm, xem số tin chưa đọc và trạng thái đọc.

### Các sự kiện Socket.IO

Namespace: /chat.

| Sự kiện | Hướng | Vai trò |
|---|---|---|
| chat:send | Client → Server | Gửi tin nhắn |
| chat:read | Client → Server | Đánh dấu đã đọc |
| chat:typing | Client ↔ Server | Trạng thái đang nhập |
| chat:message | Server → Client | Tin nhắn mới |
| chat:read_receipt | Server → Client | Thông báo trạng thái đọc |
| presence:update | Server → Client | Cập nhật hiện diện |
| account:locked | Server → Client | Thông báo tài khoản bị khóa |

### Luồng gửi tin nhắn

```mermaid
sequenceDiagram
    participant A as Sender
    participant G as Chat Gateway / API
    participant S as Chat Service
    participant D as PostgreSQL
    participant B as Recipient
    A->>G: Gửi nội dung tin nhắn
    G->>S: Xác thực và xử lý
    S->>D: Lưu dữ liệu hội thoại
    D-->>S: Kết quả
    S-->>G: Tin nhắn đã lưu
    G-->>A: chat:message
    G-->>B: chat:message
    B->>G: Đánh dấu đã đọc
    G-->>A: chat:read_receipt
```

Gateway xác thực kết nối, sử dụng room theo người dùng và phát sự kiện tới các tài khoản liên quan. Sơ đồ mô tả luồng nghiệp vụ tổng quát; frontend cũng có các API REST tương ứng để gửi, xem và đánh dấu đã đọc.

<div align="center">
  <img src="ngoclinh_ui/images/chat.png" alt="Danh sách hội thoại" width="48%">
  <img src="ngoclinh_ui/images/chat-detail.png" alt="Chi tiết hội thoại và tin nhắn" width="48%">
</div>

---

<a id="reports-settings"></a>
## 📈 Báo cáo & Cài đặt

### Báo cáo giảng dạy và tài chính

ReportsView tổng hợp dữ liệu theo bộ lọc, thời gian và học sinh, với các nhóm giảng dạy, học phí phát sinh và thực thu.

| Báo cáo | Dữ liệu |
|---|---|
| Giảng dạy | Số buổi theo trạng thái và danh sách buổi học |
| Học phí phát sinh | Giá trị phí phát sinh theo dữ liệu buổi học |
| Thực thu | Tiền thực nhận và phân loại phương thức thanh toán |
| Công nợ | Phải thu, đã thanh toán, còn nợ trong module Payments |

<div align="center">
  <img src="ngoclinh_ui/images/report-lessons.png" alt="Báo cáo giảng dạy" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/report-tuition.png" alt="Báo cáo học phí phát sinh" width="48%">
  <img src="ngoclinh_ui/images/report-income.png" alt="Báo cáo thực thu" width="48%">
</div>

Học phí phát sinh, bảng đã chốt và tiền đã nhận cần được theo dõi riêng. Không coi học phí dự kiến là doanh thu tiền mặt đã nhận.

### Hồ sơ và cài đặt

Người dùng quản lý hồ sơ, đổi mật khẩu và các cài đặt nghiệp vụ. Settings module cung cấp cấu hình nhắc nhở, cấu hình kỳ học phí và mẫu học phí. Các thiết lập được lưu theo người dùng và áp dụng cho nghiệp vụ tương ứng.

<div align="center">
  <img src="ngoclinh_ui/images/profile.png" alt="Hồ sơ cá nhân" width="48%">
  <img src="ngoclinh_ui/images/settings.png" alt="Cài đặt hệ thống" width="48%">
</div>

---

<a id="admin"></a>
## 🛡️ Bảng quản trị

Admin sử dụng dashboard theo vai trò và các trang quản trị riêng để quản lý tài khoản, thông báo, phản hồi và hoạt động hệ thống.

| Route | Chức năng |
|---|---|
| /dashboard | Dashboard dành cho Admin |
| /admin/users | Quản lý tài khoản, vai trò, thông tin xác thực và trạng thái |
| /admin/broadcast | Gửi và quản lý thông báo Popup |
| /admin/mini-broadcast | Gửi và quản lý thông báo dạng chữ chạy |
| /admin/feedback | Tiếp nhận, tra cứu và cập nhật phản hồi |
| /admin/audit-logs | Tra cứu nhật ký hoạt động |

### Quản lý tài khoản

Admin có thể thực hiện thao tác quản lý tài khoản được backend cung cấp, bao gồm cập nhật vai trò, trạng thái và thông tin xác thực. Gateway có sự kiện account:locked để thông báo khi tài khoản bị khóa.

<div align="center">
  <img src="ngoclinh_ui/images/admin-users.png" alt="Quản lý tài khoản" width="90%">
</div>

### Broadcast

BroadcastsService hỗ trợ chọn đối tượng Tutor, tạo thông báo, xem lịch sử, cập nhật/gửi lại, bật/tắt và ghi nhận xác nhận của người nhận.

| Kiểu | Hiển thị |
|---|---|
| POPUP | Thông báo dạng popup |
| MINI_MARQUEE | Thông báo nhỏ dạng chữ chạy |

<div align="center">
  <img src="ngoclinh_ui/images/admin-broadcast.png" alt="Quản lý Popup Broadcast" width="48%">
  <img src="ngoclinh_ui/images/admin-mini-broadcast.png" alt="Quản lý Mini Broadcast" width="48%">
</div>

### Feedback và nhật ký hoạt động

Feedback module cho phép gửi phản hồi và hỗ trợ Admin tra cứu chi tiết, cập nhật xử lý. Audit module cung cấp nhật ký hoạt động để theo dõi các thao tác được ghi nhận.

<div align="center">
  <img src="ngoclinh_ui/images/feedback-form.png" alt="Gửi góp ý và phản hồi" width="90%">
</div>
<div align="center">
  <img src="ngoclinh_ui/images/admin-feedback.png" alt="Quản lý feedback" width="48%">
  <img src="ngoclinh_ui/images/admin-audit-logs.png" alt="Nhật ký hoạt động" width="48%">
</div>

---

<div align="center">

Made by **NHAT HUY**

</div>
