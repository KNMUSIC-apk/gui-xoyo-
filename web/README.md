# XOYO GUI Editor (web)

Web app chỉnh giao diện XOYO Launcher. Giai đoạn 2: dashboard, quản lý dự án, mẫu, cài đặt và hệ thống thiết kế. Trình chỉnh sửa (canvas kéo-thả) làm ở giai đoạn sau.

Xem `DESIGN.md` cho quy tắc giao diện.

## Công nghệ

- React 19 + TypeScript (strict) + Vite
- Tailwind CSS v4 (qua `@tailwindcss/vite`)
- shadcn-style components (copy vào repo, không dùng CLI). Radix UI cho dialog, menu, switch
- Zustand (persist: dự án, cài đặt, theme)
- Lucide icons
- React Router

## Chạy

```
cd web
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # kiểm tra kiểu
npm run build      # typecheck + build ra dist/
```

## Tính năng

- Dashboard: thống kê, dự án gần đây, cập nhật mới nhất, tạo dự án.
- Dự án: tìm kiếm, sắp xếp, mở, nhân bản, xóa (có xác nhận), đổi tên trong editor, xuất JSON.
- Mẫu: Trống, XOYO mặc định, Tối giản.
- Cài đặt: theme, mật độ, giảm chuyển động, số dự án gần đây, xuất tất cả, xóa tất cả, khôi phục mặc định.
- Hệ thống thiết kế: màu, chữ, khoảng cách, bo góc, thành phần (`/design-system`).
- Dữ liệu lưu trên trình duyệt (localStorage). Không gửi lên máy chủ.

## Cấu trúc

```
src/
  schema/        kiểu khớp layout.schema.json, bố cục mặc định
  projects/      model dự án, factory, hook thao tác dùng chung
  templates/     mẫu dự án
  stores/        Zustand: projects, settings, theme, toast
  theme/         preset theme, applyTheme() ghi token lên :root
  layout/        AppShell, Sidebar responsive, nav.ts (danh sách điều hướng)
  components/ui/ primitive kiểu shadcn (button, card, dialog, dropdown...)
  components/common/   PageHeader, EmptyState, ConfirmDialog, Toaster
  components/projects/ ProjectRow, ProjectCard, ProjectMenu, CreateProjectDialog
  components/brand/    Logo
  lib/           cn, format, download, validation, ids
  pages/         Dashboard, Projects, Templates, Editor, Themes, DesignSystem, Settings
  router.tsx     khai báo route
  App.tsx, main.tsx, index.css (token thiết kế)
```

## Thêm trang mới

1. Tạo file trong `src/pages/`.
2. Thêm route trong `src/router.tsx`.
3. Thêm mục trong `NAV_GROUPS` (`src/layout/nav.ts`).

## Ghi chú

- `package-lock.json` chưa có. Nên tạo và commit khi mạng cho phép cài gói.
- Build được kiểm trên CI (`.github/workflows/web-build.yml`). Máy cục bộ có thể không cài được gói.
- Dữ liệu dự án chỉ ở một trình duyệt. Xóa dữ liệu trình duyệt là mất dự án. Hãy xuất JSON để sao lưu.
- Preview ở Trình chỉnh sửa là bản phác, không phải render thật của launcher.
