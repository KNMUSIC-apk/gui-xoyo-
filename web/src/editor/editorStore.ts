import { create } from 'zustand'
import { MAX_COMPONENTS_PER_SCREEN, MAX_PROPS_PER_COMPONENT } from '../schema/layout'
import type { ActionName, ComponentKind, LayoutDocument, PropValue, ThemeOverrides } from '../schema/layout'
import type { EditorMeta, EditorThemeExtras } from '../projects/types'
import { DEFAULT_CANVAS, DEFAULT_GRID, ZOOM_MAX, ZOOM_MIN, paletteItemFor } from './defaults'
import { DEFAULT_EXTRAS } from './theme/extras'
import { documentToSnapshot } from './docMapping'
import { clampRect, randomSuffix, resolveRect, snapValue } from './geometry'
import { clampNum, computeResizeRect, type ResizeHandle } from './resize'
import type { CanvasSize, EditorNode, Rect } from './types'

/*
 * Store của editor.
 *
 * Cách tối ưu render:
 * - Node lưu theo id trong `nodes`. Sửa một node chỉ tạo object mới cho node đó.
 *   Component node đọc `s.nodes[id]`, nên chỉ node đó render lại.
 * - `order` là mảng id. Canvas chỉ render lại khi thứ tự hoặc số lượng đổi.
 * - Kéo dùng `drag` (một delta chung). Chỉ node đang chọn đọc delta, node khác bỏ qua.
 */

export interface Delta {
  dx: number
  dy: number
}
export const NO_DELTA: Delta = { dx: 0, dy: 0 }

export interface Clipboard {
  nodes: EditorNode[]
  groups: Record<string, string>
  pastes: number
}

export interface Flags {
  locked?: boolean
  visible?: boolean
}

const PASTE_STEP = 16

interface Core {
  nodes: Record<string, EditorNode>
  order: string[]
  groupOf: Record<string, string>
  locked: Record<string, true>
  selected: string[]
  canvas: CanvasSize
  grid: number
  snap: boolean
}

export interface EditorState extends Core {
  projectId: string | null
  base: LayoutDocument | null
  /** Theme chỉ dành cho editor. Không vào JSON. */
  extras: EditorThemeExtras
  showGrid: boolean
  zoom: number
  drag: Delta
  clipboard: Clipboard | null

  load: (projectId: string, doc: LayoutDocument, meta: EditorMeta) => void
  setZoom: (zoom: number) => void
  setGrid: (grid: number) => void
  setSnap: (snap: boolean) => void
  setShowGrid: (show: boolean) => void
  /** Sửa theme editor-only. */
  setExtras: (patch: Partial<EditorThemeExtras>) => void
  /** Sửa theme xuất cho launcher. Giá trị undefined = bỏ khóa đó. */
  setDocTheme: (patch: ThemeOverrides) => void
  setCanvas: (width: number, height: number) => void

  selectNode: (id: string, mode: 'replace' | 'toggle') => void
  selectAll: () => void
  clearSelection: () => void

  addNode: (kind: ComponentKind, x: number, y: number) => string | null
  setDrag: (dx: number, dy: number) => void
  commitMove: (dx: number, dy: number, free?: boolean) => void
  resizeNode: (id: string, start: Rect, handle: ResizeHandle, dx: number, dy: number) => void
  setNodeRect: (id: string, patch: Partial<Rect>) => void
  setNodeAction: (id: string, action: ActionName | undefined) => void
  /** Ghi thuộc tính vào props. undefined = xóa key. Trả false nếu vượt 32 key. */
  setProps: (id: string, patch: Record<string, PropValue | undefined>) => boolean
  setFlags: (ids: string[], flags: Flags) => void

  deleteSelected: () => void
  copySelected: () => boolean
  paste: () => boolean
  duplicateSelected: () => boolean
  groupSelected: () => boolean
  ungroupSelected: () => boolean
  moveLayer: (id: string, dir: 'up' | 'down' | 'front' | 'back') => void
}

function uniqueId(kind: string, taken: Set<string>): string {
  let id: string
  do {
    id = `${kind}_${randomSuffix(6)}`
  } while (taken.has(id))
  return id
}

function newGroupId(): string {
  return `g_${Date.now().toString(36)}${randomSuffix(4)}`
}

function existingSelected(s: Pick<Core, 'nodes' | 'selected'>): string[] {
  return s.selected.filter((id) => s.nodes[id] !== undefined)
}

function expandGroup(s: Pick<Core, 'groupOf' | 'order'>, id: string): string[] {
  const g = s.groupOf[id]
  if (!g) return [id]
  return s.order.filter((x) => s.groupOf[x] === g)
}

/**
 * Độ dời thật của cả nhóm chọn sau khi bắt lưới.
 * Bắt theo cạnh trên-trái của bounding box, không bắt từng node.
 * Node khóa hoặc ẩn không di chuyển.
 */
export function computeMoveDelta(
  s: Pick<Core, 'nodes' | 'selected' | 'locked' | 'canvas' | 'grid'>,
  dx: number,
  dy: number,
  useSnap: boolean,
): Delta {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  let any = false
  for (const id of s.selected) {
    const n = s.nodes[id]
    if (!n || !n.visible || s.locked[id]) continue
    const r = resolveRect(n, s.canvas)
    any = true
    minX = Math.min(minX, r.x)
    minY = Math.min(minY, r.y)
    maxX = Math.max(maxX, r.x + r.w)
    maxY = Math.max(maxY, r.y + r.h)
  }
  if (!any) return NO_DELTA

  const w = maxX - minX
  const h = maxY - minY
  const nx = clampNum(snapValue(minX + dx, s.grid, useSnap), 0, Math.max(0, s.canvas.width - w))
  const ny = clampNum(snapValue(minY + dy, s.grid, useSnap), 0, Math.max(0, s.canvas.height - h))
  return { dx: nx - minX, dy: ny - minY }
}

interface Materialized {
  nodes: EditorNode[]
  ids: string[]
  groupOf: Record<string, string>
}

/** Tạo bản sao node với id mới, dời theo offset, giữ nhóm (nhóm mới). */
function materialize(
  source: EditorNode[],
  groups: Record<string, string>,
  offset: number,
  canvas: CanvasSize,
  taken: Set<string>,
): Materialized {
  const used = new Set(taken)
  const idMap = new Map<string, string>()
  for (const src of source) {
    const id = uniqueId(src.kind, used)
    used.add(id)
    idMap.set(src.id, id)
  }

  const groupMap = new Map<string, string>()
  const nodes: EditorNode[] = []
  const groupOf: Record<string, string> = {}
  for (const src of source) {
    const id = idMap.get(src.id)
    if (!id) continue
    const r0 = resolveRect(src, canvas)
    const r = clampRect({ x: r0.x + offset, y: r0.y + offset, w: r0.w, h: r0.h }, canvas)
    nodes.push({ ...src, id, x: r.x, y: r.y, w: r.w, h: r.h })

    const g = groups[src.id]
    if (g) {
      let ng = groupMap.get(g)
      if (!ng) {
        ng = newGroupId()
        groupMap.set(g, ng)
      }
      groupOf[id] = ng
    }
  }
  return { nodes, ids: nodes.map((n) => n.id), groupOf }
}

function insertNodes(s: Core, m: Materialized): Partial<Core> {
  const nodes = { ...s.nodes }
  for (const n of m.nodes) nodes[n.id] = n
  return {
    nodes,
    order: [...s.order, ...m.ids],
    groupOf: { ...s.groupOf, ...m.groupOf },
    selected: m.ids,
  }
}

const initialCore: Core = {
  nodes: {},
  order: [],
  groupOf: {},
  locked: {},
  selected: [],
  canvas: DEFAULT_CANVAS,
  grid: DEFAULT_GRID,
  snap: true,
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  ...initialCore,
  projectId: null,
  base: null,
  extras: DEFAULT_EXTRAS,
  showGrid: true,
  zoom: 1,
  drag: NO_DELTA,
  clipboard: null,

  load: (projectId, doc, meta) => {
    const snap = documentToSnapshot(doc, meta)
    set({
      projectId,
      base: doc,
      nodes: snap.nodes,
      order: snap.order,
      groupOf: snap.groupOf,
      locked: snap.locked,
      selected: [],
      canvas: { ...meta.canvas },
      grid: meta.grid,
      extras: meta.theme ?? DEFAULT_EXTRAS,
      drag: NO_DELTA,
      clipboard: null,
    })
  },

  setZoom: (zoom) => set({ zoom: clampNum(zoom, ZOOM_MIN, ZOOM_MAX) }),
  setGrid: (grid) => set({ grid }),
  setSnap: (snap) => set({ snap }),
  setShowGrid: (show) => set({ showGrid: show }),

  setExtras: (patch) => set((st) => ({ extras: { ...st.extras, ...patch } })),

  setDocTheme: (patch) => {
    const s = get()
    if (!s.base) return
    const theme: ThemeOverrides = { ...s.base.theme, ...patch }
    for (const k of Object.keys(theme) as (keyof ThemeOverrides)[]) {
      if (theme[k] === undefined) delete theme[k]
    }
    set({ base: { ...s.base, theme } })
  },

  setCanvas: (width, height) => {
    const s = get()
    const canvas: CanvasSize = { width, height }
    const nodes = { ...s.nodes }
    for (const id of s.order) {
      const n = nodes[id]
      if (!n) continue
      const r = resolveRect(n, canvas)
      const c = clampRect(r, canvas)
      if (c.x !== r.x || c.y !== r.y || c.w !== r.w || c.h !== r.h) {
        nodes[id] = { ...n, x: c.x, y: c.y, w: c.w, h: c.h }
      }
    }
    set({ canvas, nodes })
  },

  selectNode: (id, mode) => {
    const s = get()
    if (!s.nodes[id]) return
    if (mode === 'toggle') {
      const next = new Set(s.selected)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      set({ selected: [...next] })
      return
    }
    set({ selected: expandGroup(s, id) })
  },

  selectAll: () => {
    const s = get()
    set({ selected: s.order.filter((id) => s.nodes[id]?.visible) })
  },

  clearSelection: () => {
    if (get().selected.length === 0) return
    set({ selected: [] })
  },

  addNode: (kind, x, y) => {
    const s = get()
    if (s.order.length >= MAX_COMPONENTS_PER_SCREEN) return null
    const def = paletteItemFor(kind)
    const id = uniqueId(kind, new Set(Object.keys(s.nodes)))
    const r = clampRect(
      { x: snapValue(x, s.grid, s.snap), y: snapValue(y, s.grid, s.snap), w: def.width, h: def.height },
      s.canvas,
    )
    const node: EditorNode = { id, kind, x: r.x, y: r.y, w: r.w, h: r.h, visible: true, props: { ...def.defaults } }
    set({ nodes: { ...s.nodes, [id]: node }, order: [...s.order, id], selected: [id] })
    return id
  },

  setDrag: (dx, dy) => {
    const cur = get().drag
    if (cur.dx === dx && cur.dy === dy) return
    set({ drag: { dx, dy } })
  },

  commitMove: (dx, dy, free = false) => {
    const s = get()
    const d = computeMoveDelta(s, dx, dy, s.snap && !free)
    const nodes = { ...s.nodes }
    if (d.dx !== 0 || d.dy !== 0) {
      for (const id of s.selected) {
        const n = nodes[id]
        if (!n || !n.visible || s.locked[id]) continue
        nodes[id] = { ...n, x: Math.round(n.x + d.dx), y: Math.round(n.y + d.dy) }
      }
    }
    set({ nodes, drag: NO_DELTA })
  },

  resizeNode: (id, start, handle, dx, dy) => {
    const s = get()
    const n = s.nodes[id]
    if (!n || s.locked[id]) return
    const r = computeResizeRect(start, handle, dx, dy, s.grid, s.snap, s.canvas)
    if (r.x === n.x && r.y === n.y && r.w === n.w && r.h === n.h) return
    set({ nodes: { ...s.nodes, [id]: { ...n, x: r.x, y: r.y, w: r.w, h: r.h } } })
  },

  setNodeRect: (id, patch) => {
    const s = get()
    const n = s.nodes[id]
    if (!n || s.locked[id]) return
    const cur = resolveRect(n, s.canvas)
    const r = clampRect({ ...cur, ...patch }, s.canvas)
    set({ nodes: { ...s.nodes, [id]: { ...n, x: r.x, y: r.y, w: r.w, h: r.h } } })
  },

  setNodeAction: (id, action) => {
    const s = get()
    const n = s.nodes[id]
    if (!n) return
    const next: EditorNode = { ...n }
    if (action) next.action = action
    else delete next.action
    set({ nodes: { ...s.nodes, [id]: next } })
  },

  setProps: (id, patch) => {
    const s = get()
    const n = s.nodes[id]
    if (!n) return false
    const props: Record<string, PropValue> = { ...(n.props ?? {}) }
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) delete props[key]
      else props[key] = value
    }
    if (Object.keys(props).length > MAX_PROPS_PER_COMPONENT) return false
    set({ nodes: { ...s.nodes, [id]: { ...n, props } } })
    return true
  },

  setFlags: (ids, flags) => {
    const s = get()
    const nodes = { ...s.nodes }
    const locked = { ...s.locked }
    for (const id of ids) {
      const n = nodes[id]
      if (!n) continue
      if (flags.visible !== undefined) nodes[id] = { ...n, visible: flags.visible }
      if (flags.locked !== undefined) {
        if (flags.locked) locked[id] = true
        else delete locked[id]
      }
    }
    set({ nodes, locked })
  },

  deleteSelected: () => {
    const s = get()
    const ids = new Set(existingSelected(s))
    if (ids.size === 0) return
    const nodes = { ...s.nodes }
    const groupOf = { ...s.groupOf }
    const locked = { ...s.locked }
    for (const id of ids) {
      delete nodes[id]
      delete groupOf[id]
      delete locked[id]
    }
    set({
      nodes,
      groupOf,
      locked,
      order: s.order.filter((id) => !ids.has(id)),
      selected: [],
    })
  },

  copySelected: () => {
    const s = get()
    const ids = existingSelected(s)
    if (ids.length === 0) return false
    const nodes: EditorNode[] = []
    const groups: Record<string, string> = {}
    for (const id of ids) {
      const n = s.nodes[id]
      if (n) nodes.push(n)
      const g = s.groupOf[id]
      if (g) groups[id] = g
    }
    set({ clipboard: { nodes, groups, pastes: 0 } })
    return true
  },

  paste: () => {
    const s = get()
    const clip = s.clipboard
    if (!clip || clip.nodes.length === 0) return false
    const offset = PASTE_STEP * (clip.pastes + 1)
    const m = materialize(clip.nodes, clip.groups, offset, s.canvas, new Set(Object.keys(s.nodes)))
    if (s.order.length + m.nodes.length > MAX_COMPONENTS_PER_SCREEN) return false
    set({ ...insertNodes(s, m), clipboard: { ...clip, pastes: clip.pastes + 1 } })
    return true
  },

  duplicateSelected: () => {
    const s = get()
    const ids = existingSelected(s)
    if (ids.length === 0) return false
    const source: EditorNode[] = []
    const groups: Record<string, string> = {}
    for (const id of ids) {
      const n = s.nodes[id]
      if (n) source.push(n)
      const g = s.groupOf[id]
      if (g) groups[id] = g
    }
    const m = materialize(source, groups, PASTE_STEP, s.canvas, new Set(Object.keys(s.nodes)))
    if (s.order.length + m.nodes.length > MAX_COMPONENTS_PER_SCREEN) return false
    set(insertNodes(s, m))
    return true
  },

  groupSelected: () => {
    const s = get()
    const ids = existingSelected(s)
    if (ids.length < 2) return false
    const g = newGroupId()
    const groupOf = { ...s.groupOf }
    for (const id of ids) groupOf[id] = g
    set({ groupOf })
    return true
  },

  ungroupSelected: () => {
    const s = get()
    const groupsTouched = new Set<string>()
    for (const id of existingSelected(s)) {
      const g = s.groupOf[id]
      if (g) groupsTouched.add(g)
    }
    if (groupsTouched.size === 0) return false
    const groupOf: Record<string, string> = {}
    for (const [id, g] of Object.entries(s.groupOf)) {
      if (!groupsTouched.has(g)) groupOf[id] = g
    }
    set({ groupOf })
    return true
  },

  moveLayer: (id, dir) => {
    const s = get()
    const i = s.order.indexOf(id)
    if (i < 0) return
    const rest = s.order.filter((x) => x !== id)
    let at: number
    if (dir === 'front') at = rest.length
    else if (dir === 'back') at = 0
    else if (dir === 'up') at = Math.min(i + 1, rest.length)
    else at = Math.max(i - 1, 0)
    rest.splice(at, 0, id)
    set({ order: rest })
  },
}))
