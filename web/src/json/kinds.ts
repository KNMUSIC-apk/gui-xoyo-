import { COMPONENT_KINDS, type ComponentKind } from '../schema/layout'

/**
 * Kind mà launcher XOYO v1 đọc được. Phải khớp enum ComponentKind bên Android
 * và `schema/layout.schema.json`. Đổi danh sách này = đổi schema, cần duyệt.
 */
export const LAUNCHER_KINDS: readonly ComponentKind[] = [
  'sidebar',
  'button',
  'icon_button',
  'card',
  'text',
  'container',
  'widget',
  'navigation_item',
]

/** Kind chỉ có trong editor. Chưa xuất được cho launcher. */
export const EDITOR_ONLY_KINDS: readonly ComponentKind[] = COMPONENT_KINDS.filter(
  (k) => !LAUNCHER_KINDS.includes(k),
)

export function isEditorOnlyKind(value: string): boolean {
  return (EDITOR_ONLY_KINDS as readonly string[]).includes(value)
}
