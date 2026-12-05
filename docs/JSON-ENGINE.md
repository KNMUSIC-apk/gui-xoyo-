# JSON Engine (GUI Editor ↔ XOYO Launcher)

## Hai loại dữ liệu, tách hẳn

| Loại | Nơi lưu | Đi đâu |
|---|---|---|
| Dữ liệu thiết kế | `Project.document` (schema v1) | Xuất ra JSON cho launcher |
| Dữ liệu nội bộ editor | `Project.editor` (canvas, lưới, khóa, nhóm) | Không bao giờ vào JSON |

Hàm xuất chỉ nhận `LayoutDocument`. Meta nội bộ không có đường vào file xuất.

## Schema

- `schema/layout.schema.json` là hợp đồng XOYO v1. Không đổi trong engine.
- Kind launcher đọc được: `sidebar, button, icon_button, card, text, container, widget, navigation_item`.
- Kind chỉ có trong editor (`image, divider, navigation_bar, switch, slider, input, progress_bar, fps_counter, system_stats`): **chưa xuất được**. Xuất sẽ báo lỗi `chưa có trong XOYO v1`. Muốn xuất được thì launcher phải thêm kind trước (cần duyệt, SPEC).

## Cổng kiểm tra (import và export dùng chung)

Thứ tự giống `LayoutValidator` (Android):
1. Kích thước ≤ 256 KB
2. Parse JSON (lỗi có dòng, cột)
3. Migration theo `schemaVersion` (file mới hơn app → từ chối)
4. JSON Schema (Ajv, draft 2020-12)
5. Quy tắc launcher: id trùng, prop chỉ nhận chuỗi/số/bool

Lỗi dùng đường dẫn kiểu Android: `$.screens.home.components[1].z`.

## Chỗ lệch giữa schema và launcher

- Schema bắt buộc `screens`. Android cho phép thiếu. Engine giữ theo schema.
- Schema cho prop lồng object. Android từ chối. Engine kiểm thêm (bước 5).
- Tọa độ `x, y, w, h` là px logic. Ví dụ trong repo GUI khớp cách hiểu này.
- Kích thước canvas editor (ví dụ 1280×720) **không xuất**. Schema không có chỗ cho nó. Câu hỏi mở: launcher có cần kích thước tham chiếu không?
- `z` được chuẩn hóa theo thứ tự lớp khi xuất. Thứ tự hiển thị giữ nguyên, giá trị số có thể đổi.
- Trường thiếu (`x, y, w, h, visible`) được điền mặc định khi nhập vào canvas.

## Giữ dữ liệu không hỗ trợ

- Prop lạ trong `props` được giữ nguyên.
- `themeId`, `theme`, màn hình khác `home` được giữ nguyên qua `base`.
- Khóa lạ ở cấp component được giữ khi xuất (không xảy ra với file đã qua schema).

## Theme: phần xuất và phần chỉ có trong editor

| Phần | Nơi lưu | Vào JSON? |
|---|---|---|
| `primary`, `secondary`, `radius`, `glass`, `textOpacity` | `document.theme` (schema) | Có |
| Chế độ sáng/tối, nền, gradient, phông chữ, bóng đổ, màu theo loại thành phần | `EditorMeta.theme` (`Project.editor`) | Không |

Phần chỉ có trong editor chỉ để xem trước. Schema XOYO v1 không có chỗ cho nó. Muốn xuất được thì launcher phải thêm khóa, cần duyệt.

Mẫu màn hình (`web/src/templates/screenTemplates.ts`) chỉ dùng kind trong XOYO v1, nên xuất được. Launcher hiện chỉ đọc màn `home`, nên các mẫu khác là bố cục home mô phỏng màn đó.

Xem trước (`web/src/preview/PhonePreview.tsx`) đọc trực tiếp store editor, luôn khớp canvas. Đây là mô phỏng, không phải render thật của launcher.

## Kiểm thử

`npm run test:json` (chạy trong CI):
- Mẫu thật: `examples/*.json` và fixture lấy từ `UiEditorSchemaTest.kt` (Android).
- 16 ca lỗi, mỗi ca kiểm đường dẫn lỗi khớp test Android.
- Vòng đi-về canvas giữ nguyên dữ liệu launcher.
- Ca kind editor-only bị chặn khi xuất.

Fixture nằm ở `web/scripts/fixtures/`. Nguồn: `ZalithLauncher/src/test/.../UiEditorSchemaTest.kt` (nhánh `feat/ui-editor-schema`).
