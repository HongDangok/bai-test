import { query } from '../database/connection';
import { PhieuNhapKho, CreatePhieuNhapKhoDTO, ChiTietNhapKho } from './types';

export class PhieuNhapRepository {
  static async create(data: CreatePhieuNhapKhoDTO): Promise<PhieuNhapKho> {
    const {
      ma_phieu,
      kho_id,
      ngay_nhap,
      nguoi_tao,
      ghi_chu,
      chi_tiet,
      // Thông tin chung
      don_vi,
      bo_phan,
      ma_don_vi_sdns,
      so_phieu,
      no_tk,
      co_tk,
      mau_so,
      // Thông tin giao dịch
      ho_ten_nguoi_giao,
      dia_chi_bo_phan,
      theo_chung_tu_loai,
      theo_chung_tu_so,
      theo_chung_tu_ngay,
      theo_chung_tu_cua,
      xuat_tai_kho,
      dia_diem,
      // Cuối phiếu
      tong_tien_bang_chu,
      so_chung_tu_goc_kem_theo,
      ngay_hoan_tat,
    } = data;

    const result = await query(
      `INSERT INTO phieu_nhap_kho (
        ma_phieu, kho_id, ngay_nhap, nguoi_tao, ghi_chu,
        don_vi, bo_phan, ma_don_vi_sdns, so_phieu, no_tk, co_tk, mau_so,
        ho_ten_nguoi_giao, dia_chi_bo_phan,
        theo_chung_tu_loai, theo_chung_tu_so, theo_chung_tu_ngay, theo_chung_tu_cua,
        xuat_tai_kho, dia_diem,
        tong_tien_bang_chu, so_chung_tu_goc_kem_theo, ngay_hoan_tat
      )
       VALUES (
         $1, $2, $3, $4, $5,
         $6, $7, $8, $9, $10, $11, $12,
         $13, $14,
         $15, $16, $17, $18,
         $19, $20,
         $21, $22, $23
       )
       RETURNING *`,
      [
        ma_phieu, kho_id, ngay_nhap, nguoi_tao, ghi_chu,
        don_vi, bo_phan, ma_don_vi_sdns, so_phieu, no_tk, co_tk, mau_so,
        ho_ten_nguoi_giao, dia_chi_bo_phan,
        theo_chung_tu_loai, theo_chung_tu_so, theo_chung_tu_ngay, theo_chung_tu_cua,
        xuat_tai_kho, dia_diem,
        tong_tien_bang_chu, so_chung_tu_goc_kem_theo, ngay_hoan_tat,
      ]
    );

    const phieu = result.rows[0];

    // Thêm chi tiết phiếu nhập
    let tong_gia_tri = 0;
    let autoSoTT = 1;
    for (const ct of chi_tiet) {
      // Tính thanh_tien dựa trên số lượng thực nhập
      const thanh_tien = ct.so_luong_thuc_nhap * ct.gia_nhap;
      tong_gia_tri += thanh_tien;

      const so_tt = ct.so_tt ?? autoSoTT;
      autoSoTT = so_tt + 1;

      await query(
        `INSERT INTO chi_tiet_nhap_kho (
           phieu_nhap_id, san_pham_id,
           so_luong_theo_chung_tu, so_luong_thuc_nhap, gia_nhap, thanh_tien,
           so_tt, ten_quy_cach, ma_so, don_vi_tinh
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          phieu.id,
          ct.san_pham_id,
          ct.so_luong_theo_chung_tu,
          ct.so_luong_thuc_nhap,
          ct.gia_nhap,
          thanh_tien,
          so_tt,
          ct.ten_quy_cach,
          ct.ma_so,
          ct.don_vi_tinh,
        ]
      );
    }

    // Cập nhật tổng giá trị
    await query(
      `UPDATE phieu_nhap_kho SET tong_gia_tri = $1 WHERE id = $2`,
      [tong_gia_tri, phieu.id]
    );

    const savedPhieu = await this.findById(phieu.id);
    if (!savedPhieu) {
      throw new Error('Failed to create phiếu nhập');
    }
    return savedPhieu;
  }

  static async findById(id: string): Promise<PhieuNhapKho | null> {
    const result = await query(
      `SELECT * FROM phieu_nhap_kho WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async findAll(limit = 10, offset = 0): Promise<PhieuNhapKho[]> {
    const result = await query(
      `SELECT * FROM phieu_nhap_kho
       ORDER BY ngay_nhap DESC, created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }

  static async findByKho(kho_id: string, limit = 10, offset = 0): Promise<PhieuNhapKho[]> {
    const result = await query(
      `SELECT * FROM phieu_nhap_kho
       WHERE kho_id = $1
       ORDER BY ngay_nhap DESC, created_at DESC
       LIMIT $2 OFFSET $3`,
      [kho_id, limit, offset]
    );
    return result.rows;
  }

  static async delete(id: string): Promise<boolean> {
    // Xóa chi tiết trước
    await query(`DELETE FROM chi_tiet_nhap_kho WHERE phieu_nhap_id = $1`, [id]);

    // Xóa phiếu
    const result = await query(
      `DELETE FROM phieu_nhap_kho WHERE id = $1`,
      [id]
    );
    return result.rowCount! > 0;
  }

  static async update(id: string, data: CreatePhieuNhapKhoDTO): Promise<PhieuNhapKho | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const {
      ma_phieu,
      kho_id,
      ngay_nhap,
      nguoi_tao,
      ghi_chu,
      chi_tiet,
      don_vi,
      bo_phan,
      ma_don_vi_sdns,
      so_phieu,
      no_tk,
      co_tk,
      mau_so,
      ho_ten_nguoi_giao,
      dia_chi_bo_phan,
      theo_chung_tu_loai,
      theo_chung_tu_so,
      theo_chung_tu_ngay,
      theo_chung_tu_cua,
      xuat_tai_kho,
      dia_diem,
      tong_tien_bang_chu,
      so_chung_tu_goc_kem_theo,
      ngay_hoan_tat,
    } = data;

    await query(
      `UPDATE phieu_nhap_kho
       SET ma_phieu = $1,
           kho_id = $2,
           ngay_nhap = $3,
           nguoi_tao = $4,
           ghi_chu = $5,
           don_vi = $6,
           bo_phan = $7,
           ma_don_vi_sdns = $8,
           so_phieu = $9,
           no_tk = $10,
           co_tk = $11,
           mau_so = $12,
           ho_ten_nguoi_giao = $13,
           dia_chi_bo_phan = $14,
           theo_chung_tu_loai = $15,
           theo_chung_tu_so = $16,
           theo_chung_tu_ngay = $17,
           theo_chung_tu_cua = $18,
           xuat_tai_kho = $19,
           dia_diem = $20,
           tong_tien_bang_chu = $21,
           so_chung_tu_goc_kem_theo = $22,
           ngay_hoan_tat = $23,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $24`,
      [
        ma_phieu, kho_id, ngay_nhap, nguoi_tao, ghi_chu,
        don_vi, bo_phan, ma_don_vi_sdns, so_phieu, no_tk, co_tk, mau_so,
        ho_ten_nguoi_giao, dia_chi_bo_phan,
        theo_chung_tu_loai, theo_chung_tu_so, theo_chung_tu_ngay, theo_chung_tu_cua,
        xuat_tai_kho, dia_diem,
        tong_tien_bang_chu, so_chung_tu_goc_kem_theo, ngay_hoan_tat,
        id,
      ]
    );

    await query(`DELETE FROM chi_tiet_nhap_kho WHERE phieu_nhap_id = $1`, [id]);

    let tong_gia_tri = 0;
    let autoSoTT = 1;
    for (const ct of chi_tiet) {
      const thanh_tien = ct.so_luong_thuc_nhap * ct.gia_nhap;
      tong_gia_tri += thanh_tien;

      const so_tt = ct.so_tt ?? autoSoTT;
      autoSoTT = so_tt + 1;

      await query(
        `INSERT INTO chi_tiet_nhap_kho (
           phieu_nhap_id, san_pham_id,
           so_luong_theo_chung_tu, so_luong_thuc_nhap, gia_nhap, thanh_tien,
           so_tt, ten_quy_cach, ma_so, don_vi_tinh
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          id,
          ct.san_pham_id,
          ct.so_luong_theo_chung_tu,
          ct.so_luong_thuc_nhap,
          ct.gia_nhap,
          thanh_tien,
          so_tt,
          ct.ten_quy_cach,
          ct.ma_so,
          ct.don_vi_tinh,
        ]
      );
    }

    await query(
      `UPDATE phieu_nhap_kho SET tong_gia_tri = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [tong_gia_tri, id]
    );

    return this.findById(id);
  }
}

export class ChiTietRepository {
  static async findByPhieu(phieu_id: string): Promise<ChiTietNhapKho[]> {
    const result = await query(
      `SELECT ct.*, sp.ten_sp, sp.ma_sp 
       FROM chi_tiet_nhap_kho ct
       JOIN san_pham sp ON ct.san_pham_id = sp.id
       WHERE ct.phieu_nhap_id = $1
       ORDER BY ct.so_tt NULLS LAST, ct.created_at ASC`,
      [phieu_id]
    );
    return result.rows;
  }
}
