# Thay đổi SPEC.md đề xuất (chờ duyệt)

Các mục dưới đây sẽ thêm vào `SPEC.md` của repo XOYO khi được duyệt. Chưa sửa SPEC.

## §2.1 (A.I #1 được sửa), thêm:
- `ZalithLauncher/src/main/java/com/movtery/zalithlauncher/ui/uieditor/**`

## §2.2 (A.I #2 được sửa), thêm:
- `ZalithLauncher/src/main/java/com/movtery/zalithlauncher/game/uieditor/**`
- `ZalithLauncher/src/main/java/com/movtery/zalithlauncher/ui/screens/_Navigation.kt`: thêm NavKey `NormalNavKey.UiEditor` (đã thuộc A.I #2).

## §2.3: không đổi (không đụng `LayerController`), trừ khi chọn tái dùng `ControlEditor.kt`.

## §3.3 (khóa cài đặt), thêm:

| Khóa | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `uiEditorEnabled` | bool | false | Bật editor, tắt mặc định |
| `uiEditorActiveLayoutId` | string | `"default"` | ID file bố cục đang dùng |

## §3.4 (điều hướng), thêm:
- `NormalNavKey.UiEditor` (data object). Không đổi NavKey cũ.

## §3.5 (chuỗi): khóa mới có tiền tố `uieditor_`.

## §4 (CI): thêm tên test `UiEditorSchemaTest`, `UiEditorMigrationTest`, `UiEditorValidatorTest`, `CommandStackTest`.

## §5 (giữ tính năng): không bớt tính năng nào. Liquid Glass, sidebar, tìm kiếm, cài đặt giữ nguyên.

## §7 (câu hỏi mở): ghi 6 quyết định trong `docs/AUDIT.md` mục 11.
