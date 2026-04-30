// Mock database connection BEFORE importing repository
jest.mock('../../src/database/connection', () => ({
  query: jest.fn(),
}));

import { SanPhamRepository } from '../../src/models/sanPhamRepository';
import { query } from '../../src/database/connection';
import { MOCK_DATA, createMockQueryResult } from './testHelpers';

const mockedQuery = query as jest.MockedFunction<typeof query>;

/**
 * Unit tests cho SanPhamRepository
 */
describe('SanPhamRepository', () => {
  const mockSanPham = MOCK_DATA.sanPham;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new san pham successfully', async () => {
      const newSanPham = {
        ma_sp: 'SP002',
        ten_sp: 'Chuột Logitech',
        mo_ta: 'Chuột không dây',
        gia_nhap: 500000,
        don_vi_tinh: 'cái',
      };

      const created = { ...mockSanPham, ...newSanPham };
      mockedQuery.mockResolvedValue(createMockQueryResult([created]) as any);

      const result = await SanPhamRepository.create(newSanPham);

      expect(result).toHaveProperty('id');
      expect(result.ma_sp).toBe('SP002');
      expect(result.ten_sp).toBe('Chuột Logitech');
      expect(mockedQuery).toHaveBeenCalledTimes(1);
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO san_pham'),
        expect.arrayContaining(['SP002', 'Chuột Logitech'])
      );
    });

    it('should pass all required fields to the query', async () => {
      const newSanPham = {
        ma_sp: 'SP003',
        ten_sp: 'Bàn phím',
        mo_ta: 'Bàn phím cơ',
        gia_nhap: 800000,
        don_vi_tinh: 'cái',
      };

      mockedQuery.mockResolvedValue(createMockQueryResult([{ ...mockSanPham, ...newSanPham }]) as any);

      await SanPhamRepository.create(newSanPham);

      const params = (mockedQuery.mock.calls[0][1] as any[]);
      expect(params).toContain('SP003');
      expect(params).toContain('Bàn phím');
      expect(params).toContain('Bàn phím cơ');
      expect(params).toContain(800000);
      expect(params).toContain('cái');
    });
  });

  describe('findById', () => {
    it('should find san pham by id', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([mockSanPham]) as any);

      const result = await SanPhamRepository.findById(mockSanPham.id);

      expect(result).not.toBeNull();
      expect(result?.ma_sp).toBe('SP001');
      expect(result?.ten_sp).toBe('Laptop Dell');
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM san_pham WHERE id'),
        [mockSanPham.id]
      );
    });

    it('should return null if san pham not found', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      const result = await SanPhamRepository.findById('non-existent-id');

      expect(result).toBeNull();
    });
  });

  describe('findByMaSp', () => {
    it('should find san pham by ma_sp', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([mockSanPham]) as any);

      const result = await SanPhamRepository.findByMaSp('SP001');

      expect(result).not.toBeNull();
      expect(result?.id).toBe(mockSanPham.id);
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE ma_sp'),
        ['SP001']
      );
    });

    it('should return null if ma_sp not found', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      const result = await SanPhamRepository.findByMaSp('SP999');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all san phams with pagination', async () => {
      const mockResults = [mockSanPham, { ...mockSanPham, id: 'id2', ma_sp: 'SP002' }];
      mockedQuery.mockResolvedValue(createMockQueryResult(mockResults) as any);

      const result = await SanPhamRepository.findAll(10, 0);

      expect(result).toHaveLength(2);
      expect(result[0].ma_sp).toBe('SP001');
      expect(result[1].ma_sp).toBe('SP002');
    });

    it('should apply limit and offset correctly', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([mockSanPham]) as any);

      await SanPhamRepository.findAll(5, 10);

      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('LIMIT $1 OFFSET $2'),
        [5, 10]
      );
    });

    it('should use default limit and offset', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      await SanPhamRepository.findAll();

      expect(mockedQuery).toHaveBeenCalledWith(
        expect.any(String),
        [50, 0]
      );
    });
  });

  describe('update', () => {
    it('should update san pham successfully', async () => {
      const updateData = {
        ten_sp: 'Laptop Dell XPS 15',
        gia_nhap: 20000000,
      };
      const updatedSanPham = { ...mockSanPham, ...updateData };
      mockedQuery.mockResolvedValue(createMockQueryResult([updatedSanPham]) as any);

      const result = await SanPhamRepository.update(mockSanPham.id, updateData);

      expect(result).not.toBeNull();
      expect(result?.ten_sp).toBe('Laptop Dell XPS 15');
      expect(result?.gia_nhap).toBe(20000000);
    });

    it('should return null when updating non-existent san pham', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([]) as any);

      const result = await SanPhamRepository.update('non-existent', { ten_sp: 'X' });

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete san pham successfully', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([], 1) as any);

      const result = await SanPhamRepository.delete(mockSanPham.id);

      expect(result).toBe(true);
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('DELETE FROM san_pham'),
        [mockSanPham.id]
      );
    });

    it('should return false if san pham not found', async () => {
      mockedQuery.mockResolvedValue(createMockQueryResult([], 0) as any);

      const result = await SanPhamRepository.delete('non-existent-id');

      expect(result).toBe(false);
    });
  });
});
