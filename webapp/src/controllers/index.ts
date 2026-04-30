import { Request, Response } from 'express';
import { PhieuNhapRepository, ChiTietRepository } from '../models/phieuNhapRepository';
import { SanPhamRepository } from '../models/sanPhamRepository';
import { KhoRepository } from '../models/khoRepository';
import { CreatePhieuNhapKhoDTO } from '../models/types';

export class PhieuNhapController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const data: CreatePhieuNhapKhoDTO = req.body;

      // Validate dữ liệu đầu vào
      if (!data.ma_phieu || !data.kho_id || !data.ngay_nhap || !data.chi_tiet || data.chi_tiet.length === 0) {
        res.status(400).json({
          success: false,
          message: 'Dữ liệu không hợp lệ. Vui lòng kiểm tra ma_phieu, kho_id, ngay_nhap, chi_tiet',
        });
        return;
      }

      // Kiểm tra tất cả sản phẩm có tồn tại
      for (const ct of data.chi_tiet) {
        const sanPham = await SanPhamRepository.findById(ct.san_pham_id);
        if (!sanPham) {
          res.status(404).json({
            success: false,
            message: `Sản phẩm với ID ${ct.san_pham_id} không tồn tại`,
          });
          return;
        }
      }

      const phieu = await PhieuNhapRepository.create(data);

      res.status(201).json({
        success: true,
        message: 'Tạo phiếu nhập kho thành công',
        data: phieu,
      });
    } catch (error: any) {
      console.error('Error creating phieu:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
        error: error.detail,
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params as { id: string };

      const phieu = await PhieuNhapRepository.findById(id);
      if (!phieu) {
        res.status(404).json({
          success: false,
          message: 'Phiếu nhập kho không tìm thấy',
        });
        return;
      }

      const chiTiet = await ChiTietRepository.findByPhieu(id);

      res.json({
        success: true,
        data: {
          ...phieu,
          chi_tiet: chiTiet,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
      });
    }
  }

  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = (page - 1) * limit;

      const phieus = await PhieuNhapRepository.findAll(limit, offset);

      res.json({
        success: true,
        data: phieus,
        pagination: {
          page,
          limit,
          offset,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
      });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params as { id: string };

      const success = await PhieuNhapRepository.delete(id);
      if (!success) {
        res.status(404).json({
          success: false,
          message: 'Phiếu nhập kho không tìm thấy',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Xóa phiếu nhập kho thành công',
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
      });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const data: CreatePhieuNhapKhoDTO = req.body;

      if (!data.ma_phieu || !data.kho_id || !data.ngay_nhap || !data.chi_tiet || data.chi_tiet.length === 0) {
        res.status(400).json({
          success: false,
          message: 'Dữ liệu không hợp lệ. Vui lòng kiểm tra ma_phieu, kho_id, ngay_nhap, chi_tiet',
        });
        return;
      }

      for (const ct of data.chi_tiet) {
        const sanPham = await SanPhamRepository.findById(ct.san_pham_id);
        if (!sanPham) {
          res.status(404).json({
            success: false,
            message: `Sản phẩm với ID ${ct.san_pham_id} không tồn tại`,
          });
          return;
        }
      }

      const updated = await PhieuNhapRepository.update(id, data);
      if (!updated) {
        res.status(404).json({
          success: false,
          message: 'Phiếu nhập kho không tìm thấy',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Cập nhật phiếu nhập kho thành công',
        data: updated,
      });
    } catch (error: any) {
      console.error('Error updating phieu:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
        error: error.detail,
      });
    }
  }
}

export class SanPhamController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { ma_sp, ten_sp, mo_ta, gia_nhap } = req.body;

      if (!ma_sp || !ten_sp || gia_nhap === undefined) {
        res.status(400).json({
          success: false,
          message: 'Dữ liệu không hợp lệ',
        });
        return;
      }

      const sanPham = await SanPhamRepository.create({
        ma_sp,
        ten_sp,
        mo_ta,
        gia_nhap,
      });

      res.status(201).json({
        success: true,
        message: 'Tạo sản phẩm thành công',
        data: sanPham,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
        error: error.detail,
      });
    }
  }

  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const sanPhams = await SanPhamRepository.findAll(limit, offset);

      res.json({
        success: true,
        data: sanPhams,
        pagination: {
          page,
          limit,
          offset,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const sanPham = await SanPhamRepository.findById(id);

      if (!sanPham) {
        res.status(404).json({
          success: false,
          message: 'Sản phẩm không tìm thấy',
        });
        return;
      }

      res.json({
        success: true,
        data: sanPham,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
      });
    }
  }
}

export class KhoController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { ten_kho, dia_chi } = req.body;
      if (!ten_kho || String(ten_kho).trim().length === 0) {
        res.status(400).json({
          success: false,
          message: 'Dữ liệu không hợp lệ. Trường ten_kho là bắt buộc',
        });
        return;
      }

      const kho = await KhoRepository.create({
        ten_kho: String(ten_kho).trim(),
        dia_chi: dia_chi ? String(dia_chi).trim() : undefined,
      });

      res.status(201).json({
        success: true,
        message: 'Tạo kho thành công',
        data: kho,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
        error: error.detail,
      });
    }
  }

  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const khos = await KhoRepository.findAll(limit, offset);

      res.json({
        success: true,
        data: khos,
        pagination: {
          page,
          limit,
          offset,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi máy chủ',
      });
    }
  }
}
