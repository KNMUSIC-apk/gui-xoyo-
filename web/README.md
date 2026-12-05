# XOYO GUI Editor (web)

Web app chỉnh giao diện XOYO Launcher bằng kéo thả, xuất JSON tương thích với launcher.
Chạy trên trình duyệt PC và Chrome Android. Không có máy chủ: dữ liệu lưu trong trình duyệt.

Xem `DESIGN.md` cho quy tắc giao diện và `../docs/JSON-ENGINE.md` cho quy tắc JSON.

## Tính năng

- **Dự án:** tạo, tìm, sắp xếp, mở, nhân bản, đổi tên, xóa (có xác nhận), xuất tất cả, khôi phục.
- **Trình chỉnh sửa:** canvas theo kích thước Android, kéo thả từ thư viện thành phần, di chuyển, đổi kích thước, lưới, bắt dính, nhiều lựa chọn, sao chép/dán/nhân đôi, khóa/ẩn, nhóm, thứ tự lớp.
- **Hoàn tác / làm lại:** Ctrl+Z, Ctrl+Shift+Z (hoặc Ctrl+Y), và hai nút trên thanh công cụ. Thêm, xóa, nhóm và các đổi cấu trúc là một bước riêng. Kéo, đổi kích thước, gõ số liền nhau trong 0,4 giây gộp một bước. Chọn và zoom không nằm trong lịch sử.
- **Thuộc tính:** vị trí, kích thước, hành động, và thuộc tính theo từng loại thành phần.
- **Xem trước:** mô phỏng màn hình Android, đổi độ phân giải, xoay ngang/dọc, toàn màn hình (Esc để thoát). Đồng bộ với canvas.
- **Theme:** phần xuất cho launcher (màu chính, màu phụ, bo góc, glass, độ đậm chữ) và phần chỉ trong editor (sáng/tối, gradient, nền, phông, bóng đổ). Lưu/tải theme trong trình duyệt.
- **Mẫu màn hình:** Home, Cài đặt, Sidebar, Quản lý phiên bản/mod/tài nguyên/shader, HUD trong game.
- **JSON:** trình soạn có tô màu cú pháp, kiểm tra theo JSON Schema, báo lỗi kèm dòng/cột hoặc đường dẫn, nhập file, tải file, hai chiều với canvas.
- **Tự lưu:** dự án và bố cục lưu sau 0,25 giây không thao tác.

## Chạy

```
cd web
npm install
npm run dev        # http://localhost:5173
```

## Kiểm tra

```
npm run typecheck  # TypeScript strict
npm run build      # typecheck + build ra dist/
npm run test:json  # schema, mẫu thật, tương thích launcher (16 ca lỗi)
npm run smoke      # smoke test trên bản build (Chromium)
npm run e2e        # e2e: undo/redo, auto save, thuộc tính, JSON, điện thoại
```

Các kiểm tra chạy trong CI (`.github/workflows/web-build.yml`) trên mỗi lần đẩy code lên nhánh có `web/`, `schema/` hoặc `examples/` thay đổi. Máy không có mạng npm thì không chạy được ở local. CI là nguồn kết quả chính.

## Triển khai

Cấu hình đã có sẵn cho cả hai nền tảng. Đều là SPA nên mọi đường dẫn phải trả về `index.html` (đã cấu hình).

**Vercel**
- Root Directory: `web`
- Framework: Vite (tự nhận từ `vercel.json`)
- Build: `npm run build`, Output: `dist`
- Đã có rewrite `/(.*) → /index.html` trong `vercel.json`.

**Cloudflare Pages**
- Root directory: `web`
- Build command: `npm run build`, Build output: `dist`
- Biến môi trường: `NODE_VERSION=22`
- Đã có `public/_redirects` (`/* /index.html 200`), được copy vào `dist/`.

Chưa có tài khoản hoặc token để tự triển khai. Sau khi kết nối, kiểm tra: mở `/projects`, tải lại `/editor/<id>` (phải mở được), và `/khong-ton-tai` (trang 404).

## Cấu trúc

```
src/
  schema/        kiểu khớp layout.schema.json, bố cục mặc định
  json/          pipeline JSON: parse, migrate, validate (Ajv), compat, serialize, tô màu
  editor/        canvas, thuộc tính, lớp, theme, lịch sử (history.ts), phím tắt
  editor/json/   JSON panel hai chiều, xuất file
  preview/       xem trước màn hình Android
  projects/      model dự án, hook thao tác dùng chung
  templates/     mẫu dự án và mẫu màn hình
  stores/        Zustand: projects, settings, toast
  theme/         preset theme, applyTheme() ghi token lên :root
  layout/        AppShell, Sidebar responsive, nav.ts
  components/ui/ primitive kiểu shadcn
  pages/         Dashboard, Projects, Templates, Editor (lazy), Themes, DesignSystem, Settings
scripts/
  json-compat.ts  kiểm tra JSON với mẫu thật và fixture Android
  smoke.mjs       smoke test
  e2e.mjs         e2e test
```

## Giới hạn đã biết

- Trình chỉnh sửa tối ưu cho màn hình từ 1024px. Trên điện thoại hiện thông báo; thao tác kéo thả cảm ứng chưa kiểm trên máy thật.
- Launcher hiện chỉ đọc màn `home`. Các mẫu khác là bố cục home mô phỏng.
- Thành phần `image, divider, navigation_bar, switch, slider, input, progress_bar, fps_counter, system_stats` và phần theme chỉ trong editor **không xuất được** sang JSON. Schema XOYO v1 không có chỗ cho chúng. Cần duyệt trước khi thêm vào launcher.
- Xem trước là mô phỏng, không phải render thật của launcher.
- Dữ liệu chỉ ở một trình duyệt. Xóa dữ liệu trình duyệt là mất dự án. Hãy xuất JSON để sao lưu.
- Chưa có package-lock.json. Nên tạo và commit khi có mạng npm.
