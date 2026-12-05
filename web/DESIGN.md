# Hệ thống thiết kế XOYO GUI Editor

Nguồn chuẩn: `web/src/index.css` (token, typography, bóng) và `web/src/theme/` (màu theme).
Trang minh họa trực tiếp trong app: **Hệ thống thiết kế** (`/design-system`).

## Phong cách

Tối, phẳng, nhiều khoảng trắng. Lấy cảm hứng Figma (panel gọn, nhấn màu rõ) và Android Studio (sidebar cố định, danh sách dày đặc, thao tác bằng menu). Một màu nhấn duy nhất (`primary`) để chỉ hành động chính.

## Màu (token ngữ nghĩa)

| Token | Dùng cho |
|---|---|
| `background` | Nền trang |
| `foreground` | Chữ chính |
| `card` / `popover` | Thẻ / menu, hộp thoại |
| `primary` | Hành động chính, trạng thái đang chọn |
| `secondary` / `muted` / `accent` | Nền phụ, hover, mục đang chọn |
| `muted-foreground` | Chữ phụ, nhãn, mô tả |
| `destructive` | Xóa, cảnh báo |
| `border` / `input` | Viền, ô nhập |
| `ring` | Viền focus |
| `success` / `warning` | Thông báo, trạng thái |

Không viết màu cứng trong component. Luôn dùng token (`bg-card`, `text-muted-foreground`). Ngoại lệ: màu từ theme người dùng chọn (xem trang Theme).

## Theme

Hai preset có sẵn trong `web/src/theme/themes.ts`: `XOYO Dark` (mặc định) và `Ocean`. `applyTheme()` ghi token lên `:root`. Thêm theme: thêm một `ThemePreset` đủ mọi token.

## Chữ (typography)

| Class | Dùng cho |
|---|---|
| `type-display` | Tiêu đề trang (1.5rem, đậm) |
| `type-title` | Tiêu đề thẻ, hộp thoại (1rem, semibold) |
| `type-body` | Nội dung và nhãn (0.875rem) |
| `type-label` | Nhãn nhóm viết hoa (0.6875rem) |

Font: stack hệ thống (không tải font ngoài, nhanh và hợp Android).

## Khoảng cách

Thang 4px của Tailwind (`p-1` = 4px, `p-4` = 16px…). Dùng `gap-2`/`gap-3` trong nhóm, `p-4`/`p-5` trong thẻ, `px-4 sm:px-6 lg:px-8` cho lề trang.

## Bo góc, viền, bóng

- Bo góc gốc `--radius` (theme đặt, mặc định 12px). Suy ra: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`.
- Viền: 1px, màu `border`.
- Bóng: `shadow-panel` cho thẻ nổi, menu, hộp thoại.

## Thành phần

| Thành phần | File | Ghi chú |
|---|---|---|
| Button | `components/ui/button.tsx` | variant: default, secondary, outline, ghost, destructive, link. size: sm, default, lg, icon. `asChild` |
| Card | `components/ui/card.tsx` | Card, CardHeader, CardTitle, CardDescription, CardContent |
| Badge | `components/ui/badge.tsx` | default, secondary, outline |
| Input / Select | `components/ui/input.tsx`, `select.tsx` | Select dùng `<select>` gốc, ổn định trên Android |
| Switch | `components/ui/switch.tsx` | Radix |
| Dialog | `components/ui/dialog.tsx` | Radix, có nút đóng và lớp nền |
| DropdownMenu | `components/ui/dropdown-menu.tsx` | Radix, dùng cho thao tác dự án |
| EmptyState, PageHeader, ConfirmDialog, Toaster | `components/common/` | Dùng chung các trang |

Biểu tượng: Lucide (`lucide-react`). Kích thước mặc định 16–18px trong nút và menu.

## Responsive

| Kích thước | Điều hướng | Lưới |
|---|---|---|
| Điện thoại < 768px | Ngăn kéo trượt, thanh trên có nút menu | 1 cột |
| Tablet 768–1023px | Sidebar thu gọn (chỉ icon) | 2 cột |
| Desktop ≥ 1024px | Sidebar đầy đủ nhãn | 2–4 cột |

Chạm: mọi nút đủ lớn (icon 36px, nút 36–40px). Esc đóng ngăn kéo.

## Chuyển động

Ngắn (≤ 200ms), chỉ dùng để phản hồi. Tắt khi bật "Giảm chuyển động" trong Cài đặt hoặc khi hệ điều hành yêu cầu.

## Quy tắc khi thêm component

1. Dùng token, không dùng màu cứng.
2. Hỗ trợ `className` và gộp bằng `cn()`.
3. Có trạng thái focus (`focus-visible:ring-2 focus-visible:ring-ring`).
4. Nút chỉ có icon phải có `aria-label`.
5. Thêm vào trang Hệ thống thiết kế khi có variant mới.
