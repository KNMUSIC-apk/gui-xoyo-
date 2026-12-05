import type { CanvasSize } from './types'

export { PALETTE, paletteItemFor, type PaletteItem } from './library'

export const GRID_OPTIONS: readonly number[] = [4, 8, 16]
export const DEFAULT_GRID = 8

export const ZOOM_MIN = 0.25
export const ZOOM_MAX = 3
export const ZOOM_STEP = 1.2

export const MIN_SIZE = 8

export const DEFAULT_CANVAS: CanvasSize = { width: 1280, height: 720 }

/** Kích thước màn hình Android phổ biến. Chọn một mục để đổi canvas. */
export const CANVAS_PRESETS: { id: string; label: string; width: number; height: number }[] = [
  { id: 'landscape-hd', label: 'Android ngang 1280×720', width: 1280, height: 720 },
  { id: 'landscape-fhd', label: 'Android ngang 1920×1080', width: 1920, height: 1080 },
  { id: 'landscape-20-9', label: 'Điện thoại ngang 2400×1080', width: 2400, height: 1080 },
  { id: 'portrait-phone', label: 'Điện thoại dọc 360×800', width: 360, height: 800 },
  { id: 'portrait-pixel', label: 'Điện thoại dọc 412×915', width: 412, height: 915 },
  { id: 'tablet', label: 'Tablet dọc 800×1280', width: 800, height: 1280 },
]

