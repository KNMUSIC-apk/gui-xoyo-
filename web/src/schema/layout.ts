// Kiểu dữ liệu khớp schema/layout.schema.json (schemaVersion 1).
// Giai đoạn 1: chỉ kiểu và guard cơ bản. Kiểm tra đầy đủ sẽ thêm ở giai đoạn sau.

export const LAYOUT_SCHEMA_VERSION = 1 as const

export const MAX_COMPONENTS_PER_SCREEN = 200
export const MAX_PROPS_PER_COMPONENT = 32

export const COMPONENT_KINDS = [
  'sidebar',
  'button',
  'icon_button',
  'card',
  'text',
  'container',
  'widget',
  'navigation_item',
  'image',
  'divider',
  'navigation_bar',
  'switch',
  'slider',
  'input',
  'progress_bar',
  'fps_counter',
  'system_stats',
] as const

export type ComponentKind = (typeof COMPONENT_KINDS)[number]

export const ACTION_NAMES = [
  'NAVIGATE_HOME',
  'NAVIGATE_LIBRARY',
  'NAVIGATE_VERSIONS',
  'NAVIGATE_SETTINGS',
  'NAVIGATE_CONTENT_MODS',
  'NAVIGATE_DOWNLOAD',
  'NONE',
] as const

export type ActionName = (typeof ACTION_NAMES)[number]

/** Kích thước: số px logic, hoặc 'fill'. */
export type Dimension = number | 'fill'

export type PropValue = string | number | boolean

export interface ComponentNode {
  id: string
  kind: ComponentKind
  x?: number
  y?: number
  w?: Dimension
  h?: Dimension
  z?: number
  visible?: boolean
  action?: ActionName
  props?: Record<string, PropValue>
}

export interface ScreenLayout {
  components: ComponentNode[]
}

export interface ThemeOverrides {
  primary?: string
  secondary?: string
  radius?: number
  glass?: boolean
  textOpacity?: number
}

export interface LayoutDocument {
  schemaVersion: typeof LAYOUT_SCHEMA_VERSION
  themeId: string
  screens: Record<string, ScreenLayout>
  theme?: ThemeOverrides
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Guard nông: chỉ kiểm tra dạng cơ bản. Validator đầy đủ nằm ở bản Android. */
export function isLayoutDocument(value: unknown): value is LayoutDocument {
  if (!isRecord(value)) return false
  return (
    value.schemaVersion === LAYOUT_SCHEMA_VERSION &&
    typeof value.themeId === 'string' &&
    isRecord(value.screens)
  )
}
