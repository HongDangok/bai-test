# ✨ Cập Nhật V2: Phân Nhánh Số Lượng (2 Loại) + Đồng Bộ Module Kho

**Ngày cập nhật:** 30 tháng 4, 2026

## 📝 Tóm Tắt Thay Đổi

Hệ thống giờ hỗ trợ **2 nhánh số lượng sản phẩm**:

1. **Số lượng theo chứng từ** (`so_luong_theo_chung_tu`) - Số lượng ghi trên chứng từ/hóa đơn nhà cung cấp
2. **Số lượng thực nhập** (`so_luong_thuc_nhap`) - Số lượng thực tế nhập vào kho

Điều này cho phép **theo dõi độ chênh lệch hàng hóa** giữa chứng từ và kho thực tế.

Ngoài ra, dự án đã được đồng bộ tài liệu và test cho **module Kho**:
- Thêm endpoint quản lý kho: `POST /api/v1/kho`, `GET /api/v1/kho`
- Thêm unit test cho `KhoController` và `KhoRepository`
- Cập nhật tài liệu tổng quan và tài liệu API

**Ví dụ:**
| Sản phẩm | Theo Chứng Từ | Thực Nhập | Chênh Lệch |
|----------|---------------|-----------|-----------|
| Laptop Dell | 10 cái | 9 cái | -1 |
| Gạo Jasmine | 100 kg | 100 kg | 0 |
| Sữa TH | 50 hộp | 48 hộp | -2 |

---

## 🔧 Files Được Cập Nhật

### 1. **Database Schema** (`src/database/schema.ts`)

```sql
CREATE TABLE chi_tiet_nhap_kho (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phieu_nhap_id UUID NOT NULL,
  san_pham_id UUID NOT NULL,
  so_luong_theo_chung_tu INTEGER NOT NULL,  -- ✨ Thêm
  so_luong_thuc_nhap INTEGER NOT NULL,      -- ✨ Thêm
  gia_nhap DECIMAL(10, 2) NOT NULL,
  thanh_tien DECIMAL(12, 2) NOT NULL,       -- Dựa trên so_luong_thuc_nhap
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Thay đổi:**

- Xóa cột `so_luong` (cũ)
- Thêm `so_luong_theo_chung_tu` - Số lượng ghi trên chứng từ
- Thêm `so_luong_thuc_nhap` - Số lượng thực tế nhập
- `thanh_tien` = `so_luong_thuc_nhap` × `gia_nhap`

### 2. **TypeScript Types** (`src/models/types.ts`)

```typescript
export interface ChiTietNhapKho {
  id: string;
  phieu_nhap_id: string;
  san_pham_id: string;
  so_luong_theo_chung_tu: number; // ✨ Thêm
  so_luong_thuc_nhap: number; // ✨ Thêm
  gia_nhap: number;
  thanh_tien: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateChiTietDTO {
  san_pham_id: string;
  so_luong_theo_chung_tu: number; // ✨ Thêm
  so_luong_thuc_nhap: number; // ✨ Thêm
  gia_nhap: number;
}
```

### 3. **PhieuNhapRepository** (`src/models/phieuNhapRepository.ts`)

```typescript
// Phương thức create() cập nhật:
for (const ct of chi_tiet) {
  // Tính thanh_tien dựa trên số lượng thực nhập
  const thanh_tien = ct.so_luong_thuc_nhap * ct.gia_nhap;
  tong_gia_tri += thanh_tien;

  await query(
    `INSERT INTO chi_tiet_nhap_kho 
     (phieu_nhap_id, san_pham_id, so_luong_theo_chung_tu, so_luong_thuc_nhap, gia_nhap, thanh_tien)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      phieu.id,
      ct.san_pham_id,
      ct.so_luong_theo_chung_tu,
      ct.so_luong_thuc_nhap,
      ct.gia_nhap,
      thanh_tien,
    ],
  );
}
```

### 4. **Database Seed** (`migrations/seed.ts`)

Tạo phiếu nhập mẫu với dữ liệu chi tiết:

```typescript
const chiTietData = [
  [phieu_id, sanPhamIds["SP001"], 10, 9, 15000000], // Chênh lệch -1
  [phieu_id, sanPhamIds["SP004"], 100, 100, 25000], // Đúng nhất thiết
  [phieu_id, sanPhamIds["SP005"], 50, 48, 15000], // Chênh lệch -2
];
```

### 5. **Test Helpers** (`tests/unit/testHelpers.ts`)

```typescript
chiTietNhap: {
  id: '550e8400-e29b-41d4-a716-446655440003',
  phieu_nhap_id: '550e8400-e29b-41d4-a716-446655440002',
  san_pham_id: '550e8400-e29b-41d4-a716-446655440000',
  so_luong_theo_chung_tu: 10,  // ✨ Thêm
  so_luong_thuc_nhap: 10,      // ✨ Thêm
  gia_nhap: 15000000,
  thanh_tien: 150000000,
  created_at: new Date('2026-04-23'),
  updated_at: new Date('2026-04-23'),
}
```

### 6. **API Documentation** (`API_DOCUMENTATION.md`)

Cập nhật tất cả ví dụ request/response để bao gồm 2 trường mới.

### 7. **OpenAPI Spec** (`API.yaml`)

```yaml
CreateChiTietRequest:
  type: object
  required:
    - san_pham_id
    - so_luong_theo_chung_tu
    - so_luong_thuc_nhap
    - gia_nhap
  properties:
    san_pham_id:
      type: string
      format: uuid
    so_luong_theo_chung_tu:
      type: integer
      description: Số lượng ghi trên chứng từ
    so_luong_thuc_nhap:
      type: integer
      description: Số lượng thực tế nhập vào kho
    gia_nhap:
      type: number
      format: double

ChiTietNhapKho:
  type: object
  properties:
    so_luong_theo_chung_tu:
      type: integer
      description: Số lượng ghi trên chứng từ
    so_luong_thuc_nhap:
      type: integer
      description: Số lượng thực tế nhập vào kho
    thanh_tien:
      type: number
      description: Tính dựa trên so_luong_thuc_nhap
```

### 8. **KhoController / KhoRepository + Unit Tests**

- `src/controllers/index.ts`: thêm xử lý tạo kho, lấy danh sách kho
- `src/models/khoRepository.ts`: thêm truy vấn tạo kho và phân trang kho
- `tests/unit/controllers.test.ts`: bổ sung test nhánh thành công/lỗi cho `KhoController`
- `tests/unit/repositories.test.ts`: bổ sung test tạo và lấy danh sách kho

---

## 🚀 Cách Sử Dụng

### Tạo Phiếu Nhập Với 2 Loại Số Lượng

```bash
curl -X POST http://localhost:3000/api/v1/phieu-nhap \
  -H "Content-Type: application/json" \
  -d '{
    "ma_phieu": "PN002",
    "kho_id": "550e8400-e29b-41d4-a716-446655440001",
    "ngay_nhap": "2026-04-23",
    "nguoi_tao": "Trần A",
    "ghi_chu": "Nhập từ nhà cung cấp XYZ",
    "chi_tiet": [
      {
        "san_pham_id": "550e8400-e29b-41d4-a716-446655440000",
        "so_luong_theo_chung_tu": 100,
        "so_luong_thuc_nhap": 98,
        "gia_nhap": 1000000
      }
    ]
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "Tạo phiếu nhập kho thành công",
  "data": {
    "id": "...",
    "ma_phieu": "PN002",
    "tong_gia_tri": 98000000, // Dựa trên 98 (thực nhập)
    "chi_tiet": [
      {
        "so_luong_theo_chung_tu": 100,
        "so_luong_thuc_nhap": 98,
        "thanh_tien": 98000000
      }
    ]
  }
}
```

### Lấy Chi Tiết Phiếu

```bash
curl http://localhost:3000/api/v1/phieu-nhap/{id}
```

**Output:**

```json
{
  "chi_tiet": [
    {
      "so_luong_theo_chung_tu": 10,
      "so_luong_thuc_nhap": 9,
      "thanh_tien": 135000000,
      "ten_sp": "Laptop Dell",
      "ma_sp": "SP001"
    }
  ]
}
```

---

## 💡 Lợi Ích

✅ **Theo dõi chênh lệch hàng** - Giữa chứng từ và kho thực tế  
✅ **Tính toán chính xác giá trị** - Dựa trên số lượng thực nhập  
✅ **Kiểm soát chất lượng** - Phát hiện hàng thiếu, hỏng  
✅ **Báo cáo tài chính** - Chính xác với hàng thực có  
✅ **Phù hợp tiêu chuẩn** - Quản lý kho chuyên nghiệp

---

## 📊 Dữ Liệu Mẫu

Seed script tạo phiếu nhập mẫu `PN001` với chi tiết:

| Mã SP | Sản Phẩm    | Theo CT | Thực Nhập | Chênh Lệch |
| ----- | ----------- | ------- | --------- | ---------- |
| SP001 | Laptop Dell | 10      | 9         | -1         |
| SP004 | Gạo Jasmine | 100 kg  | 100 kg    | 0          |
| SP005 | Sữa TH      | 50      | 48        | -2         |

**Tổng giá trị:** Tính từ số lượng thực nhập

---

## ✅ Kiểm Tra Cập Nhật

### 1. Xóa Database Cũ (nếu có)

```bash
psql -U postgres -c "DROP DATABASE IF EXISTS kho_management;"
psql -U postgres -c "CREATE DATABASE kho_management;"
```

### 2. Chạy Migration

```bash
npm run migrate
```

### 3. Kiểm Tra Database

```bash
psql -U postgres -d kho_management
SELECT * FROM chi_tiet_nhap_kho;
```

**Output:**

```
 so_luong_theo_chung_tu | so_luong_thuc_nhap | thanh_tien
------------------------+-------------------+-------------
                     10 |                  9 | 135000000
                    100 |                100 | 2500000
                     50 |                 48 | 720000
```

### 4. Test API

```bash
npm run dev
# Trong terminal khác:
curl http://localhost:3000/api/v1/phieu-nhap
```

---

## 🔄 Migration Từ Schema Cũ

Nếu bạn đã có database với cột `so_luong` cũ:

```sql
-- Bước 1: Thêm cột mới
ALTER TABLE chi_tiet_nhap_kho
  ADD COLUMN so_luong_theo_chung_tu INTEGER,
  ADD COLUMN so_luong_thuc_nhap INTEGER;

-- Bước 2: Copy dữ liệu từ cột cũ
UPDATE chi_tiet_nhap_kho
SET so_luong_theo_chung_tu = so_luong,
    so_luong_thuc_nhap = so_luong;

-- Bước 3: Set NOT NULL constraints
ALTER TABLE chi_tiet_nhap_kho
  ALTER COLUMN so_luong_theo_chung_tu SET NOT NULL,
  ALTER COLUMN so_luong_thuc_nhap SET NOT NULL;

-- Bước 4: Xóa cột cũ (optional)
ALTER TABLE chi_tiet_nhap_kho DROP COLUMN so_luong;
```

---

## 📝 Ghi Chú

- ✅ `so_luong_theo_chung_tu` - Bắt buộc (NOT NULL)
- ✅ `so_luong_thuc_nhap` - Bắt buộc (NOT NULL)
- ✅ `thanh_tien` = `so_luong_thuc_nhap` × `gia_nhap`
- ✅ Tổng giá trị phiếu = SUM(`thanh_tien`)
- ✅ Tất cả tests đã cập nhật

---

## 🔗 Liên Quan

- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - Cập nhật examples
- [API.yaml](./API.yaml) - OpenAPI spec
- [CHANGELOG.md](./CHANGELOG.md) - Cập nhật V1 (don_vi_tinh)
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Architecture
- [README.md](./README.md) - Cập nhật endpoint Kho

---

**✨ Cập nhật V2 (mở rộng) hoàn thành vào 30 tháng 4, 2026**
