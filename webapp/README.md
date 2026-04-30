# Kho Management System

Hệ thống quản lý tồn kho VIMES - một ứng dụng web Node.js/TypeScript để quản lý kho hàng, phiếu nhập và sản phẩm.

## Mục lục

- [Tính năng](#tính-năng)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cài đặt](#cài-đặt)
- [Cấu hình](#cấu-hình)
- [Chạy ứng dụng](#chạy-ứng-dụng)
- [Kiểm thử](#kiểm-thử)
- [API Documentation](#api-documentation)
- [Docker](#docker)
- [Scripts](#scripts)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Đóng góp](#đóng-góp)
- [Giấy phép](#giấy-phép)

## Tính năng

- Quản lý kho hàng (Kho)
- Quản lý phiếu nhập (PhieuNhap)
- Quản lý sản phẩm (SanPham)
- API RESTful
- Cơ sở dữ liệu PostgreSQL
- Validation dữ liệu với Joi
- Unit tests với Jest
- TypeScript support

## Công nghệ sử dụng

- **Backend**: Node.js, Express.js, TypeScript
- **Database**: PostgreSQL
- **ORM/Query Builder**: pg (node-postgres)
- **Validation**: Joi
- **Testing**: Jest, ts-jest
- **Linting**: ESLint, @typescript-eslint
- **Containerization**: Docker
- **Development**: ts-node, nodemon (via ts-node)

## Yêu cầu hệ thống

- Node.js >= 16.0.0
- PostgreSQL >= 12.0
- npm hoặc yarn

## Cài đặt

1. Clone repository:
   ```bash
   git clone https://github.com/HongDangok/baitestphieunhapkho.git
   cd baitestphieunhapkho/webapp
   ```

2. Cài đặt dependencies:
   ```bash
   npm install
   ```

3. Cài đặt và cấu hình PostgreSQL:
   - Cài đặt PostgreSQL từ [postgresql.org](https://www.postgresql.org/download/)
   - Tạo database `kho_management`
   - Tạo user `postgres` với password `hongdang2@` (hoặc cấu hình theo .env)

   Hoặc sử dụng Docker:
   ```bash
   docker run --name postgres-kho -e POSTGRES_PASSWORD=hongdang2@ -e POSTGRES_DB=kho_management -p 5432:5432 -d postgres
   ```

## Cấu hình

1. Sao chép file cấu hình môi trường:
   ```bash
   cp .env.example .env
   ```

2. Chỉnh sửa `.env` theo nhu cầu:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=hongdang2@
   DB_NAME=kho_management

   PORT=3000
   NODE_ENV=development

   API_PREFIX=/api/v1
   ```

## Chạy ứng dụng

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm run build
npm start
```

Ứng dụng sẽ chạy trên `http://localhost:3000`

## Kiểm thử

Chạy unit tests:
```bash
npm test
```

Chạy tests với watch mode:
```bash
npm run test:watch
```

## API Documentation

Xem chi tiết API tại [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

Base URL: `http://localhost:3000/api/v1`

Các endpoint chính:
- `GET /` - Health check
- `GET /health` - Health check
- Kho: `/kho`
- PhieuNhap: `/phieunhap`
- SanPham: `/sanpham`

## Docker

### Build image:
```bash
docker build -t khomanagementsystem .
```

### Chạy với Docker Compose:
```bash
# Production
docker-compose up

# Development với debug
docker-compose -f compose.debug.yaml up
```

## Scripts

- `npm run dev` - Chạy development server với ts-node
- `npm start` - Chạy production server
- `npm run build` - Build TypeScript thành JavaScript
- `npm test` - Chạy unit tests
- `npm run test:watch` - Chạy tests với watch mode
- `npm run lint` - Lint code với ESLint
- `npm run migrate` - Chạy migration scripts

## Cấu trúc dự án

```
webapp/
├── src/
│   ├── app.ts                 # Cấu hình Express app
│   ├── server.ts              # Entry point server
│   ├── config/                # Cấu hình ứng dụng
│   ├── controllers/           # Controllers xử lý request
│   ├── database/              # Kết nối và schema DB
│   ├── middleware/            # Middleware Express
│   ├── models/                # Models dữ liệu
│   ├── routes/                # Định tuyến API
│   └── tests/                 # Unit tests
├── scripts/                   # Scripts utility
├── public/                    # Static files
├── Dockerfile                 # Docker configuration
├── package.json               # Dependencies và scripts
├── tsconfig.json              # TypeScript configuration
├── jest.config.js             # Jest configuration
└── README.md                  # Documentation
```

## Đóng góp

1. Fork project
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## Giấy phép

MIT License - xem [LICENSE](LICENSE) file để biết thêm chi tiết.

## 🚀 Cài Đặt & Chạy

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Cấu hình environment

Tạo file `.env` từ file `.env.example`:

```bash
cp .env.example .env
```

Sửa các giá trị theo cơ sở dữ liệu của bạn:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=kho_management
PORT=3000
NODE_ENV=development
```

### 3. Khởi tạo cơ sở dữ liệu

```bash
# Tạo database
psql -U postgres -c "CREATE DATABASE kho_management;"

# Build TypeScript
npm run build

# Chạy migration (tạo schema + seed dữ liệu mẫu)
npm run migrate
```

### 4. Chạy development server

```bash
npm run dev
```

Server sẽ chạy tại: `http://localhost:3000`

## 📚 API Endpoints

### Phiếu Nhập Kho

#### Tạo phiếu nhập mới

```http
POST /api/v1/phieu-nhap
Content-Type: application/json

{
  "ma_phieu": "PN001",
  "kho_id": "uuid-of-kho",
  "ngay_nhap": "2026-04-23",
  "nguoi_tao": "Trần Anh",
  "ghi_chu": "Nhập từ nhà cung cấp ABC",
  "chi_tiet": [
    {
      "san_pham_id": "uuid-of-product",
      "so_luong_theo_chung_tu": 10,
      "so_luong_thuc_nhap": 10,
      "gia_nhap": 1000000
    }
  ]
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "Tạo phiếu nhập kho thành công",
  "data": {
    "id": "uuid",
    "ma_phieu": "PN001",
    "kho_id": "uuid",
    "ngay_nhap": "2026-04-23",
    "nguoi_tao": "Trần Anh",
    "tong_gia_tri": 10000000,
    "ghi_chu": "Nhập từ nhà cung cấp ABC",
    "created_at": "2026-04-23T...",
    "updated_at": "2026-04-23T..."
  }
}
```

#### Lấy chi tiết phiếu

```http
GET /api/v1/phieu-nhap/{id}
```

#### Lấy danh sách phiếu

```http
GET /api/v1/phieu-nhap?page=1&limit=10
```

#### Xóa phiếu

```http
DELETE /api/v1/phieu-nhap/{id}
```

### Sản Phẩm

#### Tạo sản phẩm mới

```http
POST /api/v1/san-pham
Content-Type: application/json

{
  "ma_sp": "SP001",
  "ten_sp": "Laptop Dell",
  "mo_ta": "Laptop Dell XPS 13",
  "gia_nhap": 15000000
}
```

#### Lấy danh sách sản phẩm

```http
GET /api/v1/san-pham?page=1&limit=50
```

#### Lấy chi tiết sản phẩm

```http
GET /api/v1/san-pham/{id}
```

## 🏗️ Cấu Trúc Dự Án

```
webapp/
├── src/
│   ├── config/           # Cấu hình ứng dụng
│   ├── database/         # Kết nối và schema database
│   ├── models/           # Data models và repositories
│   ├── controllers/      # Business logic
│   ├── routes/           # API routes
│   ├── middleware/       # Express middleware
│   ├── app.ts           # Express app
│   └── server.ts        # Server entry point
├── tests/               # Unit tests
├── migrations/          # Database migrations
├── package.json
├── tsconfig.json
├── jest.config.js
├── .env.example
└── README.md
```

## 🗄️ Cơ Sở Dữ Liệu

### Bảng `kho`

```sql
- id (UUID) - Primary Key
- ten_kho (VARCHAR) - Tên kho
- dia_chi (TEXT) - Địa chỉ
- created_at, updated_at
```

### Bảng `san_pham`

```sql
- id (UUID) - Primary Key
- ma_sp (VARCHAR) - Mã sản phẩm (unique)
- ten_sp (VARCHAR) - Tên sản phẩm
- mo_ta (TEXT) - Mô tả
- gia_nhap (DECIMAL) - Giá nhập
- created_at, updated_at
```

### Bảng `phieu_nhap_kho`

```sql
- id (UUID) - Primary Key
- ma_phieu (VARCHAR) - Mã phiếu (unique)
- kho_id (UUID) - Foreign Key → kho.id
- ngay_nhap (DATE) - Ngày nhập
- nguoi_tao (VARCHAR) - Người tạo
- tong_gia_tri (DECIMAL) - Tổng giá trị
- ghi_chu (TEXT) - Ghi chú
- created_at, updated_at
```

### Bảng `chi_tiet_nhap_kho`

```sql
- id (UUID) - Primary Key
- phieu_nhap_id (UUID) - Foreign Key → phieu_nhap_kho.id
- san_pham_id (UUID) - Foreign Key → san_pham.id
- so_luong_theo_chung_tu (INTEGER) - Số lượng ghi trên chứng từ
- so_luong_thuc_nhap (INTEGER) - Số lượng thực tế nhập vào kho
- gia_nhap (DECIMAL) - Giá nhập
- thanh_tien (DECIMAL) - Thành tiền (so_luong_thuc_nhap * gia_nhap)
- created_at, updated_at
```

## 🧪 Chạy Tests

```bash
npm test                 # Chạy một lần
npm run test:watch      # Watch mode
```

## 📦 Build cho Production

```bash
npm run build
npm start
```

## 🔧 Các Script

- `npm run dev` - Chạy development server (auto-reload với ts-node)
- `npm run build` - Compile TypeScript → JavaScript
- `npm start` - Chạy production server
- `npm test` - Chạy Jest tests
- `npm run lint` - Chạy ESLint
- `npm run migrate` - Chạy database migrations

## 📝 Ghi Chú

- Tất cả IDs sử dụng UUID v4
- Timestamps tự động được thêm (created_at, updated_at)
- Giá trị tiền tệ sử dụng DECIMAL(12,2)
- Tổng giá trị phiếu tự động được tính từ chi tiết

## 🐛 Debug

Để xem chi tiết lỗi, set `NODE_ENV=development` trong `.env`

## 📄 License

MIT
