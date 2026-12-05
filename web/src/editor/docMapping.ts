import type { EditorMeta, EditorThemeExtras } from '../projects/types'
import type { ComponentNode, LayoutDocument } from '../schema/layout'
import { DEFAULT_CANVAS, paletteItemFor } from './defaults'
import type { EditorNode, EditorSnapshot } from './types'

/** Đọc tài liệu + meta thành trạng thái editor. Node trùng id bị bỏ qua. */
export function documentToSnapshot(doc: LayoutDocument, meta: EditorMeta): EditorSnapshot {
  const comps = doc.screens.home?.components ?? []
  const sorted = comps
    .map((c, i) => ({ c, i }))
    .sort((a, b) => (a.c.z ?? 0) - (b.c.z ?? 0) || a.i - b.i)
    .map((x) => x.c)

  const nodes: Record<string, EditorNode> = {}
  const order: string[] = []
  for (const c of sorted) {
    if (nodes[c.id]) continue
    const def = paletteItemFor(c.kind)
    nodes[c.id] = {
      id: c.id,
      kind: c.kind,
      x: c.x ?? 0,
      y: c.y ?? 0,
      w: c.w ?? def.width,
      h: c.h ?? def.height,
      visible: c.visible ?? true,
      action: c.action,
      props: c.props,
    }
    order.push(c.id)
  }

  const locked: Record<string, true> = {}
  for (const id of meta.lockedIds) if (nodes[id]) locked[id] = true

  const groupOf: Record<string, string> = {}
  for (const [id, g] of Object.entries(meta.groupOf)) if (nodes[id]) groupOf[id] = g

  return { nodes, order, groupOf, locked }
}

/** Trạng thái editor thành tài liệu schema v1. Các màn khác và theme giữ nguyên từ base. */
export function snapshotToDocument(base: LayoutDocument, snap: EditorSnapshot): LayoutDocument {
  const components: ComponentNode[] = snap.order.flatMap((id, z) => {
    const n = snap.nodes[id]
    if (!n) return []
    const c: ComponentNode = {
      id: n.id,
      kind: n.kind,
      x: Math.round(n.x),
      y: Math.round(n.y),
      w: typeof n.w === 'number' ? Math.round(n.w) : 'fill',
      h: typeof n.h === 'number' ? Math.round(n.h) : 'fill',
      z,
      visible: n.visible,
    }
    if (n.action) c.action = n.action
    if (n.props && Object.keys(n.props).length > 0) c.props = n.props
    return [c]
  })
  // Chỉ ghi màn home khi nguồn đã có home hoặc canvas có component.
  // Tránh thêm home rỗng vào file không có home (ví dụ screens: {}).
  if (!base.screens.home && components.length === 0) {
    return { ...base, screens: { ...base.screens } }
  }
  return {
    ...base,
    screens: { ...base.screens, home: { components } },
  }
}

/** Meta cần lưu cùng tài liệu. */
export function snapshotToMeta(
  snap: EditorSnapshot,
  canvas: { width: number; height: number },
  grid: number,
  theme?: EditorThemeExtras,
): EditorMeta {
  return {
    canvas: { ...canvas },
    grid,
    lockedIds: Object.keys(snap.locked).filter((id) => snap.nodes[id]),
    groupOf: { ...snap.groupOf },
    ...(theme ? { theme } : {}),
  }
}

export const DEFAULT_META: EditorMeta = {
  canvas: { ...DEFAULT_CANVAS },
  grid: 8,
  lockedIds: [],
  groupOf: {},
}
