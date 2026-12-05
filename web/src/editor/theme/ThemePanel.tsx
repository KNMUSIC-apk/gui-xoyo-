import { Save, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { COMPONENT_KINDS, type ThemeOverrides } from '../../schema/layout'
import { useToastStore } from '../../stores/toastStore'
import { THEME_PRESETS } from '../../theme/themes'
import { useEditorStore } from '../editorStore'
import { DEFAULT_EXTRAS } from './extras'
import { addSavedTheme, loadThemeLibrary, removeSavedTheme, type SavedTheme } from './themeLibrary'

const DEFAULT_PRIMARY = '#ffb86b'
const DEFAULT_SECONDARY = '#1a2030'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <input
        type="color"
        value={value.toLowerCase()}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-full cursor-pointer rounded-md border border-input bg-background p-1"
      />
    </Field>
  )
}

function RangeInput({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
}) {
  return (
    <Field label={`${label}: ${value}`}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </Field>
  )
}

function Section({ title, badge, children }: { title: string; badge: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Badge variant="outline" className="text-[10px]">
          {badge}
        </Badge>
      </div>
      {children}
    </section>
  )
}

/** Áp một theme đã lưu. Khóa launcher không có trong bản lưu sẽ bị bỏ. */
function applySaved(t: SavedTheme): void {
  const st = useEditorStore.getState()
  st.setDocTheme({
    primary: t.theme.primary,
    secondary: t.theme.secondary,
    radius: t.theme.radius,
    glass: t.theme.glass,
    textOpacity: t.theme.textOpacity,
  })
  st.setExtras(t.extras)
}

export function ThemePanel() {
  const base = useEditorStore((s) => s.base)
  const extras = useEditorStore((s) => s.extras)
  const setDocTheme = useEditorStore((s) => s.setDocTheme)
  const setExtras = useEditorStore((s) => s.setExtras)
  const push = useToastStore((s) => s.push)
  const [saved, setSaved] = useState<SavedTheme[]>(() => loadThemeLibrary())
  const [name, setName] = useState('')
  const [kind, setKind] = useState<string>('button')

  const theme: ThemeOverrides = base?.theme ?? {}
  const primary = theme.primary ?? DEFAULT_PRIMARY
  const secondary = theme.secondary ?? DEFAULT_SECONDARY
  const radius = theme.radius ?? 12
  const textOpacity = theme.textOpacity ?? 100
  const compOverride = extras.components[kind] ?? {}

  function setComponentColor(part: 'background' | 'foreground', value: string | undefined) {
    const next: { background?: string; foreground?: string } = { ...extras.components[kind] }
    next[part] = value
    if (next[part] === undefined) delete next[part]
    const components = { ...extras.components }
    if (Object.keys(next).length === 0) delete components[kind]
    else components[kind] = next
    setExtras({ components })
  }

  function save() {
    const trimmed = name.trim()
    if (!trimmed) {
      push('Đặt tên cho theme trước khi lưu', 'error')
      return
    }
    const list = addSavedTheme(trimmed, theme, extras)
    if (!list) {
      push('Không lưu được: bộ nhớ trình duyệt bị chặn', 'error')
      return
    }
    setSaved(list)
    setName('')
    push('Đã lưu theme', 'success')
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Section title="Xuất cho launcher" badge="Đi vào JSON">
        <Field label="Mẫu có sẵn">
          <select
            aria-label="Mẫu theme"
            value=""
            onChange={(e) => {
              const p = THEME_PRESETS.find((x) => x.id === e.target.value)
              if (p) setDocTheme({ primary: p.tokens.primary, secondary: p.tokens.secondary, radius: p.radius })
            }}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
          >
            <option value="">Chọn mẫu…</option>
            {THEME_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <ColorInput label="Màu chính" value={primary} onChange={(v) => setDocTheme({ primary: v })} />
          <ColorInput label="Màu phụ" value={secondary} onChange={(v) => setDocTheme({ secondary: v })} />
        </div>
        <RangeInput label="Bo góc (px)" value={radius} min={0} max={48} onChange={(v) => setDocTheme({ radius: v })} />
        <RangeInput
          label="Độ đậm chữ (%)"
          value={textOpacity}
          min={0}
          max={100}
          onChange={(v) => setDocTheme({ textOpacity: v })}
        />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={theme.glass === true} onChange={(e) => setDocTheme({ glass: e.target.checked })} />
          Hiệu ứng kính (glass)
        </label>
        <Button size="sm" variant="outline" onClick={() => setDocTheme({ primary: undefined, secondary: undefined, radius: undefined, glass: undefined, textOpacity: undefined })}>
          Bỏ các khóa theme
        </Button>
      </Section>

      <Section title="Chỉ trong editor" badge="Không xuất">
        <Field label="Chế độ xem">
          <select
            aria-label="Sáng hoặc tối"
            value={extras.mode}
            onChange={(e) => setExtras({ mode: e.target.value === 'light' ? 'light' : 'dark' })}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
          >
            <option value="dark">Tối</option>
            <option value="light">Sáng</option>
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <ColorInput label="Nền (tối)" value={extras.darkBackground} onChange={(v) => setExtras({ darkBackground: v })} />
          <ColorInput label="Nền (sáng)" value={extras.lightBackground} onChange={(v) => setExtras({ lightBackground: v })} />
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={extras.gradient.enabled}
            onChange={(e) => setExtras({ gradient: { ...extras.gradient, enabled: e.target.checked } })}
          />
          Nền gradient
        </label>
        {extras.gradient.enabled && (
          <div className="grid grid-cols-2 gap-3">
            <ColorInput label="Từ" value={extras.gradient.from} onChange={(v) => setExtras({ gradient: { ...extras.gradient, from: v } })} />
            <ColorInput label="Đến" value={extras.gradient.to} onChange={(v) => setExtras({ gradient: { ...extras.gradient, to: v } })} />
            <div className="col-span-2">
              <RangeInput
                label="Góc (độ)"
                value={extras.gradient.angle}
                min={0}
                max={360}
                onChange={(v) => setExtras({ gradient: { ...extras.gradient, angle: v } })}
              />
            </div>
          </div>
        )}
        <Field label="Phông chữ">
          <select
            aria-label="Phông chữ"
            value={extras.typography.font}
            onChange={(e) =>
              setExtras({ typography: { ...extras.typography, font: e.target.value === 'serif' || e.target.value === 'mono' ? e.target.value : 'system' } })
            }
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
          >
            <option value="system">Hệ thống</option>
            <option value="serif">Serif</option>
            <option value="mono">Monospace</option>
          </select>
        </Field>
        <RangeInput
          label="Cỡ chữ"
          value={extras.typography.scale}
          min={0.8}
          max={1.4}
          step={0.05}
          onChange={(v) => setExtras({ typography: { ...extras.typography, scale: Number(v.toFixed(2)) } })}
        />
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={extras.shadow.enabled}
            onChange={(e) => setExtras({ shadow: { ...extras.shadow, enabled: e.target.checked } })}
          />
          Bóng đổ
        </label>
        {extras.shadow.enabled && (
          <>
            <RangeInput label="Độ mờ bóng" value={extras.shadow.blur} min={0} max={40} onChange={(v) => setExtras({ shadow: { ...extras.shadow, blur: v } })} />
            <RangeInput label="Độ đậm bóng (%)" value={extras.shadow.opacity} min={0} max={100} onChange={(v) => setExtras({ shadow: { ...extras.shadow, opacity: v } })} />
          </>
        )}
        <Field label="Màu theo loại thành phần">
          <select
            aria-label="Loại thành phần"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
          >
            {COMPONENT_KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <ColorInput
            label="Nền thành phần"
            value={compOverride.background ?? '#000000'}
            onChange={(v) => setComponentColor('background', v)}
          />
          <ColorInput
            label="Chữ thành phần"
            value={compOverride.foreground ?? '#000000'}
            onChange={(v) => setComponentColor('foreground', v)}
          />
        </div>
        <Button size="sm" variant="ghost" onClick={() => setExtras({ components: {} })}>
          Xóa mọi màu thành phần
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setExtras(DEFAULT_EXTRAS)}>
          Đặt lại phần editor
        </Button>
      </Section>

      <Section title="Thư viện theme" badge="Lưu trong trình duyệt">
        <div className="flex gap-2">
          <input
            aria-label="Tên theme"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên theme"
            className="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-xs"
          />
          <Button size="sm" onClick={save}>
            <Save /> Lưu
          </Button>
        </div>
        {saved.length === 0 ? (
          <p className="text-xs text-muted-foreground">Chưa có theme đã lưu.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {saved.map((t) => (
              <li key={t.id} className="flex items-center gap-2 text-xs">
                <span className="min-w-0 flex-1 truncate">{t.name}</span>
                <Button size="sm" variant="outline" onClick={() => applySaved(t)}>
                  Tải
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Xóa ${t.name}`}
                  onClick={() => setSaved(removeSavedTheme(t.id))}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}
