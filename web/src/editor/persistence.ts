import { useEffect } from 'react'
import type { EditorMeta } from '../projects/types'
import type { LayoutDocument } from '../schema/layout'
import { useProjectsStore } from '../stores/projectsStore'
import { DEFAULT_META, snapshotToDocument, snapshotToMeta } from './docMapping'
import { useEditorStore } from './editorStore'

const SAVE_DELAY_MS = 250

/** Nạp dự án vào editor store. Trả về false nếu dự án không tồn tại. */
export function loadProjectIntoEditor(projectId: string): boolean {
  const p = useProjectsStore.getState().projects.find((x) => x.id === projectId)
  if (!p) return false
  useEditorStore.getState().load(p.id, p.document, p.editor ?? DEFAULT_META)
  return true
}

/** Meta nội bộ editor (canvas, lưới, khóa, nhóm). Không đi vào JSON cho launcher. */
export function currentMeta(): EditorMeta {
  const s = useEditorStore.getState()
  return snapshotToMeta({ nodes: s.nodes, order: s.order, groupOf: s.groupOf, locked: s.locked }, s.canvas, s.grid, s.extras)
}

/** Đưa tài liệu đã kiểm tra vào canvas. Giữ nguyên meta nội bộ. */
export function applyDocumentToEditor(projectId: string, doc: LayoutDocument): void {
  useEditorStore.getState().load(projectId, doc, currentMeta())
}

/** Tài liệu hiện tại (tính từ store). Dùng cho xuất JSON. */
export function currentDocument(): LayoutDocument | null {
  const s = useEditorStore.getState()
  if (!s.base) return null
  return snapshotToDocument(s.base, { nodes: s.nodes, order: s.order, groupOf: s.groupOf, locked: s.locked })
}

/** Ghi store vào dự án ngay. Gọi trước các thao tác đọc dự án (nhân bản, xuất). */
export function saveEditorNow(projectId: string): void {
  const s = useEditorStore.getState()
  const snap = { nodes: s.nodes, order: s.order, groupOf: s.groupOf, locked: s.locked }
  if (!s.base) return
  const doc = snapshotToDocument(s.base, snap)
  useProjectsStore.getState().saveEditor(projectId, doc, snapshotToMeta(snap, s.canvas, s.grid, s.extras))
}

/**
 * Tự lưu khi dữ liệu thiết kế đổi (debounce). Không đăng ký theo zoom/chọn,
 * nên kéo hay chọn không gây ghi localStorage.
 */
export function useEditorPersistence(projectId: string): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const unsubscribe = useEditorStore.subscribe((s, prev) => {
      if (
        s.nodes === prev.nodes &&
        s.order === prev.order &&
        s.groupOf === prev.groupOf &&
        s.locked === prev.locked &&
        s.canvas === prev.canvas &&
        s.grid === prev.grid &&
        s.extras === prev.extras &&
        s.base === prev.base
      ) {
        return
      }
      if (timer !== undefined) clearTimeout(timer)
      timer = setTimeout(() => {
        timer = undefined
        saveEditorNow(projectId)
      }, SAVE_DELAY_MS)
    })

    return () => {
      unsubscribe()
      if (timer !== undefined) {
        clearTimeout(timer)
        saveEditorNow(projectId)
      }
    }
  }, [projectId])
}
