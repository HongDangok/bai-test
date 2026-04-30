import { Router } from 'express';
import { PhieuNhapController, SanPhamController, KhoController } from '../controllers';

const router = Router();

// Phiếu nhập kho routes
router.post('/phieu-nhap', PhieuNhapController.create);
router.get('/phieu-nhap', PhieuNhapController.getAll);
router.get('/phieu-nhap/:id', PhieuNhapController.getById);
router.put('/phieu-nhap/:id', PhieuNhapController.update);
router.delete('/phieu-nhap/:id', PhieuNhapController.delete);

// Sản phẩm routes
router.post('/san-pham', SanPhamController.create);
router.get('/san-pham', SanPhamController.getAll);
router.get('/san-pham/:id', SanPhamController.getById);

// Kho routes
router.post('/kho', KhoController.create);
router.get('/kho', KhoController.getAll);

export default router;
