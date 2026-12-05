# Audit kiến trúc: XOYO Hybrid UI Editor

Nguồn: repo `KNMUSIC-apk/Xoyo-launcher-android`, nhánh `work/download-tai-nguyen`, head `a897900` (ngày 2026-12-05).

## 0. Cảnh báo

- `handoff/rust-edition-tiep-tuc.md` đã cũ. Ghi head `90fbb54` và việc Starling. SPEC §2.5: Starling và Rust Edition đã gỡ ngày 2026-12-04. Bỏ qua danh sách việc còn lại của handoff.
- `docs/ARCHITECTURE.md` của repo XOYO đã cũ (SPEC §6). Không dùng làm nguồn.
- Quyền sở hữu chia hai: A.I #1 giữ UI, theme, component, drawable (SPEC §2.1). A.I #2 giữ logic, nav `_Navigation.kt`, setting, CI (SPEC §2.2). Tính năng này chạm cả hai. Cần cập nhật SPEC trước khi viết code.

## 1. Phân tích repo

| Khu vực | Hiện trạng |
|---|---|
| Module | `ZalithLauncher`, `LayerController`, `ColorPicker`, `CardGrid`, `Guide`, `PetLib`, `Terracotta`, `InputMap`, `LWJGL` |
| Code editor | `ui/code_editor/SoraEditor.kt` (rosemoe `editor` + `language-textmate`), `TextMateRegistry.kt`, scheme IDEA sáng/tối. Dùng bởi `FmEditorScreen` (tìm/thay, regex, undo/redo, gợi ý) |
| Trình sửa bố cục | `LayerController/.../ControlEditor.kt`: kéo, đường dẫn hướng dẫn, `SnapMode`. Model observable + JSON adapter. Chỉ cho điều khiển cảm ứng. Được bảo vệ bởi SPEC §2.3 |
| Component | 37 file trong `ui/components/`: `Buttons.kt`, `GlassButtons.kt`, `Texts.kt`, `Layouts.kt`, `Menu.kt`, `Dialogs.kt`, `Sliders.kt`, `Switch.kt`, `Draggabble.kt`, `_SimpleRail.kt`, `BackgroundCard.kt`, `LiquidGlass.kt` |
| Theme | `ui/theme/`: `Theme.kt`, `ColorTheme.kt`, `Palette.kt`, `XoyoPalettes.kt`, `Motion.kt`, `MotionQuality.kt` |
| Setting | `setting/`: `SettingsRegistry.kt`, `LauncherSettings.kt` (MMKV, `enumSetting`, `boolSetting`) |
| Điều hướng | `NormalNavKey` sealed interface, kotlinx-serialization. Trang mới = NavKey mới (SPEC §3.4) |
| Serialization | Có cả kotlinx-serialization và Gson |
| Kiểm thử | 42 file unit test. 10 file `@Preview`. Không có screenshot test |

Chưa kiểm chứng: `minSdk` (phải ≤ 26), grammar JSON của TextMate, cấu trúc `PathManager`.

## 2. Tái sử dụng

- `SoraEditor` + `EditorSearcher` + undo/redo → **Code Editor**. Không viết lại.
- Logic kéo/snap của `ControlEditor.kt` → mẫu cho **Visual Editor**. Chép cách làm, không chép file, trừ khi SPEC §2.3 được duyệt.
- `Draggabble.kt`, thư viện `reorderable` 3.1.0 → kéo thả trong panel layer.
- `Buttons.kt`, `GlassButtons.kt`, `Texts.kt`, `Menu.kt`, `Sliders.kt`, `Switch.kt` → nền cho **Component Registry**.
- `XoyoPalettes`, `ColorTheme`, `Palette` → nền cho **Theme Manager**.
- `Motion.kt`, `MotionQuality` → tôn trọng cài đặt chất lượng animation.
- `SettingsRegistry` + MMKV → lưu id bố cục đang dùng và cờ bật/tắt.

## 3. File mới đề xuất

| File | Chủ | Vai trò |
|---|---|---|
| `game/uieditor/schema/LayoutDocument.kt` | A.I #2 | Model có `schemaVersion` |
| `game/uieditor/schema/Migrations.kt` | A.I #2 | Chuỗi migration v1→v2… |
| `game/uieditor/schema/Validator.kt` | A.I #2 | Parse + báo lỗi theo đường dẫn, dòng |
| `game/uieditor/registry/ComponentRegistry.kt` | A.I #2 | ID ổn định, prop cho phép |
| `game/uieditor/actions/ActionRegistry.kt` | A.I #2 | Danh sách enum cho phép. Không reflection |
| `game/uieditor/store/LayoutStore.kt` | A.I #2 | Đọc/ghi file, ghi nguyên tử |
| `game/uieditor/store/ThemeStore.kt` | A.I #2 | File theme, import/export |
| `game/uieditor/commands/CommandStack.kt` | A.I #2 | Undo/redo, giới hạn độ sâu |
| `ui/uieditor/VisualEditorScreen.kt` | A.I #1 | Canvas, chọn, tay nắm |
| `ui/uieditor/PropertiesPanel.kt` | A.I #1 | Bảng thuộc tính |
| `ui/uieditor/LayersPanel.kt` | A.I #1 | Sắp xếp, ẩn/hiện |
| `ui/uieditor/CodeTabScreen.kt` | A.I #1 | Bọc SoraEditor, scheme JSON |
| `ui/uieditor/ThemeManagerScreen.kt` | A.I #1 | Tạo, nhân bản, reset |
| `ui/uieditor/components/*Renderer.kt` | A.I #1 | Vẽ preview theo từng loại component |

## 4. Luồng dữ liệu

```
Sửa bằng kéo ──► Command ──► LayoutDocument (bất biến, nguồn duy nhất)
                                  │  serialize (JSON chuẩn, khóa sắp xếp)
                                  ▼
                            Text trong code editor ◄── Sửa code (debounce 300 ms)
                                  │                       │ parse + validate
                                  │ hợp lệ                ▼ lỗi → đánh dấu gutter, giữ bản tốt cuối
                                  ▼
                            Preview trực tiếp (chỉ vẽ lại node đổi)
```

Quy tắc: một nguồn. Visual và code là hai cách nhìn. Sửa code không bao giờ ghi trạng thái sai.

## 5. Schema JSON

Xem `schema/layout.schema.json`. Tóm tắt:
- `schemaVersion` bắt buộc.
- ID dạng chấm (`home.sidebar`). Đổi tên ID = một migration.
- Prop được duyệt theo `kind`. Khóa lạ = lỗi, không bỏ im lặng.
- Action chỉ là tên enum từ `ActionRegistry`.
- Giới hạn: file 256 KB, 200 component mỗi màn.

## 6. Lưu trữ và đồng bộ

- File trong `filesDir/uieditor/`, đường dẫn qua `PathManager`. Không dùng bộ nhớ chung.
- Id bố cục đang dùng và cờ bật/tắt trong `LauncherSettings` (khóa mới ghi vào SPEC §3.3 trước).
- Ghi nguyên tử: file tạm, fsync, rename. Giữ 3 bản sao lưu.
- Undo giới hạn 100 lệnh. Lưu debounce.
- Import: chỉ `.json`, qua SAF, kiểm schema, không thực thi.

## 7. Bảo mật

- Chỉ JSON. Không script, không biểu thức, không tên class.
- ID component và action nằm trong danh sách cho phép. Không có thì từ chối.
- Import: giới hạn kích thước và độ sâu. Không có trường đường dẫn file.
- Không tải theme qua mạng, trừ HTTPS và do người dùng bấm.
- Không ghi nội dung bố cục vào log, chỉ ghi ID.
- Không ghi token, mật khẩu.

## 8. Hiệu năng (máy yếu, API 26+)

- Document bất biến. Dùng `key(id)` cho từng component để giảm recompose.
- Kéo: giữ offset trong `State` đọc trong `graphicsLayer`, không đọc trong composition.
- Khi kéo, preview vẽ nhẹ hơn.
- Parse JSON ngoài main thread. Debounce 300 ms.
- Không cấp phát mới mỗi frame trong lúc kéo.
- Tôn trọng `AnimationQuality`. Chế độ PERFORMANCE bỏ animation trang trí.
- Chưa đo FPS trên máy thật. Mọi con số là CHƯA KIỂM CHỨNG.

## 9. Kiểm thử

- Unit test JVM: parse schema, migration, báo lỗi validator, ActionRegistry, undo/redo, round-trip serialize.
- Property test: sửa ngẫu nhiên → serialize → parse → bằng nhau.
- `@Preview` cho từng loại component.
- CI: `testDebugUnitTest assembleDebug` đã có. Thêm tên test vào SPEC §4.
- Checklist máy thật: kéo, đổi kích thước, undo, lỗi code, import file hỏng, máy RAM thấp.

## 10. Kế hoạch

1. SPEC: thêm mục §2 cho file mới, §3.3 khóa, §3.4 NavKey. Chờ duyệt.
2. Schema + validator + migration + test (A.I #2). Chưa có UI.
3. Component registry + action registry (A.I #2).
4. Tab code: SoraEditor, scheme JSON, parse trực tiếp, gutter báo lỗi (A.I #1 UI, A.I #2 hook).
5. Visual editor: canvas, chọn, kéo, đổi kích thước, layer, bảng thuộc tính (A.I #1).
6. Command stack nối cả hai phía.
7. Theme manager: tạo, nhân bản, import/export, reset.
8. Gắn vào trang chủ sau một cài đặt, mặc định tắt.
9. Thử trên máy thật. Ghi kết quả vào SPEC §7.

## 11. Quyết định (đã chốt ngày 2026-12-05)

1. Phạm vi v1: chỉ trang chủ.
2. Điều khiển cảm ứng vẫn ở LayerController. Tái dùng `ControlEditor.kt`: đồng ý về nguyên tắc, nhưng cần duyệt SPEC §2.3 trước khi chạm file.
3. Action v1: chỉ điều hướng (`NAVIGATE_*`, `NONE`). Bỏ `TOGGLE_SIDEBAR`.
4. JSON: kotlinx-serialization.

Các quyết định gốc giữ nguyên bên dưới để tham khảo:

### Câu hỏi gốc

1. Phạm vi v1: chỉ trang chủ hay mọi màn?
2. Editor chỉ cho giao diện launcher. Điều khiển cảm ứng vẫn ở LayerController. Xác nhận.
3. Dùng lại `ControlEditor.kt` (cần duyệt SPEC §2.3) hay viết mới?
4. Định dạng: chỉ JSON hay thêm dạng khóa=giá trị?
5. Serialization: kotlinx (khớp NavKey) hay Gson? Đề xuất kotlinx.
6. Action nào gán được? Đề xuất v1 chỉ điều hướng.

## 12. Chưa kiểm chứng

- Hành vi trên máy thật. Không có máy.
- `minSdk`, grammar JSON của TextMate. Cần kiểm trong `build.gradle.kts` và `TextMateRegistry.kt` trước bước 4.
- Repo XOYO chưa bị sửa. Không push, không chạy CI ở repo đó.
