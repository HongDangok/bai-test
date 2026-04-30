// Mock repositories BEFORE importing controllers
jest.mock('../../src/models/phieuNhapRepository', () => ({
  PhieuNhapRepository: {
    create: jest.fn(),
    update: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    findByKho: jest.fn(),
    delete: jest.fn(),
  },
  ChiTietRepository: {
    findByPhieu: jest.fn(),
  },
}));

jest.mock('../../src/models/sanPhamRepository', () => ({
  SanPhamRepository: {
    create: jest.fn(),
    findById: jest.fn(),
    findByMaSp: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('../../src/models/khoRepository', () => ({
  KhoRepository: {
    create: jest.fn(),
    findAll: jest.fn(),
  },
}));

import { Request, Response } from 'express';
import { PhieuNhapController, SanPhamController, KhoController } from '../../src/controllers';
import { PhieuNhapRepository, ChiTietRepository } from '../../src/models/phieuNhapRepository';
import { SanPhamRepository } from '../../src/models/sanPhamRepository';
import { KhoRepository } from '../../src/models/khoRepository';
import { MOCK_DATA } from './testHelpers';

const mockedSanPhamRepo = SanPhamRepository as jest.Mocked<typeof SanPhamRepository>;
const mockedPhieuNhapRepo = PhieuNhapRepository as jest.Mocked<typeof PhieuNhapRepository>;
const mockedChiTietRepo = ChiTietRepository as jest.Mocked<typeof ChiTietRepository>;
const mockedKhoRepo = KhoRepository as jest.Mocked<typeof KhoRepository>;

/**
 * Unit tests cho PhieuNhapController
 */
describe('PhieuNhapController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jsonMock = jest.fn().mockReturnValue(undefined);
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockResponse = {
      json: jsonMock,
      status: statusMock,
    };

    mockRequest = {};
  });

  describe('create', () => {
    it('should create phieu nhap successfully (201)', async () => {
      mockRequest = {
        body: {
          ma_phieu: 'PN001',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-23',
          nguoi_tao: 'Trần Anh',
          chi_tiet: [
            {
              san_pham_id: MOCK_DATA.sanPham.id,
              so_luong_theo_chung_tu: 10,
              so_luong_thuc_nhap: 10,
              gia_nhap: 15000000,
            },
          ],
        },
      };

      mockedSanPhamRepo.findById.mockResolvedValue(MOCK_DATA.sanPham as any);
      mockedPhieuNhapRepo.create.mockResolvedValue(MOCK_DATA.phieuNhap as any);

      await PhieuNhapController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Tạo phiếu nhập kho thành công',
        })
      );
    });

    it('should return 400 if required fields missing', async () => {
      mockRequest = {
        body: {
          kho_id: MOCK_DATA.kho.id,
          // ma_phieu missing, chi_tiet missing
        },
      };

      await PhieuNhapController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: expect.stringContaining('Dữ liệu không hợp lệ'),
        })
      );
    });

    it('should return 400 if chi_tiet is empty', async () => {
      mockRequest = {
        body: {
          ma_phieu: 'PN001',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-23',
          chi_tiet: [],
        },
      };

      await PhieuNhapController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
    });

    it('should create phieu nhap successfully with UI-like payload', async () => {
      mockRequest = {
        body: {
          ma_phieu: 'PN_UI_001',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-23',
          nguoi_tao: 'Nhân viên kho',
          chi_tiet: [
            {
              san_pham_id: MOCK_DATA.sanPham.id,
              so_luong_theo_chung_tu: 12,
              so_luong_thuc_nhap: 11,
              gia_nhap: 1000000,
            },
            {
              san_pham_id: MOCK_DATA.sanPham.id,
              so_luong_theo_chung_tu: 5,
              so_luong_thuc_nhap: 5,
              gia_nhap: 250000,
            },
          ],
        },
      };

      mockedSanPhamRepo.findById.mockResolvedValue(MOCK_DATA.sanPham as any);
      mockedPhieuNhapRepo.create.mockResolvedValue(MOCK_DATA.phieuNhap as any);

      await PhieuNhapController.create(mockRequest as Request, mockResponse as Response);

      expect(mockedPhieuNhapRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ma_phieu: 'PN_UI_001',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-23',
          nguoi_tao: 'Nhân viên kho',
          chi_tiet: expect.arrayContaining([
            expect.objectContaining({
              so_luong_theo_chung_tu: 12,
              so_luong_thuc_nhap: 11,
              gia_nhap: 1000000,
            }),
          ]),
        })
      );
      expect(statusMock).toHaveBeenCalledWith(201);
    });

    it('should return 404 if san pham not found', async () => {
      mockRequest = {
        body: {
          ma_phieu: 'PN001',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-23',
          chi_tiet: [
            {
              san_pham_id: 'non-existent-product',
              so_luong_theo_chung_tu: 10,
              so_luong_thuc_nhap: 10,
              gia_nhap: 1000000,
            },
          ],
        },
      };

      mockedSanPhamRepo.findById.mockResolvedValue(null);

      await PhieuNhapController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: expect.stringContaining('Sản phẩm'),
        })
      );
    });

    it('should return 500 on database error', async () => {
      mockRequest = {
        body: {
          ma_phieu: 'PN001',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-23',
          chi_tiet: [
            {
              san_pham_id: MOCK_DATA.sanPham.id,
              so_luong_theo_chung_tu: 10,
              so_luong_thuc_nhap: 10,
              gia_nhap: 1000000,
            },
          ],
        },
      };

      mockedSanPhamRepo.findById.mockResolvedValue(MOCK_DATA.sanPham as any);
      mockedPhieuNhapRepo.create.mockRejectedValue(new Error('DB Error'));

      // Suppress console.error for this test
      jest.spyOn(console, 'error').mockImplementation(() => { });

      await PhieuNhapController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('getById', () => {
    it('should return phieu by id with chi_tiet', async () => {
      mockRequest = {
        params: { id: MOCK_DATA.phieuNhap.id },
      };

      mockedPhieuNhapRepo.findById.mockResolvedValue(MOCK_DATA.phieuNhap as any);
      mockedChiTietRepo.findByPhieu.mockResolvedValue([MOCK_DATA.chiTietNhap] as any);

      await PhieuNhapController.getById(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            chi_tiet: expect.any(Array),
          }),
        })
      );
    });

    it('should return 404 if phieu not found', async () => {
      mockRequest = {
        params: { id: 'non-existent' },
      };

      mockedPhieuNhapRepo.findById.mockResolvedValue(null);

      await PhieuNhapController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });

    it('should return 500 on error', async () => {
      mockRequest = { params: { id: 'x' } };
      mockedPhieuNhapRepo.findById.mockRejectedValue(new Error('DB Error'));

      await PhieuNhapController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('getAll', () => {
    it('should return paginated list', async () => {
      mockRequest = {
        query: { page: '1', limit: '10' },
      };

      mockedPhieuNhapRepo.findAll.mockResolvedValue([MOCK_DATA.phieuNhap] as any);

      await PhieuNhapController.getAll(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          pagination: expect.objectContaining({
            page: 1,
            limit: 10,
            offset: 0,
          }),
        })
      );
    });

    it('should use default pagination values', async () => {
      mockRequest = { query: {} };

      mockedPhieuNhapRepo.findAll.mockResolvedValue([] as any);

      await PhieuNhapController.getAll(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: expect.objectContaining({
            page: 1,
            limit: 10,
          }),
        })
      );
    });

    it('should calculate offset correctly for page 3', async () => {
      mockRequest = { query: { page: '3', limit: '10' } };
      mockedPhieuNhapRepo.findAll.mockResolvedValue([] as any);

      await PhieuNhapController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockedPhieuNhapRepo.findAll).toHaveBeenCalledWith(10, 20);
    });
  });

  describe('delete', () => {
    it('should delete phieu successfully', async () => {
      mockRequest = {
        params: { id: MOCK_DATA.phieuNhap.id },
      };

      mockedPhieuNhapRepo.delete.mockResolvedValue(true);

      await PhieuNhapController.delete(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Xóa phiếu nhập kho thành công',
        })
      );
    });

    it('should return 404 if phieu not found', async () => {
      mockRequest = {
        params: { id: 'non-existent' },
      };

      mockedPhieuNhapRepo.delete.mockResolvedValue(false);

      await PhieuNhapController.delete(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });

  describe('update', () => {
    it('should update phieu nhap successfully', async () => {
      mockRequest = {
        params: { id: MOCK_DATA.phieuNhap.id },
        body: {
          ma_phieu: 'PN_UPDATED',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-25',
          nguoi_tao: 'User A',
          chi_tiet: [
            {
              san_pham_id: MOCK_DATA.sanPham.id,
              so_luong_theo_chung_tu: 2,
              so_luong_thuc_nhap: 2,
              gia_nhap: 500000,
            },
          ],
        },
      };

      mockedSanPhamRepo.findById.mockResolvedValue(MOCK_DATA.sanPham as any);
      mockedPhieuNhapRepo.update.mockResolvedValue({ ...MOCK_DATA.phieuNhap, ma_phieu: 'PN_UPDATED' } as any);

      await PhieuNhapController.update(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Cập nhật phiếu nhập kho thành công',
        })
      );
    });

    it('should return 404 when update target not found', async () => {
      mockRequest = {
        params: { id: 'non-existent' },
        body: {
          ma_phieu: 'PN_UPDATED',
          kho_id: MOCK_DATA.kho.id,
          ngay_nhap: '2026-04-25',
          chi_tiet: [
            {
              san_pham_id: MOCK_DATA.sanPham.id,
              so_luong_theo_chung_tu: 2,
              so_luong_thuc_nhap: 2,
              gia_nhap: 500000,
            },
          ],
        },
      };

      mockedSanPhamRepo.findById.mockResolvedValue(MOCK_DATA.sanPham as any);
      mockedPhieuNhapRepo.update.mockResolvedValue(null as any);

      await PhieuNhapController.update(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });
  });
});

/**
 * Unit tests cho SanPhamController
 */
describe('SanPhamController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jsonMock = jest.fn().mockReturnValue(undefined);
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockResponse = {
      json: jsonMock,
      status: statusMock,
    };

    mockRequest = {};
  });

  describe('create', () => {
    it('should create san pham successfully (201)', async () => {
      mockRequest = {
        body: {
          ma_sp: 'SP002',
          ten_sp: 'Chuột Logitech',
          mo_ta: 'Chuột không dây',
          gia_nhap: 500000,
        },
      };

      mockedSanPhamRepo.create.mockResolvedValue(MOCK_DATA.sanPham as any);

      await SanPhamController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Tạo sản phẩm thành công',
        })
      );
    });

    it('should return 400 if ten_sp is missing', async () => {
      mockRequest = {
        body: {
          ma_sp: 'SP003',
          gia_nhap: 1000000,
        },
      };

      await SanPhamController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
    });

    it('should return 400 if ma_sp is missing', async () => {
      mockRequest = {
        body: {
          ten_sp: 'Test',
          gia_nhap: 1000000,
        },
      };

      await SanPhamController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
    });

    it('should return 400 if gia_nhap is missing', async () => {
      mockRequest = {
        body: {
          ma_sp: 'SP001',
          ten_sp: 'Test',
        },
      };

      await SanPhamController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
    });

    it('should accept gia_nhap = 0 (not undefined)', async () => {
      mockRequest = {
        body: {
          ma_sp: 'SP_FREE',
          ten_sp: 'Free Item',
          gia_nhap: 0,
        },
      };

      mockedSanPhamRepo.create.mockResolvedValue({ ...MOCK_DATA.sanPham, gia_nhap: 0 } as any);

      await SanPhamController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
    });

    it('should return 500 on database error', async () => {
      mockRequest = {
        body: {
          ma_sp: 'SP001',
          ten_sp: 'Test',
          gia_nhap: 1000,
        },
      };

      mockedSanPhamRepo.create.mockRejectedValue(new Error('DB Error'));

      await SanPhamController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('getAll', () => {
    it('should return list of san pham with pagination', async () => {
      mockRequest = { query: { page: '1', limit: '50' } };

      mockedSanPhamRepo.findAll.mockResolvedValue([MOCK_DATA.sanPham] as any);

      await SanPhamController.getAll(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          pagination: expect.objectContaining({ page: 1, limit: 50 }),
        })
      );
    });

    it('should use default limit 50', async () => {
      mockRequest = { query: {} };
      mockedSanPhamRepo.findAll.mockResolvedValue([] as any);

      await SanPhamController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockedSanPhamRepo.findAll).toHaveBeenCalledWith(50, 0);
    });
  });

  describe('getById', () => {
    it('should return san pham by id', async () => {
      mockRequest = { params: { id: MOCK_DATA.sanPham.id } };

      mockedSanPhamRepo.findById.mockResolvedValue(MOCK_DATA.sanPham as any);

      await SanPhamController.getById(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({ ma_sp: 'SP001' }),
        })
      );
    });

    it('should return 404 if san pham not found', async () => {
      mockRequest = { params: { id: 'non-existent' } };

      mockedSanPhamRepo.findById.mockResolvedValue(null);

      await SanPhamController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
    });

    it('should return 500 on error', async () => {
      mockRequest = { params: { id: 'x' } };
      mockedSanPhamRepo.findById.mockRejectedValue(new Error('DB Error'));

      await SanPhamController.getById(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });
});

/**
 * Unit tests cho KhoController
 */
describe('KhoController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jsonMock = jest.fn().mockReturnValue(undefined);
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockResponse = {
      json: jsonMock,
      status: statusMock,
    };

    mockRequest = {};
  });

  describe('create', () => {
    it('should create kho successfully (201)', async () => {
      mockRequest = {
        body: {
          ten_kho: '  Kho Mới  ',
          dia_chi: '  123 Lê Lợi  ',
        },
      };

      mockedKhoRepo.create.mockResolvedValue(MOCK_DATA.kho as any);

      await KhoController.create(mockRequest as Request, mockResponse as Response);

      expect(mockedKhoRepo.create).toHaveBeenCalledWith({
        ten_kho: 'Kho Mới',
        dia_chi: '123 Lê Lợi',
      });
      expect(statusMock).toHaveBeenCalledWith(201);
    });

    it('should return 400 if ten_kho is missing', async () => {
      mockRequest = {
        body: {
          dia_chi: 'Địa chỉ test',
        },
      };

      await KhoController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
    });

    it('should return 400 if ten_kho is empty after trim', async () => {
      mockRequest = {
        body: {
          ten_kho: '   ',
          dia_chi: 'Địa chỉ test',
        },
      };

      await KhoController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
    });

    it('should return 500 on repository error', async () => {
      mockRequest = {
        body: {
          ten_kho: 'Kho Lỗi',
          dia_chi: 'Địa chỉ test',
        },
      };
      mockedKhoRepo.create.mockRejectedValue(new Error('DB Error'));

      await KhoController.create(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('getAll', () => {
    it('should return list of kho with pagination', async () => {
      mockRequest = { query: { page: '2', limit: '20' } };
      mockedKhoRepo.findAll.mockResolvedValue([MOCK_DATA.kho] as any);

      await KhoController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockedKhoRepo.findAll).toHaveBeenCalledWith(20, 20);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          pagination: expect.objectContaining({
            page: 2,
            limit: 20,
            offset: 20,
          }),
        })
      );
    });

    it('should use default pagination values', async () => {
      mockRequest = { query: {} };
      mockedKhoRepo.findAll.mockResolvedValue([] as any);

      await KhoController.getAll(mockRequest as Request, mockResponse as Response);

      expect(mockedKhoRepo.findAll).toHaveBeenCalledWith(50, 0);
    });

    it('should return 500 on repository error', async () => {
      mockRequest = { query: {} };
      mockedKhoRepo.findAll.mockRejectedValue(new Error('DB Error'));

      await KhoController.getAll(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });
});
