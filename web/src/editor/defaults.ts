import { Layers, MousePointerClick, Square, Type, Box, LayoutGrid, Navigation, PanelLeft, type LucideIcon } from 'lucide-react'
import type { ComponentKind } from '../schema/layout'
import type { CanvasSize } from './types'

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

export interface PaletteItem {
  kind: ComponentKind
  label: string
  icon: LucideIcon
  width: number
  height: number
}

/** Thành phần có thể thêm từ Component Panel. Kích thước mặc định là pixel thiết kế. */
export const PALETTE: PaletteItem[] = [
  { kind: 'sidebar', label: 'Sidebar', icon: PanelLeft, width: 240, height: 720 },
  { kind: 'button', label: 'Nút', icon: MousePointerClick, width: 160, height: 48 },
  { kind: 'icon_button', label: 'Nút icon', icon: Square, width: 44, height: 44 },
  { kind: 'card', label: 'Thẻ', icon: LayoutGrid, width: 360, height: 200 },
  { kind: 'text', label: 'Chữ', icon: Type, width: 200, height: 32 },
  { kind: 'container', label: 'Khung', icon: Box, width: 320, height: 240 },
  { kind: 'widget', label: 'Widget', icon: Layers, width: 240, height: 160 },
  { kind: 'navigation_item', label: 'Mục điều hướng', icon: Navigation, width: 220, height: 44 },
]

export function paletteItemFor(kind: ComponentKind): PaletteItem {
  return PALETTE.find((p) => p.kind === kind) ?? PALETTE[0]!
}
