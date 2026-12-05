import { create } from 'zustand'
import { useEditorStore, type EditorState } from './editorStore'

/*
 * Hoàn tác / làm lại.
 * - Ghi lại bố cục (nodes, thứ tự, nhóm, khóa, canvas, tài liệu, theme editor).
 * - Đổi cấu trúc (thêm, xóa, nhóm, khóa, theme, JSON) là một bước riêng.
 * - Đổi vị trí, kích thước, thuộc tính: gộp trong một cử chỉ (đến khi thả chuột hoặc rời ô nhập,
 *   hoặc COALESCE_MS không đổi gì). Kéo không sinh hàng trăm bước.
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
  // Đổi cấu trúc (thêm, xóa, thứ tự, nhóm, khóa, canvas, tài liệu, theme) luôn là một bước riêng.
  const structural =
    snap.order !== current.order ||
    snap.groupOf !== current.groupOf ||
    snap.locked !== current.locked ||
    snap.canvas !== current.canvas ||
    snap.base !== current.base ||
    snap.extras !== current.extras
  // Chỉ đổi vị trí, kích thước, thuộc tính: gộp các lần liền nhau.
  const nodesChanged = snap.nodes !== current.nodes
  if (!structural && !nodesChanged) return

  if (structural) {
    pushStep(current)
    closeBurst()
  } else if (!burstOpen) {
    pushStep(current)
    burstOpen = true
    timer = setTimeout(() => {
      burstOpen = false
      timer = undefined
    }, COALESCE_MS)
  } else {
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(() => {
      burstOpen = false
      timer = undefined
    }, COALESCE_MS)
  }
  current = snap
  syncFlags()
}

function pushStep(prev: Snap): void {
  past.push(prev)
  if (past.length > LIMIT) past.shift()
  future.length = 0
}

/** Gắn một lần. Gọi nhiều lần vẫn an toàn. */
export function startHistory(): void {
  if (started) return
  started = true
  onChange(useEditorStore.getState())
  useEditorStore.subscribe(onChange)
  // Mỗi cử chỉ là một bước: thả chuột (kéo, đổi kích thước) và rời ô nhập (sửa thuộc tính).
  const endGesture = () => closeBurst()
  window.addEventListener('pointerup', endGesture)
  window.addEventListener('pointercancel', endGesture)
  window.addEventListener('focusout', endGesture)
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
