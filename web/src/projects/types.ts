import type { LayoutDocument } from '../schema/layout'

/** Thành phần theme chỉ dùng trong editor (không có trong schema XOYO v1). */
export interface EditorThemeExtras {
  mode: 'dark' | 'light'
  darkBackground: string
  lightBackground: string
  gradient: { enabled: boolean; from: string; to: string; angle: number }
  typography: { font: 'system' | 'serif' | 'mono'; scale: number }
  shadow: { enabled: boolean; blur: number; opacity: number }
  /** Màu theo loại component, chỉ để xem trước. */
  components: Record<string, { background?: string; foreground?: string }>
}

/** Thông tin chỉ dùng trong editor. Không đưa vào schema gửi sang Android. */
export interface EditorMeta {
  canvas: { width: number; height: number }
  grid: number
  /** Id node đang khóa. */
  lockedIds: string[]
  /** nodeId -> groupId. Node cùng groupId được chọn và di chuyển cùng nhau. */
  groupOf: Record<string, string>
  /** Theme chỉ dành cho editor. Dự án cũ không có: dùng mặc định. */
  theme?: EditorThemeExtras
}

/** Một dự án chỉnh sửa. Lưu trong localStorage qua projectsStore. */
export interface Project {
  id: string
  name: string
  templateId: string
  document: LayoutDocument
  /** Có từ giai đoạn 3. Dự án cũ không có: dùng giá trị mặc định. */
  editor?: EditorMeta
  createdAt: number
  updatedAt: number
  /** Lần cuối mở trong editor. null = chưa mở. */
  lastOpenedAt: number | null
}
