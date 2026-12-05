import { ClipboardPaste, Copy, CopyPlus, Grid3x3, Group, Magnet, Maximize, Redo2, Trash2, Ungroup, Undo2, ZoomIn, ZoomOut } from 'lucide-react'
import type { RefObject } from 'react'
import { Button } from '../components/ui/button'
import { useToastStore } from '../stores/toastStore'
import { CANVAS_PRESETS, GRID_OPTIONS, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from './defaults'
import { useEditorStore } from './editorStore'
import { redo, undo, useHistoryFlags } from './history'
import { clampNum } from './resize'
import type { CanvasSize } from './types'

/** Thu phóng vừa khung nhìn, chừa lề. */
export function fitZoom(el: HTMLElement | null, canvas: CanvasSize): number {
  if (!el) return 1
  const pad = 96
  const z = Math.min((el.clientWidth - pad) / canvas.width, (el.clientHeight - pad) / canvas.height)
  return clampNum(Math.floor(z * 100) / 100, ZOOM_MIN, ZOOM_MAX)
}

function warn(ok: boolean, message: string): void {
  if (!ok) useToastStore.getState().push(message, 'error')
}

interface EditorToolbarProps {
  viewportRef: RefObject<HTMLDivElement | null>
}

export function EditorToolbar({ viewportRef }: EditorToolbarProps) {
  const zoom = useEditorStore((s) => s.zoom)
  const grid = useEditorStore((s) => s.grid)
  const snap = useEditorStore((s) => s.snap)
  const showGrid = useEditorStore((s) => s.showGrid)
  const canvas = useEditorStore((s) => s.canvas)
  const hasSelection = useEditorStore((s) => s.selected.length > 0)
  const canUndo = useHistoryFlags((s) => s.canUndo)
  const canRedo = useHistoryFlags((s) => s.canRedo)

  const presetId = CANVAS_PRESETS.find((p) => p.width === canvas.width && p.height === canvas.height)?.id ?? 'custom'

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-2">
      <div className="flex flex-wrap items-center gap-1">
        <Button size="sm" variant="ghost" disabled={!canUndo} onClick={() => warn(undo(), 'Không còn gì để hoàn tác')}>
          <Undo2 /> Hoàn tác
        </Button>
        <Button size="sm" variant="ghost" disabled={!canRedo} onClick={() => warn(redo(), 'Không còn gì để làm lại')}>
          <Redo2 /> Làm lại
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!hasSelection}
          onClick={() => warn(useEditorStore.getState().copySelected(), 'Chưa chọn thành phần để sao chép')}
        >
          <Copy /> Sao chép
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => warn(useEditorStore.getState().paste(), 'Không có gì để dán, hoặc đã đạt giới hạn')}
        >
          <ClipboardPaste /> Dán
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!hasSelection}
          onClick={() => warn(useEditorStore.getState().duplicateSelected(), 'Không thể nhân đôi lúc này')}
        >
          <CopyPlus /> Nhân đôi
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!hasSelection}
          onClick={() => warn(useEditorStore.getState().groupSelected(), 'Cần chọn ít nhất 2 thành phần để nhóm')}
        >
          <Group /> Nhóm
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!hasSelection}
          onClick={() => warn(useEditorStore.getState().ungroupSelected(), 'Thành phần chọn chưa thuộc nhóm nào')}
        >
          <Ungroup /> Tách nhóm
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!hasSelection}
          onClick={() => useEditorStore.getState().deleteSelected()}
        >
          <Trash2 /> Xóa
        </Button>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-1">
        <Button
          size="icon"
          variant="ghost"
          aria-label="Thu nhỏ"
          onClick={() => useEditorStore.getState().setZoom(zoom / ZOOM_STEP)}
        >
          <ZoomOut />
        </Button>
        <span className="w-14 text-center text-xs tabular-nums text-muted-foreground" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Phóng to"
          onClick={() => useEditorStore.getState().setZoom(zoom * ZOOM_STEP)}
        >
          <ZoomIn />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Vừa khung nhìn"
          onClick={() => useEditorStore.getState().setZoom(fitZoom(viewportRef.current, canvas))}
        >
          <Maximize />
        </Button>

        <select
          aria-label="Kích thước lưới"
          value={grid}
          onChange={(e) => useEditorStore.getState().setGrid(Number(e.target.value))}
          className="h-8 rounded-md border border-input bg-background px-2 text-xs"
        >
          {GRID_OPTIONS.map((g) => (
            <option key={g} value={g}>
              Lưới {g}px
            </option>
          ))}
        </select>
        <Button
          size="icon"
          variant={showGrid ? 'secondary' : 'ghost'}
          aria-label="Hiện lưới"
          aria-pressed={showGrid}
          onClick={() => useEditorStore.getState().setShowGrid(!showGrid)}
        >
          <Grid3x3 />
        </Button>
        <Button
          size="icon"
          variant={snap ? 'secondary' : 'ghost'}
          aria-label="Bắt vào lưới"
          aria-pressed={snap}
          onClick={() => useEditorStore.getState().setSnap(!snap)}
        >
          <Magnet />
        </Button>

        <select
          aria-label="Kích thước canvas"
          value={presetId}
          onChange={(e) => {
            const p = CANVAS_PRESETS.find((x) => x.id === e.target.value)
            if (p) useEditorStore.getState().setCanvas(p.width, p.height)
          }}
          className="h-8 max-w-[220px] rounded-md border border-input bg-background px-2 text-xs"
        >
          {presetId === 'custom' && (
            <option value="custom" disabled>
              {canvas.width} × {canvas.height} (tùy chỉnh)
            </option>
          )}
          {CANVAS_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
