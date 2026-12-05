import { useEffect } from 'react'
import { useToastStore } from '../stores/toastStore'
import { ZOOM_STEP } from './defaults'
import { useEditorStore } from './editorStore'
import { redo, startHistory, undo } from './history'

function warn(ok: boolean, message: string): void {
  if (!ok) useToastStore.getState().push(message, 'error')
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  )
}

/** Phím tắt editor. Bỏ qua khi người dùng đang gõ trong ô nhập. */
export function useEditorShortcuts(): void {
  useEffect(() => {
    startHistory()
    function onKey(e: KeyboardEvent) {
      if (isTypingTarget(e.target)) return
      const s = useEditorStore.getState()
      const mod = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()

      if (mod) {
        if (key === 'z') {
          e.preventDefault()
          if (e.shiftKey) warn(redo(), 'Không còn gì để làm lại')
          else warn(undo(), 'Không còn gì để hoàn tác')
        } else if (key === 'y') {
          e.preventDefault()
          warn(redo(), 'Không còn gì để làm lại')
        } else if (key === 'c') {
          e.preventDefault()
          warn(s.copySelected(), 'Chưa chọn thành phần để sao chép')
        } else if (key === 'v') {
          e.preventDefault()
          warn(s.paste(), 'Không có gì để dán, hoặc đã đạt giới hạn')
        } else if (key === 'd') {
          e.preventDefault()
          warn(s.duplicateSelected(), 'Chưa chọn thành phần, hoặc đã đạt giới hạn')
        } else if (key === 'g') {
          e.preventDefault()
          if (e.shiftKey) warn(s.ungroupSelected(), 'Thành phần chọn chưa thuộc nhóm nào')
          else warn(s.groupSelected(), 'Cần chọn ít nhất 2 thành phần để nhóm')
        } else if (key === 'a') {
          e.preventDefault()
          s.selectAll()
        }
        return
      }

      if (key === 'delete' || key === 'backspace') {
        if (s.selected.length === 0) return
        e.preventDefault()
        s.deleteSelected()
        return
      }
      if (key === 'escape') {
        s.clearSelection()
        return
      }
      if (key.startsWith('arrow')) {
        if (s.selected.length === 0) return
        e.preventDefault()
        // Mũi tên đi theo bước lưới. Shift đi từng 1px và bỏ qua bắt lưới.
        const step = e.shiftKey ? 1 : s.grid
        const dx = key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0
        const dy = key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0
        s.commitMove(dx, dy, e.shiftKey)
        return
      }
      if (key === '+' || key === '=') s.setZoom(s.zoom * ZOOM_STEP)
      else if (key === '-') s.setZoom(s.zoom / ZOOM_STEP)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
