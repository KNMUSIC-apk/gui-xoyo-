import { create } from 'zustand'
import { useEditorStore, type EditorState } from './editorStore'

/*
 * Hoàn tác / làm lại.
 * - Ghi lại bố cục (nodes, thứ tự, nhóm, khóa, canvas, tài liệu, theme editor).
 * - Các thay đổi cách nhau dưới COALESCE_MS gộp thành một bước.
 *   Nhờ vậy kéo hoặc đổi kích thước không sinh hàng trăm bước.
 * - Đổi dự án mở ra thì xóa lịch sử.
 * - Chọn, zoom, lưới không nằm trong lịch sử.
 */

type Snap = Pick<EditorState, 'nodes' | 'order' | 'groupOf' | 'locked' | 'canvas' | 'base' | 'extras'>

const LIMIT = 100
const COALESCE_MS = 400

export const useHistoryFlags = create<{ canUndo: boolean; canRedo: boolean }>()(() => ({
  canUndo: false,
  canRedo: false,
}))

const past: Snap[] = []
const future: Snap[] = []
let current: Snap | null = null
let projectId: string | null = null
let applying = false
let burstOpen = false
let timer: ReturnType<typeof setTimeout> | undefined
let started = false

function pick(s: EditorState): Snap {
  return { nodes: s.nodes, order: s.order, groupOf: s.groupOf, locked: s.locked, canvas: s.canvas, base: s.base, extras: s.extras }
}

function syncFlags(): void {
  useHistoryFlags.setState({ canUndo: past.length > 0, canRedo: future.length > 0 })
}

function closeBurst(): void {
  burstOpen = false
  if (timer !== undefined) clearTimeout(timer)
  timer = undefined
}

function clearAll(): void {
  past.length = 0
  future.length = 0
  closeBurst()
  syncFlags()
}

function onChange(s: EditorState): void {
  if (s.projectId !== projectId) {
    projectId = s.projectId
    clearAll()
    current = pick(s)
    return
  }
  if (applying) {
    current = pick(s)
    return
  }
  const snap = pick(s)
  if (!current) {
    current = snap
    return
  }
  const changed =
    snap.nodes !== current.nodes ||
    snap.order !== current.order ||
    snap.groupOf !== current.groupOf ||
    snap.locked !== current.locked ||
    snap.canvas !== current.canvas ||
    snap.base !== current.base ||
    snap.extras !== current.extras
  if (!changed) return

  if (!burstOpen) {
    past.push(current)
    if (past.length > LIMIT) past.shift()
    future.length = 0
    burstOpen = true
  }
  if (timer !== undefined) clearTimeout(timer)
  timer = setTimeout(() => {
    burstOpen = false
    timer = undefined
  }, COALESCE_MS)
  current = snap
  syncFlags()
}

/** Gắn một lần. Gọi nhiều lần vẫn an toàn. */
export function startHistory(): void {
  if (started) return
  started = true
  onChange(useEditorStore.getState())
  useEditorStore.subscribe(onChange)
}

function restore(target: Snap): void {
  applying = true
  try {
    const s = useEditorStore.getState()
    const selected = s.selected.filter((id) => target.nodes[id] !== undefined)
    useEditorStore.setState({ ...target, selected })
  } finally {
    applying = false
  }
  current = pick(useEditorStore.getState())
}

export function undo(): boolean {
  closeBurst()
  const prev = past.pop()
  if (!prev) return false
  future.push(pick(useEditorStore.getState()))
  restore(prev)
  syncFlags()
  return true
}

export function redo(): boolean {
  closeBurst()
  const next = future.pop()
  if (!next) return false
  past.push(pick(useEditorStore.getState()))
  restore(next)
  syncFlags()
  return true
}
