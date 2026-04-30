import { query } from './connection';

export const initializeSchema = async () => {
  try {
    // Tạo bảng kho
    await query(`
      CREATE TABLE IF NOT EXISTS kho (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ten_kho VARCHAR(255) NOT NULL UNIQUE,
        dia_chi TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tạo bảng sản phẩm
    await query(`
      CREATE TABLE IF NOT EXISTS san_pham (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ma_sp VARCHAR(50) NOT NULL UNIQUE,
        ten_sp VARCHAR(255) NOT NULL,
        mo_ta TEXT,
        gia_nhap DECIMAL(10, 2),
        don_vi_tinh VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tạo bảng phiếu nhập kho (Mẫu 01-HD)
    await query(`
      CREATE TABLE IF NOT EXISTS phieu_nhap_kho (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ma_phieu VARCHAR(50) NOT NULL UNIQUE,
        kho_id UUID NOT NULL REFERENCES kho(id),
        ngay_nhap DATE NOT NULL,
        nguoi_tao VARCHAR(255),
        tong_gia_tri DECIMAL(12, 2) DEFAULT 0,
        ghi_chu TEXT,

        -- Thông tin chung (đầu phiếu) - Mẫu C21-HD
        don_vi VARCHAR(255),
        bo_phan VARCHAR(255),
        ma_don_vi_sdns VARCHAR(50),
        so_phieu VARCHAR(50),
        no_tk VARCHAR(50),
        co_tk VARCHAR(50),
        mau_so VARCHAR(50) DEFAULT 'C21-HD',

        -- Thông tin giao dịch nhập kho
        ho_ten_nguoi_giao VARCHAR(255),
        dia_chi_bo_phan VARCHAR(255),
        theo_chung_tu_loai VARCHAR(100),
        theo_chung_tu_so VARCHAR(100),
        theo_chung_tu_ngay DATE,
        theo_chung_tu_cua VARCHAR(255),
        xuat_tai_kho VARCHAR(255),
        dia_diem VARCHAR(255),

        -- Cuối phiếu
        tong_tien_bang_chu TEXT,
        so_chung_tu_goc_kem_theo VARCHAR(50),
        ngay_hoan_tat DATE,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Migration: thêm cột mới vào phiếu nhập (cho DB đã có sẵn)
    const phieuAddColumns: [string, string][] = [
      ['don_vi', 'VARCHAR(255)'],
      ['bo_phan', 'VARCHAR(255)'],
      ['ma_don_vi_sdns', 'VARCHAR(50)'],
      ['so_phieu', 'VARCHAR(50)'],
      ['no_tk', 'VARCHAR(50)'],
      ['co_tk', 'VARCHAR(50)'],
      ['mau_so', "VARCHAR(50) DEFAULT 'C21-HD'"],
      ['ho_ten_nguoi_giao', 'VARCHAR(255)'],
      ['dia_chi_bo_phan', 'VARCHAR(255)'],
      ['theo_chung_tu_loai', 'VARCHAR(100)'],
      ['theo_chung_tu_so', 'VARCHAR(100)'],
      ['theo_chung_tu_ngay', 'DATE'],
      ['theo_chung_tu_cua', 'VARCHAR(255)'],
      ['xuat_tai_kho', 'VARCHAR(255)'],
      ['dia_diem', 'VARCHAR(255)'],
      ['tong_tien_bang_chu', 'TEXT'],
      ['so_chung_tu_goc_kem_theo', 'VARCHAR(50)'],
      ['ngay_hoan_tat', 'DATE'],
    ];
    for (const [col, type] of phieuAddColumns) {
      await query(`ALTER TABLE phieu_nhap_kho ADD COLUMN IF NOT EXISTS ${col} ${type};`);
    }

    // Tạo bảng chi tiết phiếu nhập kho
    await query(`
      CREATE TABLE IF NOT EXISTS chi_tiet_nhap_kho (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        phieu_nhap_id UUID NOT NULL REFERENCES phieu_nhap_kho(id),
        san_pham_id UUID NOT NULL REFERENCES san_pham(id),
        so_luong_theo_chung_tu INTEGER NOT NULL,
        so_luong_thuc_nhap INTEGER NOT NULL,
        gia_nhap DECIMAL(10, 2) NOT NULL,
        thanh_tien DECIMAL(12, 2) NOT NULL,

        -- Bổ sung theo Mẫu C21-HD
        so_tt INTEGER,
        ten_quy_cach TEXT,
        ma_so VARCHAR(50),
        don_vi_tinh VARCHAR(50),

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Migration: thêm cột mới vào chi tiết (cho DB đã có sẵn)
    const chiTietAddColumns: [string, string][] = [
      ['so_tt', 'INTEGER'],
      ['ten_quy_cach', 'TEXT'],
      ['ma_so', 'VARCHAR(50)'],
      ['don_vi_tinh', 'VARCHAR(50)'],
    ];
    for (const [col, type] of chiTietAddColumns) {
      await query(`ALTER TABLE chi_tiet_nhap_kho ADD COLUMN IF NOT EXISTS ${col} ${type};`);
    }

    // Tạo indices
    await query(`CREATE INDEX IF NOT EXISTS idx_phieu_ngay_nhap ON phieu_nhap_kho(ngay_nhap);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_chi_tiet_phieu ON chi_tiet_nhap_kho(phieu_nhap_id);`);

    console.log('✓ Database schema initialized successfully');
  } catch (error) {
    console.error('✗ Error initializing schema:', error);
    throw error;
  }
};
