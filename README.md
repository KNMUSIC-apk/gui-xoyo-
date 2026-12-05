# gui-xoyo-: XOYO Hybrid UI Editor (thiết kế)

Kho này chứa thiết kế và bản nháp cho **XOYO Hybrid UI Editor**: chỉnh giao diện XOYO Launcher bằng kéo-thả và bằng mã JSON.

Trạng thái: **chỉ thiết kế, chưa tích hợp**. Chưa có code vào repo `Xoyo-launcher-android`. Chờ duyệt theo `docs/AUDIT.md` mục 11.

## Nội dung

| Đường dẫn | Nội dung |
|---|---|
| `docs/AUDIT.md` | Phân tích repo, kiến trúc, luồng dữ liệu, bảo mật, kiểm thử, kế hoạch |
| `docs/SPEC-CHANGES.md` | Mục cần thêm vào SPEC.md để duyệt |
| `schema/layout.schema.json` | JSON Schema (draft 2020-12) cho file bố cục |
| `examples/default-layout.json` | Bố cục mặc định mẫu |
| `examples/theme-sample.json` | Theme mẫu |
| `draft/kotlin/LayoutDocument.kt` | Bản nháp mô hình dữ liệu (không biên dịch trong repo này) |
| `web/` | Web app XOYO GUI Editor (React + TS + Vite + Tailwind + Zustand). Xem `web/README.md` |
| `.github/workflows/web-build.yml` | CI: typecheck và build web |

## Nguyên tắc

- Dữ liệu là JSON thuần. Không chạy script, không biểu thức, không tên class.
- Action và component chỉ là ID nằm trong danh sách cho phép.
- Phiên bản schema có `schemaVersion`, có migration.
- Sửa visual và sửa code đều đi qua một nguồn duy nhất: `LayoutDocument`.

## Kiểm tra nhanh

```
python3 -c "import json,glob;[json.load(open(f)) for f in glob.glob('**/*.json',recursive=True)];print('ok')"
```
