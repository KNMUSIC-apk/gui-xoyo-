import { ArrowDown, ArrowUp, Eye, EyeOff, Lock, Unlock } from 'lucide-react'
import { Button } from '../components/ui/button'
import { cn } from '../lib/cn'
import { paletteItemFor } from './defaults'
import { useEditorStore } from './editorStore'

/** Danh sách lớp. Mục trên cùng là lớp ở trên cùng trên canvas. */
export function LayersPanel() {
  const order = useEditorStore((s) => s.order)
  const top = [...order].reverse()

  if (top.length === 0) {
    return <p className="text-sm text-muted-foreground">Canvas chưa có thành phần nào.</p>
  }

  return (
    <ul className="flex flex-col gap-1" aria-label="Danh sách lớp">
      {top.map((id) => (
        <LayerRow key={id} id={id} />
      ))}
    </ul>
  )
}

function LayerRow({ id }: { id: string }) {
  const node = useEditorStore((s) => s.nodes[id])
  const selected = useEditorStore((s) => s.selected.includes(id))
  const locked = useEditorStore((s) => s.locked[id] === true)
  const grouped = useEditorStore((s) => s.groupOf[id] !== undefined)
  const selectNode = useEditorStore((s) => s.selectNode)
  const setFlags = useEditorStore((s) => s.setFlags)
  const moveLayer = useEditorStore((s) => s.moveLayer)

  if (!node) return null
  const label = paletteItemFor(node.kind).label
  const text = typeof node.props?.text === 'string' ? node.props.text : ''

  return (
    <li
      className={cn(
        'flex items-center gap-1 rounded-md border px-1.5 py-1',
        selected ? 'border-ring bg-accent' : 'border-transparent hover:bg-accent/50',
        !node.visible && 'opacity-60',
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={(e) => selectNode(id, e.ctrlKey || e.metaKey || e.shiftKey ? 'toggle' : 'replace')}
        className="min-w-0 flex-1 rounded-sm px-1 py-0.5 text-left"
      >
        <span className="block truncate font-mono text-xs">{id}</span>
        <span className="block text-[11px] text-muted-foreground">
          {label}
          {text ? ` · ${text}` : ''}
          {grouped ? ' · nhóm' : ''}
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label={node.visible ? 'Ẩn thành phần' : 'Hiện thành phần'}
        onClick={() => setFlags([id], { visible: !node.visible })}
      >
        {node.visible ? <Eye /> : <EyeOff />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label={locked ? 'Mở khóa thành phần' : 'Khóa thành phần'}
        onClick={() => setFlags([id], { locked: !locked })}
      >
        {locked ? <Lock /> : <Unlock />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label="Đưa lên một lớp"
        onClick={() => moveLayer(id, 'up')}
      >
        <ArrowUp />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label="Đưa xuống một lớp"
        onClick={() => moveLayer(id, 'down')}
      >
        <ArrowDown />
      </Button>
    </li>
  )
}
