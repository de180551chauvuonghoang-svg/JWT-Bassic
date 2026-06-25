# 🔐 Hướng Dẫn Cài Đặt & Chạy Ứng Dụng Quản Lý Phân Quyền (RBAC)
## *Nest.js & React.js Monorepo (SQLite & Prisma 7)*

---

Dự án này là một ứng dụng Monorepo hoàn chỉnh bao gồm **Backend (Nest.js)** và **Frontend (React.js)** tích hợp hệ thống phân quyền dựa trên vai trò (Role-Based Access Control - RBAC). Tài liệu này hướng dẫn chi tiết từ việc thiết lập môi trường, cấu hình cơ sở dữ liệu, chạy migrations, gieo dữ liệu mẫu (seeding) và khởi chạy cả hai dự án.

---

## 🏗️ Cấu Trúc Dự Án (Folder Structure)

Dự án được tổ chức dưới dạng Monorepo đơn giản với cấu trúc như sau:

```text
Nest-React/
├── backend/            # Mã nguồn Nest.js (REST API, Prisma, SQLite)
│   ├── prisma/         # Schema, Migrations và Seed script
│   └── src/            # Logic nghiệp vụ Backend
├── frontend/           # Mã nguồn React.js (Vite, TS, Tailwind/CSS Custom)
│   └── src/            # Logic UI & Router Guards
└── README.md           # Tài liệu hướng dẫn này
```

---

## ⚙️ Yêu Cầu Hệ Thống (Prerequisites)

Trước khi bắt đầu, hãy đảm bảo máy tính của bạn đã cài đặt các công cụ sau:
- **Node.js** (Khuyến nghị phiên bản LTS mới nhất, từ v18 trở lên)
- **npm** (Đi kèm với Node.js) hoặc **yarn** / **pnpm**
- **Git** (Để nhân bản dự án)

---

## 🚀 Hướng Dẫn Cài Đặt Từng Bước (Step-by-Step Guide)

### BƯỚC 1: Cài đặt & Cấu hình Backend (Nest.js)

1. **Di chuyển vào thư mục backend:**
   ```bash
   cd backend
   ```

2. **Cài đặt các thư viện cần thiết:**
   ```bash
   npm install
   ```
   *Lưu ý: Nếu bạn đang dựng từ đầu, lệnh cài đặt đầy đủ các package là:*
   ```bash
   npm install @nestjs/config @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt class-validator class-transformer @nestjs/swagger @prisma/client @prisma/adapter-better-sqlite3 better-sqlite3
   npm install -D prisma @types/passport-jwt @types/bcrypt @types/passport @types/better-sqlite3
   ```

3. **Cấu hình biến môi trường (`.env`):**
   Tạo tệp `.env` tại thư mục gốc của `backend/` (nếu chưa có) và cấu hình các thông số sau:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="my-ultra-secure-jwt-secret-key-12345!"
   PORT=3000
   ```

4. **Khởi tạo và Di chuyển Cơ sở dữ liệu (Prisma Migrations):**
   Tạo cơ sở dữ liệu SQLite cục bộ và áp dụng các cấu trúc bảng (User table):
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Gieo Dữ Liệu Mẫu (Database Seeding):**
   Đưa các tài khoản thử nghiệm ban đầu (Admin và User thường) vào cơ sở dữ liệu:
   ```bash
   npx prisma db seed
   ```

6. **Khởi chạy Server Backend:**
   Chạy server ở chế độ phát triển (development mode) với tính năng tự động tải lại khi thay đổi code (hot-reload):
   ```bash
   npm run start:dev
   ```
   *Server backend sẽ chạy tại địa chỉ: **`http://localhost:3000`***
   *Tài liệu API Swagger được tự động sinh ra tại: **`http://localhost:3000/api/docs`***

---

### BƯỚC 2: Cài đặt & Cấu hình Frontend (React.js)

1. **Mở một cửa sổ Terminal mới** và di chuyển vào thư mục frontend:
   ```bash
   cd frontend
   ```

2. **Cài đặt các thư viện cần thiết:**
   ```bash
   npm install
   ```
   *Lưu ý: Nếu dựng mới, bạn cần cài đặt thêm thư viện router và kết nối API:*
   ```bash
   npm install react-router-dom axios
   ```

3. **Cấu hình biến môi trường (`.env`):**
   Tạo tệp `.env` tại thư mục gốc của `frontend/` để chỉ định địa chỉ API của Backend:
   ```env
   VITE_API_URL="http://localhost:3000/api"
   ```

4. **Khởi chạy Ứng dụng Frontend:**
   Chạy ứng dụng React bằng Vite:
   ```bash
   npm run dev
   ```
   *Giao diện người dùng sẽ chạy tại địa chỉ: **`http://localhost:5173`***

---

## 👥 Tài Khoản Thử Nghiệm (Test Credentials)

Sau khi chạy lệnh `npx prisma db seed`, hệ thống sẽ có sẵn 2 tài khoản chính để bạn kiểm thử cơ chế phân quyền (RBAC):

| Vai Trò (Role) | Email Đăng Nhập | Mật Khẩu | Quyền Hạn trong Dashboard |
| :--- | :--- | :--- | :--- |
| **👑 ADMIN** | `admin@example.com` | `admin123` | Toàn quyền xem Profile và Thực hiện các thao tác CRUD thành viên khác. |
| **👤 USER** | `user@example.com` | `user123` | Chỉ được phép xem thông tin Profile cá nhân, bị chặn các API quản lý và ẩn giao diện CRUD. |

---

## 🛡️ Luồng Hoạt Động & Cơ Chế Phân Quyền (RBAC Flow)

1. **Xác thực JWT (Authentication):**
   - Khi người dùng đăng nhập thành công qua Endpoint `/api/auth/login`, Backend sẽ trả về một chuỗi `access_token` (JWT Token).
   - React.js lưu token này vào `localStorage` và tự động gắn vào Header `Authorization: Bearer <token>` thông qua Axios Request Interceptor đối với mọi yêu cầu gửi lên API sau đó.

2. **Bảo vệ Routes ở Frontend (`ProtectedRoute`):**
   - `ProtectedRoute.tsx` kiểm tra sự tồn tại của token và thông tin người dùng trong `AuthContext`.
   - Nếu chưa đăng nhập, người dùng sẽ bị chuyển hướng về trang `/login`.

3. **Bảo vệ API ở Backend (RBAC Guards):**
   - Các API quản lý thành viên (chỉ dành cho Admin) được bảo vệ bởi tổ hợp Guard:
     ```typescript
     @UseGuards(JwtAuthGuard, RolesGuard)
     @Roles('ADMIN')
     ```
   - Nếu tài khoản có vai trò `USER` cố tình gửi yêu cầu trực tiếp đến các API này (ví dụ qua Postman), Backend sẽ chặn lại và trả về mã lỗi `403 Forbidden`.

---

## 🛠️ Một số lệnh hữu ích thường dùng

### Backend (Nest.js & Prisma)
* **Xem cơ sở dữ liệu trực quan bằng giao diện web (Prisma Studio):**
  ```bash
  npx prisma studio
  ```
  *(Truy cập `http://localhost:5555` để xem và chỉnh sửa dữ liệu thủ công)*
* **Xây dựng bản build production:**
  ```bash
  npm run build
  ```

### Frontend (React.js)
* **Xây dựng bản build tối ưu cho production:**
  ```bash
  npm run build
  ```
* **Xem trước bản build production:**
  ```bash
  npm run preview
  ```

---

*Chúc các bạn hoàn thành workshop thành công! Nếu gặp bất kỳ khó khăn nào trong quá trình cài đặt, vui lòng liên hệ ban tổ chức hoặc người hướng dẫn.*
