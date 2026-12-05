import { MIN_SIZE } from './defaults'
import { clampRect, snapValue } from './geometry'
import type { CanvasSize, Rect } from './types'

export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

export function clampNum(value: number, lo: number, hi: number): number {
  return Math.min(Math.max(value, lo), hi)
}

/**
 * Tính rect mới khi kéo một tay cầm. `start` là rect lúc bắt đầu kéo,
 * `dx`/`dy` là tổng độ dời tính bằng px logic (đã chia zoom).
 */
export function computeResizeRect(
  start: Rect,
  handle: ResizeHandle,
  dx: number,
  dy: number,
  grid: number,
  snap: boolean,
  canvas: CanvasSize,
): Rect {
  const west = handle.includes('w')
  const east = handle.includes('e')
  const north = handle.includes('n')
  const south = handle.includes('s')

  let left = start.x
  let right = start.x + start.w
  let top = start.y
  let bottom = start.y + start.h

  if (west) left = snapValue(start.x + dx, grid, snap)
  if (east) right = snapValue(right + dx, grid, snap)
  if (north) top = snapValue(start.y + dy, grid, snap)
  if (south) bottom = snapValue(bottom + dy, grid, snap)

  if (right - left < MIN_SIZE) {
    if (west) left = right - MIN_SIZE
    else right = left + MIN_SIZE
  }
  if (bottom - top < MIN_SIZE) {
    if (north) top = bottom - MIN_SIZE
    else bottom = top + MIN_SIZE
  }

  return clampRect({ x: left, y: top, w: right - left, h: bottom - top }, canvas)
}
