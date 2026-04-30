# ✨ Cập Nhật: Thêm Trường "Đơn Vị Tính" (don_vi_tinh)

## 📝 Tóm Tắt Thay Đổi

Đã thêm trường **"đơn vị tính" (don_vi_tinh)** vào bảng `san_pham` để tính toán số lượng sản phẩm.

**Ví dụ:**
| Sản phẩm | Đơn vị |
|----------|-------|
| Laptop Dell | cái |
| Gạo Jasmine | kg |
| Sữa tươi | hộp |
| Nước cam | chai |

---

## 🔧 Files Được Cập Nhật

### 1. **Database Schema** (`src/database/schema.ts`)

```sql
ALTER TABLE san_pham ADD COLUMN don_vi_tinh VARCHAR(50);
```

### 2. **TypeScript Types** (`src/models/types.ts`)

```typescript
export interface SanPham {
  id: string;
  ma_sp: string;
  ten_sp: string;
  mo_ta?: string;
  gia_nhap: number;
  don_vi_tinh?: string; // ✨ Thêm field mới
  created_at: Date;
  updated_at: Date;
}
```

### 3. **SanPhamRepository** (`src/models/sanPhamRepository.ts`)

- ✅ `create()` - Include `don_vi_tinh` trong INSERT
- ✅ `update()` - Include `don_vi_tinh` trong UPDATE

### 4. **Database Seed** (`migrations/seed.ts`)

Thêm 6 sản phẩm mẫu với đơn vị tính:

- SP001: Laptop Dell (cái)
- SP002: Chuột Logitech (cái)
- SP003: Bàn phím Mechanical (cái)
- **SP004: Gạo Jasmine (kg)** ✨ Mới
- **SP005: Sữa tươi TH (hộp)** ✨ Mới
- **SP006: Nước cam ép (chai)** ✨ Mới

### 5. **API Documentation** (`API_DOCUMENTATION.md`)

- ✅ Example tạo sản phẩm: Include `don_vi_tinh`
- ✅ Response danh sách: Include `don_vi_tinh`
- ✅ Response chi tiết: Include `don_vi_tinh`

### 6. **OpenAPI Spec** (`API.yaml`)

- ✅ Schema `SanPham`: Thêm `don_vi_tinh` property
- ✅ Schema `CreateSanPhamRequest`: Thêm `don_vi_tinh` property
- ✅ Example POST request: Include `don_vi_tinh: 'cái'`

### 7. **Test Helpers** (`tests/unit/testHelpers.ts`)

- ✅ Mock data `MOCK_DATA.sanPham`: Include `don_vi_tinh: 'cái'`

---

## 🚀 Cách Sử Dụng

### Tạo Sản Phẩm Với Đơn Vị Tính

```bash
curl -X POST http://localhost:3000/api/v1/san-pham \
  -H "Content-Type: application/json" \
  -d '{
    "ma_sp": "SP004",
    "ten_sp": "Gạo Jasmine",
    "mo_ta": "Gạo Jasmine chất lượng cao",
    "gia_nhap": 25000,
    "don_vi_tinh": "kg"
  }'
```

### Response

```json
{
  "success": true,
  "message": "Tạo sản phẩm thành công",
  "data": {
    "id": "...",
    "ma_sp": "SP004",
    "ten_sp": "Gạo Jasmine",
    "mo_ta": "Gạo Jasmine chất lượng cao",
    "gia_nhap": 25000,
    "don_vi_tinh": "kg",
    "created_at": "2026-04-23T...",
    "updated_at": "2026-04-23T..."
  }
}
```

---

## 📊 Các Đơn Vị Tính Thường Dùng

| Đơn Vị    | Ví Dụ                               |
| --------- | ----------------------------------- |
| **cái**   | Laptop, chuột, bàn phím, điện thoại |
| **kg**    | Gạo, đường, muối, thịt              |
| **hộp**   | Sữa, bánh, thuốc                    |
| **chai**  | Nước, dầu ăn, nước mắm              |
| **lít**   | Xăng, dầu, sơn                      |
| **túi**   | Bao bì, túi nilon                   |
| **thùng** | Bia, nước ngọt                      |
| **bộ**    | Bộ sofa, bộ bàn ghế                 |
| **bức**   | Tranh, tấm                          |
| **cuốn**  | Sách, tạp chí                       |

---

## ✅ Kiểm Tra Cập Nhật

### 1. Chạy Migration

```bash
npm run migrate
```

Kết quả:

```
✓ Database schema initialized successfully
Seeding kho data...
Seeding san pham data...
✓ Migrations completed successfully
```

### 2. Kiểm Tra Database

```bash
psql -U postgres -d kho_management
SELECT ma_sp, ten_sp, don_vi_tinh FROM san_pham;
```

**Output:**

```
   ma_sp   |      ten_sp       | don_vi_tinh
-----------+-------------------+-------------
 SP001     | Laptop Dell       | cái
 SP002     | Chuột Logitech    | cái
 SP003     | Bàn phím          | cái
 SP004     | Gạo Jasmine       | kg
 SP005     | Sữa tươi TH       | hộp
 SP006     | Nước cam ép       | chai
```

### 3. Test API

```bash
curl http://localhost:3000/api/v1/san-pham | jq '.data[] | {ten_sp, don_vi_tinh}'
```

**Output:**

```json
{
  "ten_sp": "Laptop Dell",
  "don_vi_tinh": "cái"
}
{
  "ten_sp": "Gạo Jasmine",
  "don_vi_tinh": "kg"
}
```

---

## 🔄 Migration Từ Database Cũ

Nếu bạn đã có database cũ, chạy:

```sql
ALTER TABLE san_pham ADD COLUMN don_vi_tinh VARCHAR(50);

-- Cập nhật dữ liệu hiện có
UPDATE san_pham SET don_vi_tinh = 'cái' WHERE ma_sp IN ('SP001', 'SP002', 'SP003');
UPDATE san_pham SET don_vi_tinh = 'kg' WHERE ma_sp = 'SP004';
UPDATE san_pham SET don_vi_tinh = 'hộp' WHERE ma_sp = 'SP005';
UPDATE san_pham SET don_vi_tinh = 'chai' WHERE ma_sp = 'SP006';
```

---

## 📝 Ghi Chú

- ✅ `don_vi_tinh` là **optional** (nullable)
- ✅ Hỗ trợ các đơn vị tính phổ biến
- ✅ Có thể mở rộng với các đơn vị khác
- ✅ Tất cả API tests đã cập nhật
- ✅ Documentation đã cập nhật

---

## 🔗 Liên Quan

- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - Cập nhật examples
- [API.yaml](./API.yaml) - OpenAPI spec
- [README.md](./README.md) - Database schema
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Architecture

---

**✨ Cập nhật hoàn thành vào 23 tháng 4, 2026**
