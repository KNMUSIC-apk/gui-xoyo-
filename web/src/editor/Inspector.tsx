import { useState, type ReactNode } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { useToastStore } from '../stores/toastStore'
import { ACTION_NAMES, type ActionName, type PropValue } from '../schema/layout'
import { FIELDS, GROUP_LABEL, GROUP_ORDER, paletteItemFor, type FieldSpec } from './library'
import { useEditorStore } from './editorStore'
import { resolveRect } from './geometry'

/** Bảng thuộc tính. Một node: vị trí, kích thước, hiển thị, thuộc tính theo kind. Nhiều node: tóm tắt. */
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
  const setFlags = useEditorStore((s) => s.setFlags)
  const setProps = useEditorStore((s) => s.setProps)

  if (!node) return null
  const r = resolveRect(node, canvas)
  const entry = paletteItemFor(node.kind)
  const props = node.props ?? {}

  const groups = GROUP_ORDER.map((g) => ({
    group: g,
    fields: entry.fields.map((k) => FIELDS[k]).filter((f) => f.group === g),
  })).filter((g) => g.fields.length > 0)

  function commit(key: string, value: PropValue | undefined) {
    const ok = setProps(id, { [key]: value })
    if (!ok) useToastStore.getState().push('Thành phần đã đủ 32 thuộc tính', 'error')
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-mono text-xs break-all">{node.id}</p>
        <p className="text-xs text-muted-foreground">
          {entry.label}
          {locked ? ' · đã khóa' : ''}
          {!node.visible ? ' · đang ẩn' : ''}
        </p>
      </div>

      <Section title="Vị trí & kích thước">
        <div className="grid grid-cols-2 gap-3">
          <NumberField key={`${id}-x-${r.x}`} label="X" value={r.x} disabled={locked} onCommit={(v) => setNodeRect(id, { x: v })} />
          <NumberField key={`${id}-y-${r.y}`} label="Y" value={r.y} disabled={locked} onCommit={(v) => setNodeRect(id, { y: v })} />
          <NumberField key={`${id}-w-${r.w}`} label="Rộng" value={r.w} disabled={locked} onCommit={(v) => setNodeRect(id, { w: v })} />
          <NumberField key={`${id}-h-${r.h}`} label="Cao" value={r.h} disabled={locked} onCommit={(v) => setNodeRect(id, { h: v })} />
        </div>
      </Section>

      <Section title="Hiển thị & hành động">
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={node.visible} onChange={(e) => setFlags([id], { visible: e.target.checked })} />
          Hiện trên canvas
        </label>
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
      </Section>

      {groups.map((g) => (
        <Section key={g.group} title={GROUP_LABEL[g.group]}>
          {g.fields.map((f) => (
            <PropField
              key={`${id}-${f.key}-${String(props[f.key])}`}
              spec={f}
              value={props[f.key]}
              onChange={(v) => commit(f.key, v)}
            />
          ))}
        </Section>
      ))}
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
}

interface PropFieldProps {
  spec: FieldSpec
  value: PropValue | undefined
  onChange: (value: PropValue | undefined) => void
}

/** Một ô thuộc tính, chọn kiểu ô theo spec. Để trống = dùng mặc định. */
function PropField({ spec, value, onChange }: PropFieldProps) {
  switch (spec.type) {
    case 'bool':
      return (
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
          {spec.label}
        </label>
      )
    case 'select':
      return (
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          {spec.label}
          <select
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground"
          >
            <option value="">Mặc định</option>
            {spec.options?.filter((o) => o.value !== '').map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      )
    case 'color': {
      const hex = typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'
      return (
        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          {spec.label}
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label={spec.label}
              value={hex}
              onChange={(e) => onChange(e.target.value)}
              className="h-8 w-12 cursor-pointer rounded border border-input bg-background p-0.5"
            />
            <span className="font-mono text-[11px] text-foreground">{typeof value === 'string' ? value : 'mặc định'}</span>
            {value !== undefined && (
              <Button size="sm" variant="ghost" onClick={() => onChange(undefined)}>
                Xóa
              </Button>
            )}
          </div>
        </div>
      )
    }
    case 'number':
      return <NumberPropField spec={spec} value={typeof value === 'number' ? value : undefined} onChange={onChange} />
    case 'text':
      return <TextPropField spec={spec} value={typeof value === 'string' ? value : ''} onChange={onChange} />
  }
}

function NumberPropField({
  spec,
  value,
  onChange,
}: {
  spec: FieldSpec
  value: number | undefined
  onChange: (v: PropValue | undefined) => void
}) {
  const [draft, setDraft] = useState(value === undefined ? '' : String(value))
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {spec.label}
      <Input
        type="number"
        inputMode="numeric"
        value={draft}
        placeholder="mặc định"
        min={spec.min}
        max={spec.max}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft.trim() === '') {
            onChange(undefined)
            return
          }
          const n = Number(draft)
          if (!Number.isFinite(n)) {
            setDraft(value === undefined ? '' : String(value))
            return
          }
          const lo = spec.min ?? -Infinity
          const hi = spec.max ?? Infinity
          onChange(Math.min(hi, Math.max(lo, Math.round(n))))
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
    </label>
  )
}

function TextPropField({
  spec,
  value,
  onChange,
}: {
  spec: FieldSpec
  value: string
  onChange: (v: PropValue | undefined) => void
}) {
  const [draft, setDraft] = useState(value)
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {spec.label}
      <Input
        value={draft}
        maxLength={200}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => onChange(draft === '' ? undefined : draft)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
    </label>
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
