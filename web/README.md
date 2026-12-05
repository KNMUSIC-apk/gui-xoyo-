# XOYO GUI Editor (web)

Web app chỉnh giao diện XOYO Launcher. Giai đoạn 1: nền tảng sạch, chưa có trình chỉnh sửa đầy đủ.

## Công nghệ

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (qua `@tailwindcss/vite`)
- Zustand (trạng thái, có `persist` cho theme)
- Lucide icons
- React Router (routing)

## Chạy

```
cd web
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # kiểm tra kiểu
npm run build      # typecheck + build ra dist/
```

## Cấu trúc

```
src/
  schema/      kiểu dữ liệu khớp schema/layout.schema.json, bố cục mặc định
  stores/      Zustand: themeStore (lưu localStorage), layoutStore (bản đang chỉnh)
  theme/       bộ theme có sẵn, applyTheme() ghi biến CSS lên :root
  layout/      AppShell, Sidebar (danh sách điều hướng NAV_ITEMS)
  components/ui/  Button, Panel dùng chung
  pages/       HomePage, EditorPage (khung), ThemesPage, NotFoundPage
  router.tsx   khai báo route
  App.tsx, main.tsx, index.css
```

## Thêm trang mới

1. Tạo file trong `src/pages/`.
2. Thêm route trong `src/router.tsx`.
3. Thêm mục trong `NAV_ITEMS` (`src/layout/Sidebar.tsx`).

## Ghi chú

- `package-lock.json` chưa có. Nên tạo và commit khi mạng cho phép cài gói.
- Build được kiểm trên CI (`.github/workflows/web-build.yml`), không chỉ trên máy cục bộ.
- Guard `isLayoutDocument` chỉ kiểm tra cơ bản. Validator đầy đủ nằm ở bản Android (`game/uieditor/schema/`).
