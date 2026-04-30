import { query } from '../database/connection';
import { SanPham } from './types';
import { v4 as uuidv4 } from 'uuid';

export class SanPhamRepository {
  static async create(data: Omit<SanPham, 'id' | 'created_at' | 'updated_at'>): Promise<SanPham> {
    const result = await query(
      `INSERT INTO san_pham (id, ma_sp, ten_sp, mo_ta, gia_nhap, don_vi_tinh)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [uuidv4(), data.ma_sp, data.ten_sp, data.mo_ta, data.gia_nhap, data.don_vi_tinh]
    );
    return result.rows[0];
  }

  static async findById(id: string): Promise<SanPham | null> {
    const result = await query(`SELECT * FROM san_pham WHERE id = $1`, [id]);
    return result.rows[0] || null;
  }

  static async findByMaSp(ma_sp: string): Promise<SanPham | null> {
    const result = await query(`SELECT * FROM san_pham WHERE ma_sp = $1`, [ma_sp]);
    return result.rows[0] || null;
  }

  static async findAll(limit = 50, offset = 0): Promise<SanPham[]> {
    const result = await query(
      `SELECT * FROM san_pham ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }

  static async update(id: string, data: Partial<SanPham>): Promise<SanPham | null> {
    const result = await query(
      `UPDATE san_pham SET ten_sp = COALESCE($1, ten_sp), mo_ta = COALESCE($2, mo_ta), 
       gia_nhap = COALESCE($3, gia_nhap), don_vi_tinh = COALESCE($4, don_vi_tinh), updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [data.ten_sp, data.mo_ta, data.gia_nhap, data.don_vi_tinh, id]
    );
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const result = await query(`DELETE FROM san_pham WHERE id = $1`, [id]);
    return result.rowCount! > 0;
  }
}
