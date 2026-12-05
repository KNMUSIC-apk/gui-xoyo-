import { useDroppable } from '@dnd-kit/core'
import type { CSSProperties, RefObject } from 'react'
import { useEditorStore } from './editorStore'
import { NodeView } from './NodeView'

export const CANVAS_DROP_ID = 'editor-canvas'

interface EditorCanvasProps {
  viewportRef: RefObject<HTMLDivElement | null>
}

/** Canvas trung tâm. Kích thước là pixel thiết kế, hiển thị theo zoom. */
export function EditorCanvas({ viewportRef }: EditorCanvasProps) {
  const canvas = useEditorStore((s) => s.canvas)
  const zoom = useEditorStore((s) => s.zoom)
  const grid = useEditorStore((s) => s.grid)
  const showGrid = useEditorStore((s) => s.showGrid)
  const order = useEditorStore((s) => s.order)
  const clearSelection = useEditorStore((s) => s.clearSelection)

  const { setNodeRef } = useDroppable({ id: CANVAS_DROP_ID })

  const width = canvas.width * zoom
  const height = canvas.height * zoom
  const cell = grid * zoom

  // Lưới chỉ vẽ khi ô đủ lớn để nhìn rõ.
  const gridStyle: CSSProperties | undefined =
    showGrid && cell >= 4
      ? {
          backgroundImage:
            'linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
          backgroundSize: `${cell}px ${cell}px`,
        }
      : undefined

  return (
    <div
      ref={viewportRef}
      className="relative min-h-[420px] flex-1 overflow-auto rounded-lg border border-border bg-muted/30"
    >
      <div className="flex min-h-full min-w-full p-8">
        <div className="relative m-auto shrink-0">
          <span className="absolute -top-6 left-0 whitespace-nowrap text-xs text-muted-foreground">
            {canvas.width} × {canvas.height} px · {Math.round(zoom * 100)}%
          </span>
          <div
            ref={setNodeRef}
            data-testid="editor-canvas"
            aria-label={`Canvas ${canvas.width} × ${canvas.height}`}
            className="relative bg-card shadow-sm ring-1 ring-border"
            style={{ width, height, ...gridStyle }}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) clearSelection()
            }}
          >
            {order.map((id, i) => (
              <NodeView key={id} id={id} z={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
