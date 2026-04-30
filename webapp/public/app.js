const chiTietBody = document.getElementById('chiTietBody');
const addRowBtn = document.getElementById('addRowBtn');
const tongGiaTriEl = document.getElementById('tongGiaTri');
const tongTienBangChuEl = document.getElementById('tong_tien_bang_chu');
const form = document.getElementById('phieuNhapForm');
const resultBox = document.getElementById('resultBox');
const resultStatus = document.getElementById('resultStatus');
const summaryRowsEl = document.getElementById('summaryRows');
const summaryQuantityEl = document.getElementById('summaryQuantity');
const summaryTotalEl = document.getElementById('summaryTotal');
const submitBtn = document.getElementById('submitBtn');
const scrollTopBtn = document.getElementById('scrollTopBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formModeText = document.getElementById('formModeText');
const loadPhieuNhapBtn = document.getElementById('loadPhieuNhapBtn');
const phieuNhapListEl = document.getElementById('phieuNhapList');
const khoIdInput = document.getElementById('kho_id');
const khoOptions = document.getElementById('khoOptions');
const khoHelpText = document.getElementById('khoHelpText');
const quickAddKhoBtn = document.getElementById('quickAddKhoBtn');
const sanPhamOptions = document.getElementById('sanPhamOptions');
let khoLoaded = false;
let sanPhamLoaded = false;
let editingPhieuId = null;
let expandedPhieuId = null;
const phieuDetailCache = new Map();

if (form) {
    // Dùng validatePayload để hiển thị lỗi rõ ràng hơn thay vì popup mặc định của browser.
    form.noValidate = true;
}

function setResultStatus(message) {
    if (resultStatus) resultStatus.textContent = message;
}

function setResultBox(message) {
    if (resultBox) resultBox.textContent = message;
}

function buildFriendlyResultMessage(data, responseOk, isEditing) {
    if (!responseOk) {
        return data?.message || 'Không thể lưu phiếu nhập. Vui lòng kiểm tra dữ liệu.';
    }
    if (data?.message) return data.message;
    return isEditing ? 'Đã cập nhật phiếu nhập thành công.' : 'Đã lưu phiếu nhập thành công.';
}

function formatNumber(value) {
    return new Intl.NumberFormat('vi-VN').format(value || 0);
}

function isUuid(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || '').trim());
}

// ==== Chuyển số thành chữ tiếng Việt (VND) ====
const DV = ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function readThreeDigits(n, full) {
    const tram = Math.floor(n / 100);
    const chuc = Math.floor((n % 100) / 10);
    const donVi = n % 10;
    let result = '';

    if (full || tram > 0) {
        result += DV[tram] + ' trăm';
        if (chuc === 0 && donVi > 0) result += ' lẻ';
    }
    if (chuc > 1) {
        result += ' ' + DV[chuc] + ' mươi';
        if (donVi === 1) result += ' mốt';
        else if (donVi === 5) result += ' lăm';
        else if (donVi > 0) result += ' ' + DV[donVi];
    } else if (chuc === 1) {
        result += ' mười';
        if (donVi === 5) result += ' lăm';
        else if (donVi > 0) result += ' ' + DV[donVi];
    } else if (chuc === 0 && donVi > 0) {
        result += ' ' + DV[donVi];
    }
    return result.trim();
}

function numberToVietnameseWords(num) {
    num = Math.floor(Number(num) || 0);
    if (num === 0) return 'Không đồng';
    if (num < 0) return 'Âm ' + numberToVietnameseWords(-num);

    const chunks = [];
    while (num > 0) {
        chunks.push(num % 1000);
        num = Math.floor(num / 1000);
    }
    // chunks[0]=units, [1]=thousand, [2]=million, [3]=billion, [4]=thousand billion
    const scales = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];
    let result = '';
    for (let i = chunks.length - 1; i >= 0; i--) {
        const part = chunks[i];
        if (part === 0) {
            // Avoid consecutive scale skip producing double spaces; if higher-order chunk exists, still include scale label when "tỷ" boundary
            continue;
        }
        const isFull = i !== chunks.length - 1;
        const words = readThreeDigits(part, isFull);
        result += ' ' + words + (scales[i] ? ' ' + scales[i] : '');
    }
    result = result.trim().replace(/\s+/g, ' ');
    // Capitalize first letter
    result = result.charAt(0).toUpperCase() + result.slice(1);
    return result + ' đồng';
}

// ==== Table rows ====
function createRow() {
    const tr = document.createElement('tr');
    tr.innerHTML = `
    <td class="stt-cell"><span class="so_tt">1</span></td>
    <td><input type="text" class="ten_quy_cach" placeholder="Tên, nhãn hiệu, quy cách, phẩm chất..." /></td>
    <td><input type="text" class="ma_so" placeholder="Mã số" /></td>
    <td><input type="text" class="don_vi_tinh" placeholder="cái, kg, m..." /></td>
    <td><input type="number" min="0" class="so_luong_theo_chung_tu" /></td>
    <td><input type="number" min="0" class="so_luong_thuc_nhap" required /></td>
    <td><input type="number" min="0" class="gia_nhap" required /></td>
    <td class="thanh-tien-cell"><span class="thanh_tien">0</span></td>
    <td><input type="text" class="san_pham_id" placeholder="UUID sản phẩm" required /></td>
    <td>
      <button type="button" class="secondary-btn quick-add-product-btn">+ SP</button>
      <button type="button" class="remove-btn">Xóa</button>
    </td>
  `;

    const sanPhamInput = tr.querySelector('.san_pham_id');
    if (sanPhamInput) {
        sanPhamInput.setAttribute('list', 'sanPhamOptions');
        sanPhamInput.addEventListener('focus', loadSanPhamOptions);
        sanPhamInput.addEventListener('click', loadSanPhamOptions);
    }

    const inputs = tr.querySelectorAll('input');
    inputs.forEach((input) => {
        input.addEventListener('input', () => {
            updateRowTotal(tr);
            updateTongGiaTri();
        });
    });

    tr.querySelector('.remove-btn').addEventListener('click', () => {
        tr.remove();
        renumberRows();
        updateTongGiaTri();
    });

    return tr;
}

function renumberRows() {
    const rows = chiTietBody.querySelectorAll('tr');
    rows.forEach((row, idx) => {
        row.querySelector('.so_tt').textContent = String(idx + 1);
    });
}

function updateRowTotal(row) {
    const soLuongThucNhap = Number(row.querySelector('.so_luong_thuc_nhap').value || 0);
    const giaNhap = Number(row.querySelector('.gia_nhap').value || 0);
    const thanhTien = soLuongThucNhap * giaNhap;
    row.querySelector('.thanh_tien').textContent = formatNumber(thanhTien);
}

function updateTongGiaTri() {
    const rows = chiTietBody.querySelectorAll('tr');
    let total = 0;
    let quantity = 0;
    rows.forEach((row) => {
        const soLuongThucNhap = Number(row.querySelector('.so_luong_thuc_nhap').value || 0);
        const giaNhap = Number(row.querySelector('.gia_nhap').value || 0);
        quantity += soLuongThucNhap;
        total += soLuongThucNhap * giaNhap;
    });
    tongGiaTriEl.textContent = formatNumber(total);
    if (summaryRowsEl) summaryRowsEl.textContent = String(rows.length);
    if (summaryQuantityEl) summaryQuantityEl.textContent = formatNumber(quantity);
    if (summaryTotalEl) summaryTotalEl.textContent = `${formatNumber(total)} đ`;
    // Auto-fill "tổng tiền bằng chữ" if user hasn't manually edited it
    if (tongTienBangChuEl && !tongTienBangChuEl.dataset.manual) {
        tongTienBangChuEl.value = numberToVietnameseWords(total);
    }
}

if (tongTienBangChuEl) {
    tongTienBangChuEl.addEventListener('input', () => {
        tongTienBangChuEl.dataset.manual = '1';
    });
}

function getChiTietPayload() {
    const rows = chiTietBody.querySelectorAll('tr');
    return Array.from(rows).map((row, idx) => {
        const obj = {
            san_pham_id: row.querySelector('.san_pham_id').value.trim(),
            so_luong_theo_chung_tu: Number(row.querySelector('.so_luong_theo_chung_tu').value || 0),
            so_luong_thuc_nhap: Number(row.querySelector('.so_luong_thuc_nhap').value || 0),
            gia_nhap: Number(row.querySelector('.gia_nhap').value || 0),
            so_tt: idx + 1,
        };
        const tenQuyCach = row.querySelector('.ten_quy_cach').value.trim();
        const maSo = row.querySelector('.ma_so').value.trim();
        const dvt = row.querySelector('.don_vi_tinh').value.trim();
        if (tenQuyCach) obj.ten_quy_cach = tenQuyCach;
        if (maSo) obj.ma_so = maSo;
        if (dvt) obj.don_vi_tinh = dvt;
        return obj;
    });
}

async function resolveKhoIdInput(rawKhoInput) {
    const input = String(rawKhoInput || '').trim();
    if (!input) return null;
    if (isUuid(input)) return input;

    const response = await fetch('/api/v1/kho?limit=500');
    const data = await response.json();
    const khos = Array.isArray(data?.data) ? data.data : [];
    const lowered = input.toLowerCase();
    const matched = khos.find((kho) =>
        String(kho.id || '').toLowerCase() === lowered ||
        String(kho.ten_kho || '').toLowerCase() === lowered
    );
    return matched?.id || null;
}

async function resolveSanPhamIdInput(rawSanPhamInput) {
    const input = String(rawSanPhamInput || '').trim();
    if (!input) return null;
    if (isUuid(input)) return input;

    const response = await fetch('/api/v1/san-pham?limit=1000');
    const data = await response.json();
    const sanPhams = Array.isArray(data?.data) ? data.data : [];
    const lowered = input.toLowerCase();
    const matched = sanPhams.find((sp) =>
        String(sp.id || '').toLowerCase() === lowered ||
        String(sp.ma_sp || '').toLowerCase() === lowered ||
        String(sp.ten_sp || '').toLowerCase() === lowered
    );
    return matched?.id || null;
}

async function normalizePayloadIds(payload) {
    const normalized = {
        ...payload,
        chi_tiet: Array.isArray(payload.chi_tiet) ? payload.chi_tiet.map((item) => ({ ...item })) : [],
    };

    const resolvedKhoId = await resolveKhoIdInput(payload.kho_id);
    if (!resolvedKhoId) {
        return { ok: false, message: 'Không tìm thấy kho từ Kho ID đã nhập. Hãy nhập UUID kho hoặc tên kho có sẵn, hoặc bấm "+ Thêm kho nhanh".' };
    }
    normalized.kho_id = resolvedKhoId;
    setInputValue('kho_id', resolvedKhoId);

    const rows = chiTietBody.querySelectorAll('tr');
    for (let i = 0; i < normalized.chi_tiet.length; i += 1) {
        const item = normalized.chi_tiet[i];
        const resolvedSanPhamId = await resolveSanPhamIdInput(item.san_pham_id);
        if (!resolvedSanPhamId) {
            return { ok: false, message: `Dòng ${i + 1}: không tìm thấy sản phẩm từ giá trị đã nhập. Hãy nhập UUID, mã SP, tên SP có sẵn hoặc bấm "+ SP".` };
        }
        item.san_pham_id = resolvedSanPhamId;
        const row = rows[i];
        const inputEl = row?.querySelector('.san_pham_id');
        if (inputEl instanceof HTMLInputElement) inputEl.value = resolvedSanPhamId;
    }

    return { ok: true, payload: normalized };
}

function getFieldValue(id, { asNumber = false } = {}) {
    const el = document.getElementById(id);
    if (!el) return undefined;
    const v = (el.value || '').trim();
    if (!v) return undefined;
    if (asNumber) {
        const n = Number(v);
        return Number.isFinite(n) ? n : undefined;
    }
    return v;
}

function sanitizeText(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDateOnly(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('vi-VN');
}

function formatDateForInput(value) {
    if (!value) return '';
    const raw = String(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

    const d = new Date(value);
    if (Number.isNaN(d.getTime())) {
        const matched = raw.match(/^(\d{4}-\d{2}-\d{2})/);
        return matched ? matched[1] : '';
    }

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateParts(value) {
    if (!value) return { day: '', month: '', year: '' };
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return { day: '', month: '', year: '' };
    return {
        day: String(d.getDate()).padStart(2, '0'),
        month: String(d.getMonth() + 1).padStart(2, '0'),
        year: String(d.getFullYear()),
    };
}

function splitDateText(value) {
    const full = formatDateOnly(value);
    if (!full) return '';
    const parts = full.split('/');
    if (parts.length !== 3) return '';
    return `${parts[0]} tháng ${parts[1]} năm ${parts[2]}`;
}

function formatMoney(value) {
    return `${formatNumber(Number(value) || 0)} đ`;
}

function waitForRenderFrames(frameCount = 2) {
    return new Promise((resolve) => {
        const step = (remaining) => {
            if (remaining <= 0) {
                resolve();
                return;
            }
            window.requestAnimationFrame(() => step(remaining - 1));
        };
        step(frameCount);
    });
}

function buildChiTietRows(phieu) {
    const chiTiet = Array.isArray(phieu?.chi_tiet) ? phieu.chi_tiet : [];
    if (chiTiet.length === 0) {
        return '<tr><td colspan="8" class="empty-cell">Không có dòng chi tiết.</td></tr>';
    }
    return chiTiet
        .map((ct, idx) => {
            const soLuongTheoChungTu = Number(ct.so_luong_theo_chung_tu) || 0;
            const soLuongThucNhap = Number(ct.so_luong_thuc_nhap) || 0;
            const giaNhap = Number(ct.gia_nhap) || 0;
            const thanhTien = soLuongThucNhap * giaNhap;
            return `
                <tr>
                    <td>${idx + 1}</td>
                    <td>${sanitizeText(ct.ten_quy_cach || '')}</td>
                    <td>${sanitizeText(ct.ma_so || '')}</td>
                    <td>${sanitizeText(ct.don_vi_tinh || '')}</td>
                    <td class="number-cell">${formatNumber(soLuongTheoChungTu)}</td>
                    <td class="number-cell">${formatNumber(soLuongThucNhap)}</td>
                    <td class="number-cell">${formatMoney(giaNhap)}</td>
                    <td class="number-cell">${formatMoney(thanhTien)}</td>
                </tr>
            `;
        })
        .join('');
}

function renderPhieuDetailContent(phieu) {
    const ngayNhap = formatDateParts(phieu.ngay_nhap);
    const ngayHoanTat = formatDateParts(phieu.ngay_hoan_tat || phieu.ngay_nhap);
    const tongGiaTri = Number(phieu.tong_gia_tri) || 0;
    const tongTienBangChu = phieu.tong_tien_bang_chu || numberToVietnameseWords(tongGiaTri);
    const theoChungTuNgay = splitDateText(phieu.theo_chung_tu_ngay);

    return `
        <div class="phieu-paper">
            <div class="paper-top">
                <div class="paper-left">
                    <div><strong>Đơn vị:</strong> ${sanitizeText(phieu.don_vi || '')}</div>
                    <div><strong>Bộ phận:</strong> ${sanitizeText(phieu.bo_phan || '')}</div>
                </div>
                <div class="paper-right">
                    <div><strong>Mẫu số 01 - VT</strong></div>
                    <div class="paper-note">(Ban hành theo Thông tư số 200/2014/TT-BTC<br/>Ngày 22/12/2014 của Bộ Tài chính)</div>
                </div>
            </div>

            <h3 class="paper-title">PHIẾU NHẬP KHO</h3>

            <div class="paper-line">
                <span>Ngày ${sanitizeText(ngayNhap.day)} tháng ${sanitizeText(ngayNhap.month)} năm ${sanitizeText(ngayNhap.year)}</span>
                <span><strong>Nợ:</strong> ${sanitizeText(phieu.no_tk || '')}</span>
            </div>
            <div class="paper-line">
                <span><strong>Số:</strong> ${sanitizeText(phieu.so_phieu || phieu.ma_phieu || '')}</span>
                <span><strong>Có:</strong> ${sanitizeText(phieu.co_tk || '')}</span>
            </div>

            <div class="paper-meta">
                <div>- Họ và tên người giao: ${sanitizeText(phieu.ho_ten_nguoi_giao || '')}</div>
                <div>- Theo ${sanitizeText(phieu.theo_chung_tu_loai || '')} số ${sanitizeText(phieu.theo_chung_tu_so || '')} ngày ${sanitizeText(theoChungTuNgay)} của ${sanitizeText(phieu.theo_chung_tu_cua || '')}</div>
                <div>- Nhập tại kho: ${sanitizeText(phieu.xuat_tai_kho || '')} | địa điểm: ${sanitizeText(phieu.dia_diem || '')}</div>
            </div>

            <table class="paper-table">
                <colgroup>
                    <col class="col-stt" />
                    <col class="col-ten" />
                    <col class="col-ma" />
                    <col class="col-dvt" />
                    <col class="col-qty" />
                    <col class="col-qty" />
                    <col class="col-don-gia" />
                    <col class="col-thanh-tien" />
                </colgroup>
                <thead>
                    <tr>
                        <th rowspan="2">S<br/>T<br/>T</th>
                        <th rowspan="2">Tên, nhãn hiệu, quy cách, phẩm chất vật tư, dụng cụ sản phẩm, hàng hoá</th>
                        <th rowspan="2">Mã số</th>
                        <th rowspan="2">Đơn vị tính</th>
                        <th colspan="2">Số lượng</th>
                        <th rowspan="2">Đơn giá</th>
                        <th rowspan="2">Thành tiền</th>
                    </tr>
                    <tr>
                        <th>Theo chứng từ</th>
                        <th>Thực nhập</th>
                    </tr>
                    <tr class="paper-col-index">
                        <th>A</th>
                        <th>B</th>
                        <th>C</th>
                        <th>D</th>
                        <th>1</th>
                        <th>2</th>
                        <th>3</th>
                        <th>4</th>
                    </tr>
                </thead>
                <tbody>
                    ${buildChiTietRows(phieu)}
                    <tr class="paper-sum-row">
                        <td></td>
                        <td><strong>Cộng</strong></td>
                        <td>x</td>
                        <td>x</td>
                        <td>x</td>
                        <td>x</td>
                        <td>x</td>
                        <td class="number-cell"><strong>${formatMoney(tongGiaTri)}</strong></td>
                    </tr>
                </tbody>
            </table>

            <div class="paper-foot">
                <div>- Tổng số tiền (viết bằng chữ): ${sanitizeText(tongTienBangChu)}</div>
                <div>- Số chứng từ gốc kèm theo: ${sanitizeText(phieu.so_chung_tu_goc_kem_theo || '')}</div>
            </div>

            <div class="paper-date-right">
                Ngày ${sanitizeText(ngayHoanTat.day)} tháng ${sanitizeText(ngayHoanTat.month)} năm ${sanitizeText(ngayHoanTat.year)}
            </div>
            <div class="paper-sign">
                <div>
                    <div class="paper-sign-title">Người lập phiếu</div>
                    <div class="paper-sign-note">(Ký, họ tên)</div>
                    <div class="paper-sign-blank"></div>
                </div>
                <div>
                    <div class="paper-sign-title">Người giao hàng</div>
                    <div class="paper-sign-note">(Ký, họ tên)</div>
                    <div class="paper-sign-blank"></div>
                </div>
                <div>
                    <div class="paper-sign-title">Thủ kho</div>
                    <div class="paper-sign-note">(Ký, họ tên)</div>
                    <div class="paper-sign-blank"></div>
                </div>
                <div>
                    <div class="paper-sign-title">Kế toán trưởng</div>
                    <div class="paper-sign-note">(Hoặc bộ phận có nhu cầu nhập)<br/>(Ký, họ tên)</div>
                    <div class="paper-sign-blank"></div>
                </div>
            </div>
        </div>
    `;
}

async function downloadPhieuPdf(phieu) {
    if (typeof window.html2pdf !== 'function') {
        alert('Chưa tải được thư viện xuất PDF. Vui lòng tải lại trang và thử lại.');
        return;
    }

    const fileName = `Phieu_nhap_${phieu.ma_phieu || phieu.id || 'chi_tiet'}.pdf`;
    const tempContainer = document.createElement('div');
    tempContainer.className = 'pdf-export-root';
    tempContainer.innerHTML = renderPhieuDetailContent(phieu);
    document.body.appendChild(tempContainer);

    const exportNode = tempContainer.querySelector('.phieu-paper');
    if (!exportNode) {
        tempContainer.remove();
        alert('Không thể tạo nội dung PDF.');
        return;
    }

    const options = {
        margin: [8, 8, 8, 8],
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'] },
    };

    try {
        await waitForRenderFrames(2);
        await window.html2pdf().set(options).from(exportNode).save();
    } catch (error) {
        alert(`Xuất PDF thất bại: ${error.message}`);
    } finally {
        tempContainer.remove();
    }
}

function setFormMode(editing) {
    if (editing) {
        if (submitBtn) submitBtn.textContent = 'Cập nhật phiếu nhập';
        if (cancelEditBtn) cancelEditBtn.style.display = 'inline-block';
        if (formModeText) formModeText.textContent = 'Đang ở chế độ sửa. Bấm "Cập nhật phiếu nhập" để lưu thay đổi.';
    } else {
        if (submitBtn) submitBtn.textContent = 'Lưu phiếu nhập';
        if (cancelEditBtn) cancelEditBtn.style.display = 'none';
        if (formModeText) formModeText.textContent = 'Kiểm tra lại danh sách hàng hóa và các trường bắt buộc trước khi gửi.';
    }
}

function clearRows() {
    chiTietBody.innerHTML = '';
}

function clearFormForCreateMode() {
    form.reset();
    clearRows();
    chiTietBody.appendChild(createRow());
    renumberRows();
    updateTongGiaTri();
    if (tongTienBangChuEl) tongTienBangChuEl.dataset.manual = '';

    const today = new Date().toISOString().slice(0, 10);
    const ngayNhap = document.getElementById('ngay_nhap');
    if (ngayNhap && !ngayNhap.value) ngayNhap.value = today;
    const ngayHoanTat = document.getElementById('ngay_hoan_tat');
    if (ngayHoanTat && !ngayHoanTat.value) ngayHoanTat.value = today;

    editingPhieuId = null;
    setFormMode(false);
}

function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = value ?? '';
}

async function fetchPhieuDetail(id) {
    try {
        const response = await fetch(`/api/v1/phieu-nhap/${id}`);
        const data = await response.json();
        if (!response.ok || !data?.data) {
            return { ok: false, message: data?.message || 'Không tải được chi tiết phiếu.' };
        }
        return { ok: true, payload: data.data };
    } catch (error) {
        return { ok: false, message: `Lỗi tải chi tiết: ${error.message}` };
    }
}

function setInlineDetailLoading(id, message) {
    if (!phieuNhapListEl) return;
    const row = phieuNhapListEl.querySelector(`li[data-phieu-id="${id}"]`);
    const detailEl = row?.querySelector('.phieu-detail-inline');
    if (!detailEl) return;
    detailEl.hidden = false;
    detailEl.innerHTML = `<div class="detail-loading">${sanitizeText(message)}</div>`;
}

function collapseInlineDetail(id) {
    if (!phieuNhapListEl || !id) return;
    const row = phieuNhapListEl.querySelector(`li[data-phieu-id="${id}"]`);
    if (!row) return;
    const detailEl = row.querySelector('.phieu-detail-inline');
    const viewBtn = row.querySelector('button[data-action="view"]');
    if (detailEl) detailEl.hidden = true;
    if (viewBtn) viewBtn.textContent = 'Chi tiết';
}

function expandInlineDetail(id, content) {
    if (!phieuNhapListEl) return;
    const row = phieuNhapListEl.querySelector(`li[data-phieu-id="${id}"]`);
    if (!row) return;
    const detailEl = row.querySelector('.phieu-detail-inline');
    const viewBtn = row.querySelector('button[data-action="view"]');
    if (detailEl) {
        detailEl.hidden = false;
        detailEl.innerHTML = content;
    }
    if (viewBtn) viewBtn.textContent = 'Thu gọn';
}

async function togglePhieuDetail(id) {
    if (expandedPhieuId === id) {
        collapseInlineDetail(id);
        expandedPhieuId = null;
        return;
    }

    if (expandedPhieuId) collapseInlineDetail(expandedPhieuId);
    setInlineDetailLoading(id, 'Đang tải chi tiết...');
    expandInlineDetail(id, 'Đang tải chi tiết...');
    expandedPhieuId = id;

    const result = await fetchPhieuDetail(id);
    if (expandedPhieuId !== id) return;
    if (!result.ok) {
        expandInlineDetail(id, `<div class="detail-error">${sanitizeText(result.message)}</div>`);
        return;
    }
    phieuDetailCache.set(id, result.payload);
    const detailHtml = `
        <div class="phieu-detail-toolbar">
            <button type="button" class="secondary-btn" data-action="export-pdf" data-id="${sanitizeText(id)}">Xuất PDF</button>
        </div>
        ${renderPhieuDetailContent(result.payload)}
    `;
    expandInlineDetail(id, detailHtml);
}

async function startEditPhieu(id) {
    const response = await fetch(`/api/v1/phieu-nhap/${id}`);
    const data = await response.json();
    const phieu = data?.data;
    if (!response.ok || !phieu) {
        alert(data?.message || 'Không thể tải dữ liệu để sửa.');
        return;
    }

    editingPhieuId = id;
    setFormMode(true);

    setInputValue('ma_phieu', phieu.ma_phieu);
    setInputValue('kho_id', phieu.kho_id);
    setInputValue('ngay_nhap', formatDateForInput(phieu.ngay_nhap));
    setInputValue('nguoi_tao', phieu.nguoi_tao);
    setInputValue('so_phieu', phieu.so_phieu);
    setInputValue('no_tk', phieu.no_tk);
    setInputValue('co_tk', phieu.co_tk);
    setInputValue('don_vi', phieu.don_vi);
    setInputValue('bo_phan', phieu.bo_phan);
    setInputValue('ma_don_vi_sdns', phieu.ma_don_vi_sdns);
    setInputValue('ho_ten_nguoi_giao', phieu.ho_ten_nguoi_giao);
    setInputValue('dia_chi_bo_phan', phieu.dia_chi_bo_phan);
    setInputValue('theo_chung_tu_loai', phieu.theo_chung_tu_loai);
    setInputValue('theo_chung_tu_so', phieu.theo_chung_tu_so);
    setInputValue('theo_chung_tu_ngay', formatDateForInput(phieu.theo_chung_tu_ngay));
    setInputValue('theo_chung_tu_cua', phieu.theo_chung_tu_cua);
    setInputValue('xuat_tai_kho', phieu.xuat_tai_kho);
    setInputValue('dia_diem', phieu.dia_diem);
    setInputValue('tong_tien_bang_chu', phieu.tong_tien_bang_chu);
    setInputValue('so_chung_tu_goc_kem_theo', phieu.so_chung_tu_goc_kem_theo);
    setInputValue('ngay_hoan_tat', formatDateForInput(phieu.ngay_hoan_tat));

    clearRows();
    const chiTiet = Array.isArray(phieu.chi_tiet) ? phieu.chi_tiet : [];
    if (chiTiet.length === 0) {
        chiTietBody.appendChild(createRow());
    } else {
        chiTiet.forEach((ct, idx) => {
            const row = createRow();
            row.querySelector('.so_tt').textContent = String(idx + 1);
            row.querySelector('.ten_quy_cach').value = ct.ten_quy_cach || '';
            row.querySelector('.ma_so').value = ct.ma_so || '';
            row.querySelector('.don_vi_tinh').value = ct.don_vi_tinh || '';
            row.querySelector('.so_luong_theo_chung_tu').value = ct.so_luong_theo_chung_tu ?? 0;
            row.querySelector('.so_luong_thuc_nhap').value = ct.so_luong_thuc_nhap ?? 0;
            row.querySelector('.gia_nhap').value = ct.gia_nhap ?? 0;
            row.querySelector('.san_pham_id').value = ct.san_pham_id || '';
            updateRowTotal(row);
            chiTietBody.appendChild(row);
        });
    }

    renumberRows();
    updateTongGiaTri();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deletePhieu(id) {
    const confirmed = window.confirm('Bạn có chắc muốn xóa phiếu nhập này?');
    if (!confirmed) return;

    const response = await fetch(`/api/v1/phieu-nhap/${id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) {
        alert(data?.message || 'Xóa thất bại.');
        return;
    }

    if (editingPhieuId === id) {
        clearFormForCreateMode();
    }
    if (expandedPhieuId === id) expandedPhieuId = null;
    await loadPhieuNhapList();
}

async function loadPhieuNhapList() {
    if (!phieuNhapListEl) return;
    phieuNhapListEl.innerHTML = '<li>Đang tải danh sách...</li>';

    try {
        const response = await fetch('/api/v1/phieu-nhap?page=1&limit=50');
        const data = await response.json();
        const list = Array.isArray(data?.data) ? data.data : [];

        // Luôn sort lại ở client để đảm bảo hiển thị đúng theo yêu cầu.
        list.sort((a, b) => {
            const at = a?.ngay_nhap ? new Date(a.ngay_nhap).getTime() : 0;
            const bt = b?.ngay_nhap ? new Date(b.ngay_nhap).getTime() : 0;
            return bt - at; // DESC
        });

        if (list.length === 0) {
            phieuNhapListEl.innerHTML = '<li>Chưa có phiếu nhập nào.</li>';
            return;
        }

        phieuNhapListEl.innerHTML = list
            .map((p) => {
                const ngayNhap = formatDateOnly(p.ngay_nhap);
                const tongTien = p.tong_gia_tri !== undefined && p.tong_gia_tri !== null
                    ? formatNumber(Number(p.tong_gia_tri))
                    : formatNumber(0);

                return `
                    <li data-phieu-id="${sanitizeText(p.id)}">
                        <div class="phieu-meta">
                            <strong>${sanitizeText(p.ma_phieu || '')}</strong>
                            <span>${sanitizeText(ngayNhap)}</span>
                        </div>
                        <div class="phieu-sub">Người tạo: ${sanitizeText(p.nguoi_tao || '')}</div>
                        <div class="phieu-sub">Tổng: ${sanitizeText(tongTien)} đ</div>
                        <div class="phieu-actions">
                            <button type="button" class="secondary-btn" data-action="view" data-id="${sanitizeText(p.id)}">Chi tiết</button>
                            <button type="button" class="secondary-btn" data-action="edit" data-id="${sanitizeText(p.id)}">Sửa</button>
                            <button type="button" class="remove-btn" data-action="delete" data-id="${sanitizeText(p.id)}">Xóa</button>
                        </div>
                        <div class="phieu-detail-inline" hidden>Bấm vào "Chi tiết" để xem dữ liệu phiếu.</div>
                    </li>
                `;
            })
            .join('');

        if (expandedPhieuId) {
            const stillVisible = list.some((item) => item?.id === expandedPhieuId);
            if (!stillVisible) expandedPhieuId = null;
        }
    } catch (error) {
        phieuNhapListEl.innerHTML = '<li>Không tải được danh sách phiếu nhập.</li>';
        console.error('Load phieu nhap list failed:', error);
    }
}

async function loadKhoOptions() {
    if (khoLoaded || !khoOptions) return;
    khoLoaded = true;
    if (khoHelpText) khoHelpText.textContent = 'Đang tải danh sách kho...';

    try {
        const response = await fetch('/api/v1/kho?limit=100');
        const data = await response.json();
        const khos = Array.isArray(data?.data) ? data.data : [];

        if (khos.length === 0) {
            if (khoHelpText) khoHelpText.textContent = 'Chưa có kho nào trong hệ thống.';
            return;
        }

        khoOptions.innerHTML = khos
            .map((kho) => {
                const label = `${kho.ten_kho || 'Kho'}${kho.dia_chi ? ` - ${kho.dia_chi}` : ''}`;
                return `<option value="${sanitizeText(kho.id)}" label="${sanitizeText(label)}"></option>`;
            })
            .join('');

        if (khoHelpText) khoHelpText.textContent = `Đã tải ${khos.length} kho, bạn có thể chọn trực tiếp.`;
    } catch (error) {
        khoLoaded = false;
        if (khoHelpText) khoHelpText.textContent = 'Không tải được danh sách kho. Vui lòng thử lại.';
        console.error('Load kho options failed:', error);
    }
}

async function loadSanPhamOptions() {
    if (sanPhamLoaded || !sanPhamOptions) return;
    sanPhamLoaded = true;

    try {
        const response = await fetch('/api/v1/san-pham?limit=200');
        const data = await response.json();
        const sanPhams = Array.isArray(data?.data) ? data.data : [];

        if (sanPhams.length === 0) {
            return;
        }

        sanPhamOptions.innerHTML = sanPhams
            .map((sp) => {
                const label = `${sp.ten_sp || 'Sản phẩm'} (${sp.ma_sp || 'N/A'})`;
                return `<option value="${sanitizeText(sp.id)}" label="${sanitizeText(label)}"></option>`;
            })
            .join('');
    } catch (error) {
        sanPhamLoaded = false;
        console.error('Load san pham options failed:', error);
    }
}

async function createKhoQuickly() {
    const tenKho = window.prompt('Tên kho mới:');
    if (!tenKho) return;
    const tenKhoTrimmed = tenKho.trim();
    if (!tenKhoTrimmed) {
        alert('Tên kho không được để trống.');
        return;
    }
    const diaChi = window.prompt('Địa chỉ kho (có thể bỏ trống):') || '';

    const response = await fetch('/api/v1/kho', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ten_kho: tenKhoTrimmed, dia_chi: diaChi.trim() || undefined }),
    });
    const data = await response.json();

    if (!response.ok || !data?.data?.id) {
        alert(data?.message || 'Không thể tạo kho mới.');
        return;
    }

    khoLoaded = false;
    await loadKhoOptions();
    setInputValue('kho_id', data.data.id);
    alert(`Đã tạo kho "${data.data.ten_kho}" và tự điền vào Kho ID.`);
}

async function createSanPhamQuickly(targetInput) {
    const maSp = window.prompt('Mã sản phẩm mới (ma_sp):');
    if (!maSp || !maSp.trim()) {
        alert('Mã sản phẩm không được để trống.');
        return;
    }
    const tenSp = window.prompt('Tên sản phẩm (ten_sp):');
    if (!tenSp || !tenSp.trim()) {
        alert('Tên sản phẩm không được để trống.');
        return;
    }
    const giaNhapRaw = window.prompt('Giá nhập (số):', '0');
    const giaNhap = Number(giaNhapRaw);
    if (!Number.isFinite(giaNhap) || giaNhap < 0) {
        alert('Giá nhập không hợp lệ.');
        return;
    }
    const donViTinh = window.prompt('Đơn vị tính (có thể bỏ trống):') || '';
    const moTa = window.prompt('Mô tả (có thể bỏ trống):') || '';

    const response = await fetch('/api/v1/san-pham', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ma_sp: maSp.trim(),
            ten_sp: tenSp.trim(),
            gia_nhap: giaNhap,
            don_vi_tinh: donViTinh.trim() || undefined,
            mo_ta: moTa.trim() || undefined,
        }),
    });
    const data = await response.json();
    if (!response.ok || !data?.data?.id) {
        alert(data?.message || 'Không thể tạo sản phẩm mới.');
        return;
    }

    sanPhamLoaded = false;
    await loadSanPhamOptions();
    if (targetInput) targetInput.value = data.data.id;
    alert(`Đã tạo sản phẩm "${data.data.ten_sp}" và tự điền vào dòng hiện tại.`);
}

function buildPayload() {
    const required = {
        ma_phieu: document.getElementById('ma_phieu').value.trim(),
        kho_id: document.getElementById('kho_id').value.trim(),
        ngay_nhap: document.getElementById('ngay_nhap').value,
        chi_tiet: getChiTietPayload(),
    };

    const optional = {
        nguoi_tao: getFieldValue('nguoi_tao'),
        // Thông tin chung
        don_vi: getFieldValue('don_vi'),
        bo_phan: getFieldValue('bo_phan'),
        ma_don_vi_sdns: getFieldValue('ma_don_vi_sdns'),
        so_phieu: getFieldValue('so_phieu'),
        no_tk: getFieldValue('no_tk'),
        co_tk: getFieldValue('co_tk'),
        mau_so: 'C21-HD',
        // Thông tin giao dịch
        ho_ten_nguoi_giao: getFieldValue('ho_ten_nguoi_giao'),
        dia_chi_bo_phan: getFieldValue('dia_chi_bo_phan'),
        theo_chung_tu_loai: getFieldValue('theo_chung_tu_loai'),
        theo_chung_tu_so: getFieldValue('theo_chung_tu_so'),
        theo_chung_tu_ngay: getFieldValue('theo_chung_tu_ngay'),
        theo_chung_tu_cua: getFieldValue('theo_chung_tu_cua'),
        xuat_tai_kho: getFieldValue('xuat_tai_kho'),
        dia_diem: getFieldValue('dia_diem'),
        // Cuối phiếu
        tong_tien_bang_chu: getFieldValue('tong_tien_bang_chu'),
        so_chung_tu_goc_kem_theo: getFieldValue('so_chung_tu_goc_kem_theo'),
        ngay_hoan_tat: getFieldValue('ngay_hoan_tat'),
    };

    // Loại bỏ các field undefined để payload gọn gàng
    const payload = { ...required };
    for (const [k, v] of Object.entries(optional)) {
        if (v !== undefined && v !== '') payload[k] = v;
    }
    return payload;
}

function validatePayload(payload) {
    if (!payload.ma_phieu) return 'Thiếu mã phiếu.';
    if (!payload.kho_id) return 'Thiếu kho ID.';
    if (!payload.ngay_nhap) return 'Thiếu ngày nhập.';
    if (!Array.isArray(payload.chi_tiet) || payload.chi_tiet.length === 0) {
        return 'Vui lòng thêm ít nhất 1 dòng chi tiết.';
    }

    if (!isUuid(payload.kho_id)) return 'Kho ID không hợp lệ.';

    for (let i = 0; i < payload.chi_tiet.length; i += 1) {
        const row = payload.chi_tiet[i];
        const rowLabel = `Dòng ${i + 1}`;
        if (!row.san_pham_id) return `${rowLabel}: thiếu Sản phẩm ID.`;
        if (!isUuid(row.san_pham_id)) return `${rowLabel}: Sản phẩm ID không hợp lệ.`;
        if (!Number.isFinite(row.so_luong_theo_chung_tu) || row.so_luong_theo_chung_tu < 0) {
            return `${rowLabel}: số lượng theo chứng từ không hợp lệ.`;
        }
        if (!Number.isFinite(row.so_luong_thuc_nhap) || row.so_luong_thuc_nhap <= 0) {
            return `${rowLabel}: số lượng thực nhập phải lớn hơn 0.`;
        }
        if (!Number.isFinite(row.gia_nhap) || row.gia_nhap <= 0) {
            return `${rowLabel}: giá nhập phải lớn hơn 0.`;
        }
    }

    return null;
}

addRowBtn.addEventListener('click', () => {
    chiTietBody.appendChild(createRow());
    renumberRows();
    updateTongGiaTri();
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = buildPayload();
    setResultStatus('Đang gửi dữ liệu lên hệ thống...');
    setResultBox('Đang xử lý...');

    const normalizeResult = await normalizePayloadIds(payload);
    if (!normalizeResult.ok) {
        setResultStatus('Dữ liệu chưa hợp lệ.');
        setResultBox(normalizeResult.message);
        return;
    }
    const normalizedPayload = normalizeResult.payload;

    const validationError = validatePayload(normalizedPayload);
    if (validationError) {
        setResultStatus('Dữ liệu chưa hợp lệ.');
        setResultBox(validationError);
        return;
    }

    try {
        const isEditing = Boolean(editingPhieuId);
        const response = await fetch(isEditing ? `/api/v1/phieu-nhap/${editingPhieuId}` : '/api/v1/phieu-nhap', {
            method: isEditing ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(normalizedPayload),
        });

        const data = await response.json();
        setResultStatus(
            response.ok
                ? (isEditing ? 'Đã cập nhật phiếu nhập thành công.' : 'Đã gửi dữ liệu thành công.')
                : 'Máy chủ đã phản hồi nhưng có lỗi cần kiểm tra.'
        );
        setResultBox(buildFriendlyResultMessage(data, response.ok, isEditing));

        // Refresh danh sách phiếu nhập sau khi lưu thành công.
        if (response.ok) {
            if (isEditing) {
                const updatedId = editingPhieuId;
                clearFormForCreateMode();
                if (updatedId) await togglePhieuDetail(updatedId);
            }
            await loadPhieuNhapList();
        }
    } catch (error) {
        setResultStatus('Không thể gửi dữ liệu tới máy chủ.');
        setResultBox(`Lỗi kết nối: ${error.message}`);
    }
});

if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

if (khoIdInput) {
    khoIdInput.addEventListener('focus', loadKhoOptions);
    khoIdInput.addEventListener('click', loadKhoOptions);
}

if (quickAddKhoBtn) {
    quickAddKhoBtn.addEventListener('click', async () => {
        try {
            await createKhoQuickly();
        } catch (error) {
            alert(`Tạo kho thất bại: ${error.message}`);
        }
    });
}

if (loadPhieuNhapBtn) {
    loadPhieuNhapBtn.addEventListener('click', loadPhieuNhapList);
}

if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', () => {
        clearFormForCreateMode();
    });
}

if (phieuNhapListEl) {
    phieuNhapListEl.addEventListener('click', async (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        const button = target.closest('button[data-action]');
        if (!button) return;
        const action = button.dataset.action;
        const id = button.dataset.id;
        if (!id) return;

        if (action === 'view') {
            await togglePhieuDetail(id);
        } else if (action === 'export-pdf') {
            const cached = phieuDetailCache.get(id);
            if (cached) {
                await downloadPhieuPdf(cached);
                return;
            }
            const detailResult = await fetchPhieuDetail(id);
            if (!detailResult.ok) {
                alert(detailResult.message || 'Không thể tải dữ liệu để xuất PDF.');
                return;
            }
            phieuDetailCache.set(id, detailResult.payload);
            await downloadPhieuPdf(detailResult.payload);
        } else if (action === 'edit') {
            await startEditPhieu(id);
        } else if (action === 'delete') {
            await deletePhieu(id);
        }
    });
}

if (chiTietBody) {
    chiTietBody.addEventListener('click', async (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        const button = target.closest('.quick-add-product-btn');
        if (!button) return;
        const row = button.closest('tr');
        const sanPhamInput = row?.querySelector('.san_pham_id');
        if (!(sanPhamInput instanceof HTMLInputElement)) return;
        try {
            await createSanPhamQuickly(sanPhamInput);
        } catch (error) {
            alert(`Tạo sản phẩm thất bại: ${error.message}`);
        }
    });
}

// Khởi tạo dòng đầu tiên + tự động điền ngày hôm nay
(function init() {
    chiTietBody.appendChild(createRow());
    renumberRows();
    updateTongGiaTri();

    const today = new Date().toISOString().slice(0, 10);
    const ngayNhap = document.getElementById('ngay_nhap');
    if (ngayNhap && !ngayNhap.value) ngayNhap.value = today;

    const ngayHoanTat = document.getElementById('ngay_hoan_tat');
    if (ngayHoanTat && !ngayHoanTat.value) ngayHoanTat.value = today;

    // Load danh sách ngay khi mở trang.
    setFormMode(false);

    if (phieuNhapListEl) {
        loadPhieuNhapList().catch(() => { });
    }
})();
