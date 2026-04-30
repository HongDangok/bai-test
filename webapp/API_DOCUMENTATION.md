# API Documentation - Hệ Thống Quản Lý Tồn Kho VIMES

## 📖 Mục Lục

- [Giới Thiệu](#giới-thiệu)
- [Cách Sử Dụng](#cách-sử-dụng)
- [Phiếu Nhập Kho API](#phiếu-nhập-kho-api)
- [Sản Phẩm API](#sản-phẩm-api)
- [Kho API](#kho-api)
- [Mã Lỗi](#mã-lỗi)
- [Ví Dụ Hoàn Chỉnh](#ví-dụ-hoàn-chỉnh)

---

## Giới Thiệu

### Base URL

```
http://localhost:3000/api/v1
```

### Content-Type

```
application/json
```

### Response Format

Tất cả responses đều theo format:

```json
{
  "success": true/false,
  "message": "Mô tả",
  "data": {...},
  "error": "Chi tiết lỗi (nếu có)"
}
```

---

## Cách Sử Dụng

### Health Check

Kiểm tra server có hoạt động không:

```bash
curl http://localhost:3000/health
```

**Response (200):**

```json
{
  "status": "OK",
  "timestamp": "2026-04-23T10:30:00.000Z"
}
```

---

## Phiếu Nhập Kho API

### 1. Tạo Phiếu Nhập Kho

**Endpoint:** `POST /phieu-nhap`

**Request:**

```json
{
  "ma_phieu": "PN001",
  "kho_id": "550e8400-e29b-41d4-a716-446655440001",
  "ngay_nhap": "2026-04-23",
  "nguoi_tao": "Trần Anh",
  "ghi_chu": "Nhập từ nhà cung cấp ABC",
  "chi_tiet": [
    {
      "san_pham_id": "550e8400-e29b-41d4-a716-446655440000",
      "so_luong_theo_chung_tu": 10,
      "so_luong_thuc_nhap": 9,
      "gia_nhap": 1000000
    },
    {
      "san_pham_id": "550e8400-e29b-41d4-a716-446655440001",
      "so_luong_theo_chung_tu": 5,
      "so_luong_thuc_nhap": 5,
      "gia_nhap": 1500000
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
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "ma_phieu": "PN001",
    "kho_id": "550e8400-e29b-41d4-a716-446655440001",
    "ngay_nhap": "2026-04-23",
    "nguoi_tao": "Trần Anh",
    "tong_gia_tri": 16500000,
    "ghi_chu": "Nhập từ nhà cung cấp ABC",
    "created_at": "2026-04-23T10:30:00.000Z",
    "updated_at": "2026-04-23T10:30:00.000Z"
  }
}
```

**Curl:**

```bash
curl -X POST http://localhost:3000/api/v1/phieu-nhap \
  -H "Content-Type: application/json" \
  -d '{
    "ma_phieu": "PN001",
    "kho_id": "550e8400-e29b-41d4-a716-446655440001",
    "ngay_nhap": "2026-04-23",
    "nguoi_tao": "Trần Anh",
    "chi_tiet": [{
      "san_pham_id": "550e8400-e29b-41d4-a716-446655440000",
      "so_luong_theo_chung_tu": 10,
      "so_luong_thuc_nhap": 9,
      "gia_nhap": 1000000
    }]
  }'
```

---

### 2. Lấy Danh Sách Phiếu Nhập

**Endpoint:** `GET /phieu-nhap`

**Query Parameters:**
| Tham số | Kiểu | Mặc định | Mô tả |
|---------|------|---------|-------|
| page | integer | 1 | Số trang |
| limit | integer | 10 | Số lượng / trang |

**Request:**

```bash
GET /phieu-nhap?page=1&limit=10
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "ma_phieu": "PN001",
      "kho_id": "550e8400-e29b-41d4-a716-446655440001",
      "ngay_nhap": "2026-04-23",
      "nguoi_tao": "Trần Anh",
      "tong_gia_tri": 17500000,
      "created_at": "2026-04-23T10:30:00.000Z",
      "updated_at": "2026-04-23T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "offset": 0
  }
}
```

**Curl:**

```bash
curl "http://localhost:3000/api/v1/phieu-nhap?page=1&limit=10"
```

---

### 3. Lấy Chi Tiết Phiếu Nhập

**Endpoint:** `GET /phieu-nhap/:id`

**Request:**

```bash
GET /phieu-nhap/550e8400-e29b-41d4-a716-446655440002
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "ma_phieu": "PN001",
    "kho_id": "550e8400-e29b-41d4-a716-446655440001",
    "ngay_nhap": "2026-04-23",
    "nguoi_tao": "Trần Anh",
    "tong_gia_tri": 16500000,
    "ghi_chu": "Nhập từ nhà cung cấp ABC",
    "created_at": "2026-04-23T10:30:00.000Z",
    "updated_at": "2026-04-23T10:30:00.000Z",
    "chi_tiet": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440003",
        "phieu_nhap_id": "550e8400-e29b-41d4-a716-446655440002",
        "san_pham_id": "550e8400-e29b-41d4-a716-446655440000",
        "so_luong_theo_chung_tu": 10,
        "so_luong_thuc_nhap": 9,
        "gia_nhap": 1000000,
        "thanh_tien": 9000000,
        "ten_sp": "Laptop Dell",
        "ma_sp": "SP001",
        "created_at": "2026-04-23T10:30:00.000Z",
        "updated_at": "2026-04-23T10:30:00.000Z"
      }
    ]
  }
}
```

**Curl:**

```bash
curl "http://localhost:3000/api/v1/phieu-nhap/550e8400-e29b-41d4-a716-446655440002"
```

---

### 4. Xóa Phiếu Nhập

**Endpoint:** `DELETE /phieu-nhap/:id`

**Request:**

```bash
DELETE /phieu-nhap/550e8400-e29b-41d4-a716-446655440002
```

**Response (200):**

```json
{
  "success": true,
  "message": "Xóa phiếu nhập kho thành công"
}
```

**Curl:**

```bash
curl -X DELETE http://localhost:3000/api/v1/phieu-nhap/550e8400-e29b-41d4-a716-446655440002
```

---

### 5. Cập Nhật Phiếu Nhập

**Endpoint:** `PUT /phieu-nhap/:id`

**Request:**

```json
{
  "ma_phieu": "PN001-UPDATED",
  "kho_id": "550e8400-e29b-41d4-a716-446655440001",
  "ngay_nhap": "2026-04-30",
  "nguoi_tao": "Trần Anh",
  "ghi_chu": "Điều chỉnh số lượng thực nhập",
  "chi_tiet": [
    {
      "san_pham_id": "550e8400-e29b-41d4-a716-446655440000",
      "so_luong_theo_chung_tu": 12,
      "so_luong_thuc_nhap": 11,
      "gia_nhap": 1000000
    }
  ]
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Cập nhật phiếu nhập kho thành công",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "ma_phieu": "PN001-UPDATED"
  }
}
```

---

## Sản Phẩm API

### 1. Tạo Sản Phẩm Mới

**Endpoint:** `POST /san-pham`

**Request:**

```json
{
  "ma_sp": "SP001",
  "ten_sp": "Laptop Dell",
  "mo_ta": "Laptop Dell XPS 13",
  "gia_nhap": 15000000,
  "don_vi_tinh": "cái"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "Tạo sản phẩm thành công",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "ma_sp": "SP001",
    "ten_sp": "Laptop Dell",
    "mo_ta": "Laptop Dell XPS 13",
    "gia_nhap": 15000000,
    "don_vi_tinh": "cái",
    "created_at": "2026-04-23T10:30:00.000Z",
    "updated_at": "2026-04-23T10:30:00.000Z"
  }
}
```

**Curl:**

```bash
curl -X POST http://localhost:3000/api/v1/san-pham \
  -H "Content-Type: application/json" \
  -d '{
    "ma_sp": "SP001",
    "ten_sp": "Laptop Dell",
    "mo_ta": "Laptop Dell XPS 13",
    "gia_nhap": 15000000,
    "don_vi_tinh": "cái"
  }'
```

---

### 2. Lấy Danh Sách Sản Phẩm

**Endpoint:** `GET /san-pham`

**Query Parameters:**
| Tham số | Kiểu | Mặc định | Mô tả |
|---------|------|---------|-------|
| page | integer | 1 | Số trang |
| limit | integer | 50 | Số lượng / trang |

**Request:**

```bash
GET /san-pham?page=1&limit=50
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "ma_sp": "SP001",
      "ten_sp": "Laptop Dell",
      "mo_ta": "Laptop Dell XPS 13",
      "gia_nhap": 15000000,
      "don_vi_tinh": "cái",
      "created_at": "2026-04-23T10:30:00.000Z",
      "updated_at": "2026-04-23T10:30:00.000Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440010",
      "ma_sp": "SP004",
      "ten_sp": "Gạo Jasmine",
      "mo_ta": "Gạo Jasmine chất lượng cao",
      "gia_nhap": 25000,
      "don_vi_tinh": "kg",
      "created_at": "2026-04-23T10:30:00.000Z",
      "updated_at": "2026-04-23T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "offset": 0
  }
}
```

**Curl:**

```bash
curl "http://localhost:3000/api/v1/san-pham?page=1&limit=50"
```

---

### 3. Lấy Chi Tiết Sản Phẩm

**Endpoint:** `GET /san-pham/:id`

**Request:**

```bash
GET /san-pham/550e8400-e29b-41d4-a716-446655440000
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "ma_sp": "SP001",
    "ten_sp": "Laptop Dell",
    "mo_ta": "Laptop Dell XPS 13",
    "gia_nhap": 15000000,
    "don_vi_tinh": "cái",
    "created_at": "2026-04-23T10:30:00.000Z",
    "updated_at": "2026-04-23T10:30:00.000Z"
  }
}
```

**Curl:**

```bash
curl "http://localhost:3000/api/v1/san-pham/550e8400-e29b-41d4-a716-446655440000"
```

---

## Kho API

### 1. Tạo Kho Mới

**Endpoint:** `POST /kho`

**Request:**

```json
{
  "ten_kho": "Kho Quận 7",
  "dia_chi": "12 Nguyễn Hữu Thọ, Quận 7, TP.HCM"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "Tạo kho thành công",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440111",
    "ten_kho": "Kho Quận 7",
    "dia_chi": "12 Nguyễn Hữu Thọ, Quận 7, TP.HCM"
  }
}
```

### 2. Lấy Danh Sách Kho

**Endpoint:** `GET /kho`

**Query Parameters:**
| Tham số | Kiểu | Mặc định | Mô tả |
|---------|------|---------|-------|
| page | integer | 1 | Số trang |
| limit | integer | 50 | Số lượng / trang |

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "ten_kho": "Kho Chính",
      "dia_chi": "Địa chỉ kho chính"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "offset": 0
  }
}
```

---

## Mã Lỗi

| Status  | Message              | Nguyên Nhân                       |
| ------- | -------------------- | --------------------------------- |
| **400** | Dữ liệu không hợp lệ | Request body thiếu field bắt buộc |
| **404** | Không tìm thấy       | Resource không tồn tại            |
| **500** | Lỗi máy chủ          | Database error, server error      |

### Ví Dụ Error Response:

```json
{
  "success": false,
  "message": "Dữ liệu không hợp lệ. Vui lòng kiểm tra ma_phieu, kho_id, ngay_nhap, chi_tiet",
  "error": null
}
```

---

## Ví Dụ Hoàn Chỉnh

### Workflow: Tạo 1 Phiếu Nhập Kho

**Bước 1: Lấy ID sản phẩm (nếu chưa biết)**

```bash
curl "http://localhost:3000/api/v1/san-pham" | jq '.data[0].id'
# Output: "550e8400-e29b-41d4-a716-446655440000"
```

**Bước 2: Lấy ID kho (nếu chưa biết)**

```bash
# Giả sử kho_id là: "550e8400-e29b-41d4-a716-446655440001"
```

**Bước 3: Tạo phiếu nhập**

```bash
curl -X POST http://localhost:3000/api/v1/phieu-nhap \
  -H "Content-Type: application/json" \
  -d '{
    "ma_phieu": "PN001",
    "kho_id": "550e8400-e29b-41d4-a716-446655440001",
    "ngay_nhap": "2026-04-23",
    "nguoi_tao": "Trần Anh",
    "ghi_chu": "Nhập từ nhà cung cấp ABC",
    "chi_tiet": [
      {
        "san_pham_id": "550e8400-e29b-41d4-a716-446655440000",
        "so_luong_theo_chung_tu": 10,
        "so_luong_thuc_nhap": 10,
        "gia_nhap": 1000000
      }
    ]
  }' | jq '.data.id'
# Output: "550e8400-e29b-41d4-a716-446655440002"
```

**Bước 4: Lấy chi tiết phiếu vừa tạo**

```bash
curl "http://localhost:3000/api/v1/phieu-nhap/550e8400-e29b-41d4-a716-446655440002" | jq '.'
```

---

## Kiểm Tra API với Tools

### Postman

1. Import `API.yaml` vào Postman
2. Chọn environment (development/production)
3. Chạy các request

### cURL

Xem các ví dụ cURL ở trên

### Swagger UI

```bash
# Cài đặt swagger-ui-express (nếu muốn UI)
npm install swagger-ui-express
```

Sau đó truy cập: `http://localhost:3000/api-docs`

---

## Rate Limiting

Hiện tại không có rate limiting. Sẽ thêm vào phase 2.

## Authentication

Hiện tại không có authentication. Sẽ thêm JWT vào phase 2.

---

**Last Updated:** 30 tháng 4, 2026
