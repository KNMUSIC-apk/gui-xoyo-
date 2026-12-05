import { useDraggable } from '@dnd-kit/core'
import type { ComponentKind } from '../schema/layout'
import { useToastStore } from '../stores/toastStore'
import { PALETTE, type PaletteItem } from './defaults'
import { useEditorStore } from './editorStore'

export const PALETTE_PREFIX = 'palette:'

/** Thêm node. Báo lỗi nếu màn hình đã đủ thành phần. */
export function addNodeOrToast(kind: ComponentKind, x: number, y: number): string | null {
  const id = useEditorStore.getState().addNode(kind, x, y)
  if (id === null) {
    useToastStore.getState().push('Đã đạt giới hạn 200 thành phần trên một màn hình', 'error')
  }
  return id
}

function PaletteButton({ item }: { item: PaletteItem }) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: `${PALETTE_PREFIX}${item.kind}` })
  const Icon = item.icon

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      onClick={() => {
        // Bấm để thêm vào giữa canvas. Kéo thả thì do DndContext xử lý.
        const { canvas } = useEditorStore.getState()
        addNodeOrToast(item.kind, (canvas.width - item.width) / 2, (canvas.height - item.height) / 2)
      }}
      className="flex touch-none cursor-grab flex-col items-start gap-1 rounded-md border border-border bg-background p-2 text-left text-sm transition-colors hover:bg-accent active:cursor-grabbing"
    >
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      <span className="font-medium">{item.label}</span>
      <span className="text-[11px] text-muted-foreground">
        {item.width}×{item.height}
      </span>
    </button>
  )
}

export function ComponentPanel() {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        {PALETTE.map((item) => (
          <PaletteButton key={item.kind} item={item} />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Kéo vào canvas, hoặc bấm để thêm vào giữa.</p>
    </div>
  )
}
