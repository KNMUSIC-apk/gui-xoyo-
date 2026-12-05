import { useDndMonitor, useDraggable } from '@dnd-kit/core'
import { Lock } from 'lucide-react'
import { memo, useRef, type CSSProperties } from 'react'
import { cn } from '../lib/cn'
import type { ComponentKind } from '../schema/layout'
import { paletteItemFor } from './defaults'
import { NO_DELTA, useEditorStore } from './editorStore'
import { resolveRect } from './geometry'
import type { ResizeHandle } from './resize'
import type { Rect } from './types'

const KIND_STYLE: Record<ComponentKind, string> = {
  sidebar: 'bg-card',
  button: 'bg-primary/25 text-center',
  icon_button: 'bg-secondary',
  card: 'bg-card shadow-sm',
  text: 'bg-transparent border-dashed',
  container: 'bg-muted/50 border-dashed',
  widget: 'bg-accent/40',
  navigation_item: 'bg-secondary/60',
}

const GRIPS: { handle: ResizeHandle; pos: string; cursor: string }[] = [
  { handle: 'nw', pos: '-left-1 -top-1', cursor: 'cursor-nwse-resize' },
  { handle: 'n', pos: 'left-1/2 -top-1 -translate-x-1/2', cursor: 'cursor-ns-resize' },
  { handle: 'ne', pos: '-right-1 -top-1', cursor: 'cursor-nesw-resize' },
  { handle: 'e', pos: '-right-1 top-1/2 -translate-y-1/2', cursor: 'cursor-ew-resize' },
  { handle: 'se', pos: '-bottom-1 -right-1', cursor: 'cursor-nwse-resize' },
  { handle: 's', pos: '-bottom-1 left-1/2 -translate-x-1/2', cursor: 'cursor-ns-resize' },
  { handle: 'sw', pos: '-bottom-1 -left-1', cursor: 'cursor-nesw-resize' },
  { handle: 'w', pos: '-left-1 top-1/2 -translate-y-1/2', cursor: 'cursor-ew-resize' },
]

interface GripProps {
  id: string
  handle: ResizeHandle
  pos: string
  cursor: string
}

/**
 * Tay cầm đổi kích thước. Dùng pointerdown capture và chặn lan truyền,
 * nên kéo tay cầm không kích hoạt kéo di chuyển của node.
 */
function ResizeGrip({ id, handle, pos, cursor }: GripProps) {
  const origin = useRef<{ rect: Rect; x: number; y: number } | null>(null)

  return (
    <div
      className={cn('absolute z-20 size-2.5 rounded-sm border border-background bg-primary', pos, cursor)}
      onPointerDownCapture={(e) => {
        e.nativeEvent.stopPropagation()
        e.preventDefault()
        const s = useEditorStore.getState()
        const node = s.nodes[id]
        if (!node) return
        origin.current = { rect: resolveRect(node, s.canvas), x: e.clientX, y: e.clientY }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const o = origin.current
        if (!o) return
        const s = useEditorStore.getState()
        s.resizeNode(id, o.rect, handle, (e.clientX - o.x) / s.zoom, (e.clientY - o.y) / s.zoom)
      }}
      onPointerUp={(e) => {
        origin.current = null
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
      }}
      onPointerCancel={() => {
        origin.current = null
      }}
    />
  )
}

interface NodeViewProps {
  id: string
  z: number
}

/**
 * Một node trên canvas. Chỉ đọc các trường của chính nó từ store,
 * nên sửa node khác không làm render lại node này.
 */
export const NodeView = memo(function NodeView({ id, z }: NodeViewProps) {
  const node = useEditorStore((s) => s.nodes[id])
  const selected = useEditorStore((s) => s.selected.includes(id))
  const solo = useEditorStore((s) => s.selected.length === 1 && s.selected[0] === id)
  const locked = useEditorStore((s) => s.locked[id] === true)
  const grouped = useEditorStore((s) => s.groupOf[id] !== undefined)
  const offset = useEditorStore((s) => (s.selected.includes(id) && !s.locked[id] ? s.drag : NO_DELTA))
  const zoom = useEditorStore((s) => s.zoom)
  const canvas = useEditorStore((s) => s.canvas)
  const selectNode = useEditorStore((s) => s.selectNode)

  const { attributes, listeners, setNodeRef } = useDraggable({ id, disabled: locked })

  // Đánh dấu node vừa được kéo để click sau đó không đổi lại chọn.
  const moved = useRef(false)
  useDndMonitor({
    onDragEnd: (event) => {
      if (event.active.id === id) moved.current = true
    },
  })

  if (!node || !node.visible) return null

  const rect = resolveRect(node, canvas)
  const label = paletteItemFor(node.kind).label
  const style: CSSProperties = {
    left: (node.x + offset.dx) * zoom,
    top: (node.y + offset.dy) * zoom,
    width: rect.w * zoom,
    height: rect.h * zoom,
    zIndex: z + 1,
  }
  const withModifier = (e: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }) =>
    e.ctrlKey || e.metaKey || e.shiftKey

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${label} ${node.id}${locked ? ', đã khóa' : ''}`}
      data-node-id={id}
      style={style}
      className={cn(
        'absolute touch-none select-none overflow-hidden rounded-md border border-border text-xs text-foreground',
        KIND_STYLE[node.kind],
        selected && 'ring-2 ring-ring',
        locked ? 'cursor-not-allowed' : 'cursor-move',
      )}
      onPointerDownCapture={(e) => {
        moved.current = false
        if (withModifier(e)) selectNode(id, 'toggle')
        else if (!selected) selectNode(id, 'replace')
      }}
      onClick={(e) => {
        if (moved.current) {
          moved.current = false
          return
        }
        if (!withModifier(e)) selectNode(id, 'replace')
      }}
    >
      <span className="pointer-events-none absolute left-1.5 top-1 max-w-[70%] truncate font-mono text-[10px] text-muted-foreground">
        {node.kind}
      </span>
      {grouped && (
        <span className="pointer-events-none absolute right-1 top-1 rounded bg-muted px-1 text-[10px]">nhóm</span>
      )}
      {locked && (
        <Lock aria-hidden className="pointer-events-none absolute bottom-1 right-1 size-3 text-muted-foreground" />
      )}
      <span className="pointer-events-none flex h-full items-center justify-center px-2 text-center">{label}</span>
      {solo && !locked && GRIPS.map((g) => <ResizeGrip key={g.handle} id={id} {...g} />)}
    </div>
  )
})
