import type { ComponentNode, LayoutDocument, ScreenLayout } from '../schema/layout'

/*
 * Chuyển LayoutDocument thành text JSON cho launcher.
 * Chỉ nhận dữ liệu thiết kế. Thông tin nội bộ editor (canvas, lưới, khóa, nhóm)
 * nằm trong Project.editor, không bao giờ vào file này.
 * Khóa không biết đến vẫn được giữ, không xóa.
 */

const COMPONENT_ORDER = ['id', 'kind', 'x', 'y', 'w', 'h', 'z', 'visible', 'action', 'props'] as const

function orderComponent(c: ComponentNode): Record<string, unknown> {
  const raw = c as unknown as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const k of COMPONENT_ORDER) {
    if (raw[k] !== undefined) out[k] = raw[k]
  }
  // Khóa không biết đến: giữ nguyên, thêm sau các khóa chuẩn.
  for (const k of Object.keys(raw)) {
    if (!(k in out) && raw[k] !== undefined) out[k] = raw[k]
  }
  return out
}

function orderScreens(screens: Record<string, ScreenLayout>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [name, screen] of Object.entries(screens)) {
    out[name] = { ...screen, components: screen.components.map(orderComponent) }
  }
  return out
}

export function serializeLayout(doc: LayoutDocument): string {
  const out: Record<string, unknown> = {
    schemaVersion: doc.schemaVersion,
    themeId: doc.themeId,
    screens: orderScreens(doc.screens),
  }
  if (doc.theme !== undefined) out.theme = doc.theme
  return JSON.stringify(out, null, 2) + '\n'
}
