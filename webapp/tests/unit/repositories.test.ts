// Mock database connection BEFORE importing repository
jest.mock('../../src/database/connection', () => ({
  query: jest.fn(),
}));

import { PhieuNhapRepository, ChiTietRepository } from '../../src/models/phieuNhapRepository';
import { KhoRepository } from '../../src/models/khoRepository';
import { query } from '../../src/database/connection';
import { MOCK_DATA, createMockQueryResult } from './testHelpers';

const mockedQuery = query as jest.MockedFunction<typeof query>;

/**
 * Unit tests cho PhieuNhapRepository
 */
describe('PhieuNhapRepository', () => {
  const mockPhieu = MOCK_DATA.phieuNhap;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create phieu nhap with chi tiet successfully', async () => {
      const createData = {
        ma_phieu: 'PN001',
        kho_id: MOCK_DATA.kho.id,
        ngay_nhap: '2026-04-23',
        nguoi_tao: 'Trần Anh',
        ghi_chu: 'Ghi chú test',
        chi_tiet: [
          {
            san_pham_id: MOCK_DATA.sanPham.id,
            so_luong_theo_chung_tu: 10,
            so_luong_thuc_nhap: 10,
            gia_nhap: 15000000,
          },
        ],
      };

      // 1. INSERT phieu, 2. INSERT chi_tiet, 3. UPDATE tong_gia_tri, 4. SELECT phieu (findById)
      mockedQuery
        .mockResolvedValueOnce(createMockQueryResult([mockPhieu]) as any) // INSERT phieu
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // INSERT chi_tiet
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // UPDATE tong_gia_tri
        .mockResolvedValueOnce(createMockQueryResult([{ ...mockPhieu, tong_gia_tri: 150000000 }]) as any); // findById

      const result = await PhieuNhapRepository.create(createData);

      expect(result).not.toBeNull();
      expect(result.ma_phieu).toBe('PN001');
      expect(result.tong_gia_tri).toBe(150000000);
      expect(mockedQuery).toHaveBeenCalledTimes(4);
    });

    it('should calculate total value correctly with multiple chi tiet', async () => {
      const createData = {
        ma_phieu: 'PN002',
        kho_id: MOCK_DATA.kho.id,
        ngay_nhap: '2026-04-23',
        nguoi_tao: 'Trần Anh',
        chi_tiet: [
          {
            san_pham_id: MOCK_DATA.sanPham.id,
            so_luong_theo_chung_tu: 5,
            so_luong_thuc_nhap: 5,
            gia_nhap: 1000000,
          },
          {
            san_pham_id: MOCK_DATA.sanPham.id,
            so_luong_theo_chung_tu: 3,
            so_luong_thuc_nhap: 3,
            gia_nhap: 2000000,
          },
        ],
      };

      // Expected: (5 * 1000000) + (3 * 2000000) = 11000000
      const expectedTotal = 11000000;

      mockedQuery
        .mockResolvedValueOnce(createMockQueryResult([mockPhieu]) as any) // INSERT phieu
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // INSERT ct 1
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // INSERT ct 2
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // UPDATE tong_gia_tri
        .mockResolvedValueOnce(createMockQueryResult([{ ...mockPhieu, tong_gia_tri: expectedTotal }]) as any);

      const result = await PhieuNhapRepository.create(createData);

      expect(result.tong_gia_tri).toBe(expectedTotal);
      // Verify UPDATE query was called with correct total
      const updateCall = mockedQuery.mock.calls[3];
      expect(updateCall[0]).toContain('UPDATE phieu_nhap_kho SET tong_gia_tri');
      expect(updateCall[1]).toEqual([expectedTotal, mockPhieu.id]);
    });

    it('should throw error if findById returns null after creation', async () => {
      const createData = {
        ma_phieu: 'PN003',
        kho_id: MOCK_DATA.kho.id,
        ngay_nhap: '2026-04-23',
        chi_tiet: [],
      };

      mockedQuery
        .mockResolvedValueOnce(createMockQueryResult([mockPhieu]) as any) // INSERT phieu
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // UPDATE
        .mockResolvedValueOnce(createMockQueryResult([]) as any); // findById returns null

      await expect(PhieuNhapRepository.create(createData as any)).rejects.toThrow('Failed to create phiếu nhập');
    });

    it('should handle empty chi tiet array (total = 0)', async () => {
      const createData = {
        ma_phieu: 'PN_EMPTY',
        kho_id: MOCK_DATA.kho.id,
        ngay_nhap: '2026-04-23',
        chi_tiet: [],
      };

      mockedQuery
        .mockResolvedValueOnce(createMockQueryResult([mockPhieu]) as any)
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any)
        .mockResolvedValueOnce(createMockQueryResult([{ ...mockPhieu, tong_gia_tri: 0 }]) as any);

      const result = await PhieuNhapRepository.create(createData as any);

      expect(result.tong_gia_tri).toBe(0);
      const updateCall = mockedQuery.mock.calls[1];
      expect(updateCall[1]).toEqual([0, mockPhieu.id]);
    });
  });

  describe('findById', () => {
    it('should find phieu nhap by id', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([mockPhieu]) as any);

      const result = await PhieuNhapRepository.findById(mockPhieu.id);

      expect(result).not.toBeNull();
      expect(result?.ma_phieu).toBe('PN001');
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM phieu_nhap_kho WHERE id'),
        [mockPhieu.id]
      );
    });

    it('should return null if phieu not found', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      const result = await PhieuNhapRepository.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all phieu with pagination', async () => {
      const mockPhieus = [mockPhieu, { ...mockPhieu, id: 'id2', ma_phieu: 'PN002' }];
      mockedQuery.mockResolvedValue(createMockQueryResult(mockPhieus) as any);

      const result = await PhieuNhapRepository.findAll(10, 0);

      expect(result).toHaveLength(2);
      expect(result[0].ma_phieu).toBe('PN001');
      expect(result[1].ma_phieu).toBe('PN002');
    });

    it('should order by created_at descending', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([mockPhieu]) as any);

      await PhieuNhapRepository.findAll(10, 0);

      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY ngay_nhap DESC'),
        [10, 0]
      );
    });

    it('should use default limit and offset', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      await PhieuNhapRepository.findAll();

      expect(mockedQuery).toHaveBeenCalledWith(expect.any(String), [10, 0]);
    });
  });

  describe('findByKho', () => {
    it('should find all phieu by kho_id', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([mockPhieu]) as any);

      const result = await PhieuNhapRepository.findByKho(MOCK_DATA.kho.id);

      expect(result).toBeDefined();
      expect(result[0].kho_id).toBe(MOCK_DATA.kho.id);
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE kho_id'),
        [MOCK_DATA.kho.id, 10, 0]
      );
    });
  });

  describe('delete', () => {
    it('should delete phieu and chi tiet successfully', async () => {
      mockedQuery
        .mockResolvedValueOnce(createMockQueryResult([], 3) as any) // delete chi_tiet
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any); // delete phieu

      const result = await PhieuNhapRepository.delete(mockPhieu.id);

      expect(result).toBe(true);
      expect(mockedQuery).toHaveBeenCalledTimes(2);
      expect(mockedQuery.mock.calls[0][0]).toContain('DELETE FROM chi_tiet_nhap_kho');
      expect(mockedQuery.mock.calls[1][0]).toContain('DELETE FROM phieu_nhap_kho');
    });

    it('should return false if phieu not found', async () => {
      mockedQuery
        .mockResolvedValueOnce(createMockQueryResult([], 0) as any)
        .mockResolvedValueOnce(createMockQueryResult([], 0) as any);

      const result = await PhieuNhapRepository.delete('non-existent');

      expect(result).toBe(false);
    });
  });

  describe('update', () => {
    it('should return null if phieu not found', async () => {
      mockedQuery.mockResolvedValueOnce(createMockQueryResult([]) as any); // findById

      const result = await PhieuNhapRepository.update('not-found', {
        ma_phieu: 'PN001',
        kho_id: MOCK_DATA.kho.id,
        ngay_nhap: '2026-04-25',
        chi_tiet: [],
      } as any);

      expect(result).toBeNull();
    });

    it('should update phieu and replace chi tiet', async () => {
      const updateData = {
        ma_phieu: 'PN_UPDATED',
        kho_id: MOCK_DATA.kho.id,
        ngay_nhap: '2026-04-25',
        nguoi_tao: 'Editor',
        chi_tiet: [
          {
            san_pham_id: MOCK_DATA.sanPham.id,
            so_luong_theo_chung_tu: 2,
            so_luong_thuc_nhap: 2,
            gia_nhap: 500000,
          },
        ],
      };

      mockedQuery
        .mockResolvedValueOnce(createMockQueryResult([mockPhieu]) as any) // findById(exists)
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // UPDATE header
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // DELETE old details
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // INSERT detail
        .mockResolvedValueOnce(createMockQueryResult([], 1) as any) // UPDATE tong_gia_tri
        .mockResolvedValueOnce(createMockQueryResult([{ ...mockPhieu, ma_phieu: 'PN_UPDATED' }]) as any); // findById(return)

      const result = await PhieuNhapRepository.update(mockPhieu.id, updateData as any);

      expect(result).not.toBeNull();
      expect(result?.ma_phieu).toBe('PN_UPDATED');
      expect(mockedQuery).toHaveBeenCalledTimes(6);
    });
  });
});

/**
 * Unit tests cho ChiTietRepository
 */
describe('ChiTietRepository', () => {
  const mockChiTiet = MOCK_DATA.chiTietNhap;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findByPhieu', () => {
    it('should find all chi tiet by phieu_nhap_id', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([mockChiTiet]) as any);

      const result = await ChiTietRepository.findByPhieu(MOCK_DATA.phieuNhap.id);

      expect(result).toHaveLength(1);
      expect(result[0].phieu_nhap_id).toBe(MOCK_DATA.phieuNhap.id);
    });

    it('should return empty array if no chi tiet found', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      const result = await ChiTietRepository.findByPhieu('non-existent');

      expect(result).toEqual([]);
    });

    it('should join with san_pham to get product details', async () => {
      const enrichedChiTiet = {
        ...mockChiTiet,
        ten_sp: 'Laptop Dell',
        ma_sp: 'SP001',
      };
      mockedQuery.mockResolvedValue(createMockQueryResult([enrichedChiTiet]) as any);

      const result = await ChiTietRepository.findByPhieu(MOCK_DATA.phieuNhap.id);

      expect(result[0]).toHaveProperty('ten_sp');
      expect(result[0]).toHaveProperty('ma_sp');
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('JOIN san_pham'),
        [MOCK_DATA.phieuNhap.id]
      );
    });
  });
});

/**
 * Unit tests cho KhoRepository
 */
describe('KhoRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create kho successfully', async () => {
      const createData = {
        ten_kho: 'Kho Tân Bình',
        dia_chi: '123 Cộng Hòa',
      };
      mockedQuery.mockResolvedValue(createMockQueryResult([{ ...MOCK_DATA.kho, ...createData }]) as any);

      const result = await KhoRepository.create(createData);

      expect(result.ten_kho).toBe('Kho Tân Bình');
      expect(result.dia_chi).toBe('123 Cộng Hòa');
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO kho'),
        [createData.ten_kho, createData.dia_chi]
      );
    });

    it('should save null when dia_chi is undefined', async () => {
      const createData = {
        ten_kho: 'Kho Không Địa Chỉ',
        dia_chi: undefined,
      };
      mockedQuery.mockResolvedValue(createMockQueryResult([{ ...MOCK_DATA.kho, ten_kho: createData.ten_kho, dia_chi: null }]) as any);

      await KhoRepository.create(createData);

      expect(mockedQuery).toHaveBeenCalledWith(expect.any(String), [createData.ten_kho, null]);
    });
  });

  describe('findAll', () => {
    it('should return kho list with pagination', async () => {
      const rows = [MOCK_DATA.kho, { ...MOCK_DATA.kho, id: '550e8400-e29b-41d4-a716-446655440111', ten_kho: 'Kho phụ' }];
      mockedQuery.mockResolvedValue(createMockQueryResult(rows) as any);

      const result = await KhoRepository.findAll(10, 5);

      expect(result).toHaveLength(2);
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY created_at DESC LIMIT $1 OFFSET $2'),
        [10, 5]
      );
    });

    it('should use default pagination values', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      await KhoRepository.findAll();

      expect(mockedQuery).toHaveBeenCalledWith(expect.any(String), [50, 0]);
    });
  });
});
