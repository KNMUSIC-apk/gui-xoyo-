import { useState } from 'react'
import { Input } from '../components/ui/input'
import { ACTION_NAMES, type ActionName } from '../schema/layout'
import { paletteItemFor } from './defaults'
import { useEditorStore } from './editorStore'
import { resolveRect } from './geometry'

/** Bảng thuộc tính. Một node: sửa vị trí, kích thước, hành động. Nhiều node: tóm tắt. */
export function Inspector() {
  const selected = useEditorStore((s) => s.selected)
  const first = selected[0]

  if (selected.length === 0 || first === undefined) {
    return (
      <p className="text-sm text-muted-foreground">
        Chọn một thành phần để xem thuộc tính. Giữ Ctrl hoặc Shift để chọn nhiều.
      </p>
    )
  }
  if (selected.length > 1) {
    return (
      <p className="text-sm text-muted-foreground">
        Đã chọn {selected.length} thành phần. Kéo một thành phần để di chuyển cả nhóm chọn.
      </p>
    )
  }
  return <NodeInspector id={first} />
}

function NodeInspector({ id }: { id: string }) {
  const node = useEditorStore((s) => s.nodes[id])
  const canvas = useEditorStore((s) => s.canvas)
  const locked = useEditorStore((s) => s.locked[id] === true)
  const setNodeRect = useEditorStore((s) => s.setNodeRect)
  const setNodeAction = useEditorStore((s) => s.setNodeAction)

  if (!node) return null
  const r = resolveRect(node, canvas)
  const label = paletteItemFor(node.kind).label

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-xs break-all">{node.id}</p>
        <p className="text-xs text-muted-foreground">
          {label}
          {locked ? ' · đã khóa' : ''}
          {!node.visible ? ' · đang ẩn' : ''}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumberField key={`${id}-x-${r.x}`} label="X" value={r.x} disabled={locked} onCommit={(v) => setNodeRect(id, { x: v })} />
        <NumberField key={`${id}-y-${r.y}`} label="Y" value={r.y} disabled={locked} onCommit={(v) => setNodeRect(id, { y: v })} />
        <NumberField key={`${id}-w-${r.w}`} label="Rộng" value={r.w} disabled={locked} onCommit={(v) => setNodeRect(id, { w: v })} />
        <NumberField key={`${id}-h-${r.h}`} label="Cao" value={r.h} disabled={locked} onCommit={(v) => setNodeRect(id, { h: v })} />
      </div>

      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        Hành động khi bấm
        <select
          value={node.action ?? ''}
          onChange={(e) => {
            const v = e.target.value
            setNodeAction(id, v === '' ? undefined : (v as ActionName))
          }}
          className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground"
        >
          <option value="">Không có</option>
          {ACTION_NAMES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

interface NumberFieldProps {
  label: string
  value: number
  disabled: boolean
  onCommit: (value: number) => void
}

function NumberField({ label, value, disabled, onCommit }: NumberFieldProps) {
  const [draft, setDraft] = useState(String(value))
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {label}
      <Input
        type="number"
        inputMode="numeric"
        value={draft}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          const n = Number(draft)
          if (draft.trim() !== '' && Number.isFinite(n)) onCommit(Math.round(n))
          else setDraft(String(value))
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
    </label>
  )
}
