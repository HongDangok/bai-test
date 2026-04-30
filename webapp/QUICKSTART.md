# 🚀 Quick Start Guide

## ⏱️ 5 Phút Để Chạy Project

### Step 1: Cài Dependencies 

```bash
cd webapp
npm install
```

### Step 2: Setup Database 

```bash
# Tạo PostgreSQL database
psql -U postgres -c "CREATE DATABASE kho_management;"

# Copy environment file
cp .env.example .env

# Edit .env nếu cần (default thường OK)
```

### Step 3: Khởi Tạo Schema 

```bash
npm run build
npm run migrate
```

### Step 4: Chạy Server 

```bash
npm run dev
```

**Server sẽ chạy tại: http://localhost:3000**

### Step 5: Test API 

```bash
# Health check
curl http://localhost:3000/health

# Tạo sản phẩm
curl -X POST http://localhost:3000/api/v1/san-pham \
  -H "Content-Type: application/json" \
  -d '{
    "ma_sp": "SP001",
    "ten_sp": "Test Product",
    "gia_nhap": 100000
  }'

# Xem danh sách sản phẩm
curl http://localhost:3000/api/v1/san-pham

# Tạo kho
curl -X POST http://localhost:3000/api/v1/kho \
  -H "Content-Type: application/json" \
  -d '{
    "ten_kho": "Kho Chính",
    "dia_chi": "123 Lê Lợi, Q1"
  }'

# Xem danh sách kho
curl http://localhost:3000/api/v1/kho
```

---

## 📖 Docs Chính

| Doc                                            | Mục Đích                 |
| ---------------------------------------------- | ------------------------ |
| [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) | 📡 Toàn bộ API endpoints |
| [TESTING.md](./TESTING.md)                     | 🧪 Hướng dẫn testing     |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)     | 📊 Tóm tắt dự án         |
| [README.md](./README.md)                       | 📚 Setup & installation  |

---

## 🎯 Typical Workflow

### 1️⃣ Tạo Sản Phẩm

```bash
POST /api/v1/san-pham
{
  "ma_sp": "SP001",
  "ten_sp": "Laptop Dell",
  "gia_nhap": 15000000
}
```

**Response:** Product ID trong `data.id`

### 2️⃣ Tạo Phiếu Nhập

```bash
POST /api/v1/phieu-nhap
{
  "ma_phieu": "PN001",
  "kho_id": "550e8400-e29b-41d4-a716-446655440001",
  "ngay_nhap": "2026-04-23",
  "nguoi_tao": "Trần A",
  "chi_tiet": [{
    "san_pham_id": "<PRODUCT_ID>",
    "so_luong_theo_chung_tu": 10,
    "so_luong_thuc_nhap": 10,
    "gia_nhap": 15000000
  }]
}
```

### 3️⃣ Xem Chi Tiết Phiếu

```bash
GET /api/v1/phieu-nhap/<PHIEU_ID>
```

### 4️⃣ Xóa Phiếu (nếu cần)

```bash
DELETE /api/v1/phieu-nhap/<PHIEU_ID>
```

### 5️⃣ Cập nhật Phiếu (nếu cần)

```bash
PUT /api/v1/phieu-nhap/<PHIEU_ID>
```

---

## 📦 Các Script Hữu Ích

```bash
npm run dev              # Dev server (auto-reload)
npm run build           # Build TypeScript
npm run start           # Production server
npm test               # Run tests once
npm run test:watch     # Run tests + watch
npm test -- --coverage # Test coverage report
npm run lint           # ESLint
npm run migrate        # Database migrations
```

---

## 🧪 Chạy Một Test Nhanh

```bash
npm test -- tests/unit/sanPhamRepository.test.ts
```

---

## 🆘 Lỗi Thường Gặp

### Error: `ECONNREFUSED` (PostgreSQL không chạy)

```bash
# Khởi động PostgreSQL
pg_ctl -D "C:\Program Files\PostgreSQL\data" start

# Hoặc trên Mac
brew services start postgresql
```

### Error: Database không tồn tại

```bash
psql -U postgres -c "CREATE DATABASE kho_management;"
```

### Error: Port 3000 đã dùng

```bash
# Thay đổi PORT trong .env
PORT=3001
```

---

## 📞 Cần Giúp?

1. Xem [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - API details
2. Xem [TESTING.md](./TESTING.md) - Testing guide
3. Xem [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Architecture

---

**💡 Tip:** Dùng Postman để test API dễ hơn. Import `API.yaml` vào Postman!