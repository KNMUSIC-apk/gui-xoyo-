import type { LayoutDocument } from '../schema/layout'

/** Thông tin chỉ dùng trong editor. Không đưa vào schema gửi sang Android. */
export interface EditorMeta {
  canvas: { width: number; height: number }
  grid: number
  /** Id node đang khóa. */
  lockedIds: string[]
  /** nodeId -> groupId. Node cùng groupId được chọn và di chuyển cùng nhau. */
  groupOf: Record<string, string>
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
