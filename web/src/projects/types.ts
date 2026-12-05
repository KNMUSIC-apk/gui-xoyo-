import type { LayoutDocument } from '../schema/layout'

/** Một dự án chỉnh sửa. Lưu trong localStorage qua projectsStore. */
export interface Project {
  id: string
  name: string
  templateId: string
  document: LayoutDocument
  createdAt: number
  updatedAt: number
  /** Lần cuối mở trong editor. null = chưa mở. */
  lastOpenedAt: number | null
}
