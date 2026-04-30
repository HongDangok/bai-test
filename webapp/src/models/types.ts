export interface Kho {
  id: string;
  ten_kho: string;
  dia_chi?: string;
  created_at: Date;
  updated_at: Date;
}

export interface SanPham {
  id: string;
  ma_sp: string;
  ten_sp: string;
  mo_ta?: string;
  gia_nhap: number;
  don_vi_tinh?: string; // Ví dụ: kg, hộp, chai, cái, lít, etc.
  created_at: Date;
  updated_at: Date;
}

export interface PhieuNhapKho {
  id: string;
  ma_phieu: string;
  kho_id: string;
  ngay_nhap: Date;
  nguoi_tao?: string;
  tong_gia_tri: number;
  ghi_chu?: string;

  // Thông tin chung (đầu phiếu) - Mẫu C21-HD
  don_vi?: string; // Đơn vị: Tên cơ quan/doanh nghiệp lập phiếu
  bo_phan?: string; // Bộ phận: Phòng ban thực hiện nhập kho
  ma_don_vi_sdns?: string; // Mã đơn vị sử dụng ngân sách
  so_phieu?: string; // Số: Số thứ tự của phiếu nhập kho
  no_tk?: string; // Nợ - tài khoản kế toán đối ứng
  co_tk?: string; // Có - tài khoản kế toán đối ứng
  mau_so?: string; // Mẫu số (mặc định C21-HD)

  // Thông tin giao dịch nhập kho
  ho_ten_nguoi_giao?: string; // Họ và tên người giao hàng
  dia_chi_bo_phan?: string; // Địa chỉ (bộ phận) của người giao
  theo_chung_tu_loai?: string; // Theo ... (hóa đơn / hợp đồng / quyết định...)
  theo_chung_tu_so?: string; // số ...
  theo_chung_tu_ngay?: string; // ngày ... tháng ... năm ...
  theo_chung_tu_cua?: string; // của ...
  xuat_tai_kho?: string; // Xuất tại kho (nếu là chuyển kho nội bộ)
  dia_diem?: string; // Địa điểm nhập hàng

  // Cuối phiếu
  tong_tien_bang_chu?: string; // Tổng số tiền viết bằng chữ
  so_chung_tu_goc_kem_theo?: string; // Số chứng từ gốc kèm theo
  ngay_hoan_tat?: string; // Ngày, tháng, năm hoàn tất phiếu (YYYY-MM-DD)

  created_at: Date;
  updated_at: Date;
}

export interface ChiTietNhapKho {
  id: string;
  phieu_nhap_id: string;
  san_pham_id: string;
  so_luong_theo_chung_tu: number; // Số lượng ghi trên chứng từ
  so_luong_thuc_nhap: number; // Số lượng thực tế nhập vào kho
  gia_nhap: number;
  thanh_tien: number;

  // Bổ sung theo Mẫu C21-HD
  so_tt?: number; // Cột A: Số thứ tự dòng
  ten_quy_cach?: string; // Cột B: Tên, nhãn hiệu, quy cách, phẩm chất
  ma_so?: string; // Cột C: Mã số vật tư/hàng hóa
  don_vi_tinh?: string; // Cột D: Đơn vị tính

  created_at: Date;
  updated_at: Date;
}

export interface CreatePhieuNhapKhoDTO {
  ma_phieu: string;
  kho_id: string;
  ngay_nhap: string; // YYYY-MM-DD
  nguoi_tao?: string;
  ghi_chu?: string;

  // Thông tin chung
  don_vi?: string;
  bo_phan?: string;
  ma_don_vi_sdns?: string;
  so_phieu?: string;
  no_tk?: string;
  co_tk?: string;
  mau_so?: string;

  // Thông tin giao dịch
  ho_ten_nguoi_giao?: string;
  dia_chi_bo_phan?: string;
  theo_chung_tu_loai?: string;
  theo_chung_tu_so?: string;
  theo_chung_tu_ngay?: string;
  theo_chung_tu_cua?: string;
  xuat_tai_kho?: string;
  dia_diem?: string;

  // Cuối phiếu
  tong_tien_bang_chu?: string;
  so_chung_tu_goc_kem_theo?: string;
  ngay_hoan_tat?: string;

  chi_tiet: CreateChiTietDTO[];
}

export interface CreateChiTietDTO {
  san_pham_id: string;
  so_luong_theo_chung_tu: number; // Số lượng ghi trên chứng từ
  so_luong_thuc_nhap: number; // Số lượng thực tế nhập vào kho
  gia_nhap: number;

  // Bổ sung theo Mẫu C21-HD
  so_tt?: number;
  ten_quy_cach?: string;
  ma_so?: string;
  don_vi_tinh?: string;
}
