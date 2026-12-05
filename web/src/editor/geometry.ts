import type { CanvasSize, EditorNode, Rect } from './types'
import { MIN_SIZE } from './defaults'

/** Bắt vào lưới. Khi tắt snap chỉ làm tròn thành số nguyên. */
export function snapValue(value: number, grid: number, enabled: boolean): number {
  if (!enabled || grid <= 0) return Math.round(value)
  return Math.round(value / grid) * grid
}

/** Quy đổi 'fill' sang pixel thật của canvas. */
export function resolveRect(node: EditorNode, canvas: CanvasSize): Rect {
  return {
    x: node.x,
    y: node.y,
    w: node.w === 'fill' ? canvas.width : node.w,
    h: node.h === 'fill' ? canvas.height : node.h,
  }
}

/** Giữ rect trong canvas và không nhỏ hơn MIN_SIZE. */
export function clampRect(r: Rect, canvas: CanvasSize): Rect {
  const w = Math.min(Math.max(r.w, MIN_SIZE), canvas.width)
  const h = Math.min(Math.max(r.h, MIN_SIZE), canvas.height)
  const x = Math.min(Math.max(r.x, 0), canvas.width - w)
  const y = Math.min(Math.max(r.y, 0), canvas.height - h)
  return { x, y, w, h }
}

export function intersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

const ID_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789'

/** Hậu tố ngẫu nhiên, chữ thường. Hợp lệ với regex id của schema. */
export function randomSuffix(length = 6): string {
  let out = ''
  for (let i = 0; i < length; i++) {
    out += ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)]
  }
  return out
}
