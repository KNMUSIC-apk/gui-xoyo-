import type { ActionName, ComponentKind, Dimension, PropValue } from '../schema/layout'

/** Node trong editor. Toạ độ theo pixel thiết kế của canvas. */
export interface EditorNode {
  id: string
  kind: ComponentKind
  x: number
  y: number
  /** 'fill' giữ nguyên nếu người dùng không đổi kích thước. */
  w: Dimension
  h: Dimension
  visible: boolean
  action?: ActionName
  props?: Record<string, PropValue>
}

export interface CanvasSize {
  width: number
  height: number
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Phần dữ liệu có thể hoàn tác. Lưu theo tham chiếu, không sao chép sâu. */
export interface EditorSnapshot {
  nodes: Record<string, EditorNode>
  order: string[]
  groupOf: Record<string, string>
  locked: Record<string, true>
}
