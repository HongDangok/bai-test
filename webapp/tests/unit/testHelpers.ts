import { Pool, PoolClient } from 'pg';

/**
 * Mock database connection cho testing
 */
export class MockDatabaseConnection {
  private queryResults: any[] = [];
  private callCount = 0;

  /**
   * Setup kết quả trả về cho query
   */
  setQueryResult(result: any): void {
    this.queryResults.push(result);
    this.callCount = 0;
  }

  /**
   * Mock query function
   */
  async query(sql: string, params?: any[]): Promise<any> {
    if (this.queryResults.length === 0) {
      throw new Error('No query result configured');
    }
    return this.queryResults[this.callCount++];
  }

  /**
   * Reset state
   */
  reset(): void {
    this.queryResults = [];
    this.callCount = 0;
  }
}

/**
 * Tạo mock result cho single row
 */
export const createMockQueryResult = (rows: any[], rowCount: number = rows.length) => ({
  rows,
  rowCount,
});

/**
 * Sample data cho testing
 */
export const MOCK_DATA = {
  sanPham: {
    id: '550e8400-e29b-41d4-a716-446655440000',
    ma_sp: 'SP001',
    ten_sp: 'Laptop Dell',
    mo_ta: 'Laptop Dell XPS 13',
    gia_nhap: 15000000,
    don_vi_tinh: 'cái',
    created_at: new Date('2026-04-23'),
    updated_at: new Date('2026-04-23'),
  },

  kho: {
    id: '550e8400-e29b-41d4-a716-446655440001',
    ten_kho: 'Kho Chính',
    dia_chi: 'Địa chỉ kho chính',
    created_at: new Date('2026-04-23'),
    updated_at: new Date('2026-04-23'),
  },

  phieuNhap: {
    id: '550e8400-e29b-41d4-a716-446655440002',
    ma_phieu: 'PN001',
    kho_id: '550e8400-e29b-41d4-a716-446655440001',
    ngay_nhap: '2026-04-23',
    nguoi_tao: 'Trần Anh',
    tong_gia_tri: 150000000,
    ghi_chu: 'Nhập từ nhà cung cấp ABC',
    created_at: new Date('2026-04-23'),
    updated_at: new Date('2026-04-23'),
  },

  chiTietNhap: {
    id: '550e8400-e29b-41d4-a716-446655440003',
    phieu_nhap_id: '550e8400-e29b-41d4-a716-446655440002',
    san_pham_id: '550e8400-e29b-41d4-a716-446655440000',
    so_luong_theo_chung_tu: 10,
    so_luong_thuc_nhap: 10,
    gia_nhap: 15000000,
    thanh_tien: 150000000,
    created_at: new Date('2026-04-23'),
    updated_at: new Date('2026-04-23'),
  },
};
