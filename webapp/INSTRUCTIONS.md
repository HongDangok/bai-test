/\*\*

- Hệ Thống Quản Lý Tồn Kho - Hướng Dẫn Lập Trình
-
- PROJECT STRUCTURE:
- ├── src/
- │ ├── config/ # Cấu hình ứng dụng (database, server, API)
- │ ├── database/ # Kết nối PostgreSQL và schema khởi tạo
- │ ├── models/ # Data types, interfaces, repositories
- │ ├── controllers/ # Business logic xử lý requests
- │ ├── routes/ # API endpoint definitions
- │ ├── middleware/ # Express middleware (error handling, logging)
- │ ├── app.ts # Express application setup
- │ └── server.ts # Server entry point
- ├── tests/ # Unit tests (Jest)
- ├── migrations/ # Database migrations và seeding
- └── public/ # Static files (sẽ thêm sau)
-
- WORKFLOW:
- 1.  User gửi request → Express Router (src/routes)
- 2.  Router chuyển đến Controller (src/controllers)
- 3.  Controller gọi Repository (src/models)
- 4.  Repository truy vấn Database (src/database)
- 5.  Response trả về cho user
-
- CÔNG NGHỆ STACK:
- - Runtime: Node.js
- - Language: TypeScript
- - Framework: Express.js
- - Database: PostgreSQL
- - ORM/Query Builder: pg (libpq)
- - Testing: Jest
-
- KEY FEATURES:
- ✓ Tạo phiếu nhập kho với chi tiết từng sản phẩm
- ✓ Tự động tính tổng giá trị phiếu
- ✓ Quản lý sản phẩm (CRUD)
- ✓ Quản lý kho (kho hàng)
- ✓ Validation dữ liệu
- ✓ Error handling toàn ứng dụng
- ✓ Unit tests
-
- NEXT STEPS:
- 1.  npm install
- 2.  Sửa .env với thông tin database
- 3.  npm run build
- 4.  npm run migrate (khởi tạo database + dữ liệu mẫu)
- 5.  npm run dev (chạy development server)
- 6.  Test API bằng Postman/curl
      \*/

export const PROJECT_INFO = {
name: 'Kho Management System',
version: '1.0.0',
description: 'Hệ thống quản lý tồn kho VIMES',
tech: ['TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Jest'],
};
