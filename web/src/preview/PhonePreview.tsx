import { Maximize2, RotateCw, X } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { CANVAS_PRESETS } from '../editor/defaults'
import { useEditorStore } from '../editor/editorStore'
import { FONT_STACK } from '../editor/theme/extras'
import type { EditorNode, CanvasSize } from '../editor/types'
import type { EditorThemeExtras } from '../projects/types'
import type { PropValue, ThemeOverrides } from '../schema/layout'

/*
 * Xem trước màn hình Android. Đọc trực tiếp từ editor store nên luôn khớp canvas.
 * Đây là mô phỏng để xem bố cục và màu, không phải render thật của launcher.
 */

function fitScale(box: { w: number; h: number }, canvas: CanvasSize): number {
  if (box.w <= 0 || box.h <= 0) return 0
  return Math.min(box.w / canvas.width, box.h / canvas.height)
}

/** Đo kích thước khung chứa để tính tỉ lệ thu phóng. */
function useBox() {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return
      setBox({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return { ref, box }
}

function text(v: PropValue | undefined): string | undefined {
  if (typeof v === 'string') return v
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  return undefined
}

function nodeStyle(
  n: EditorNode,
  w: number,
  h: number,
  s: number,
  theme: ThemeOverrides | undefined,
  extras: EditorThemeExtras,
): CSSProperties {
  const light = extras.mode === 'light'
  const radius = (theme?.radius ?? 12) * s
  const glass = theme?.glass === true
  const shadow = extras.shadow.enabled
    ? `0 ${extras.shadow.blur * s}px ${extras.shadow.blur * s * 2}px rgba(0,0,0,${extras.shadow.opacity / 100})`
    : undefined
  const style: CSSProperties = {
    position: 'absolute',
    left: n.x * s,
    top: n.y * s,
    width: w * s,
    height: h * s,
    borderRadius: radius,
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    fontSize: 14 * s * extras.typography.scale,
    boxShadow: shadow,
    padding: 4 * s,
    textAlign: 'center',
  }
  const fg = light ? '#111827' : '#e8ecf4'
  switch (n.kind) {
    case 'button':
    case 'icon_button':
      style.background = theme?.primary ?? '#ffb86b'
      style.color = '#1a1206'
      style.fontWeight = 600
      break
    case 'card':
      style.background = glass ? 'rgba(255,255,255,0.08)' : light ? '#ffffff' : '#11151f'
      style.backdropFilter = glass ? 'blur(8px)' : undefined
      style.border = `${Math.max(1, s)}px solid rgba(127,127,127,0.25)`
      style.color = fg
      break
    case 'text':
      style.background = 'transparent'
      style.color = fg
      style.opacity = (theme?.textOpacity ?? 100) / 100
      style.justifyContent = 'flex-start'
      style.textAlign = 'left'
      break
    case 'sidebar':
    case 'container':
    case 'navigation_bar':
    case 'navigation_item':
    case 'widget':
      style.background = theme?.secondary ?? '#1a2030'
      style.color = fg
      break
    default:
      style.background = 'transparent'
      style.border = `${Math.max(1, s)}px dashed rgba(127,127,127,0.5)`
      style.color = fg
  }
  const override = extras.components[n.kind]
  if (override?.background) style.background = override.background
  if (override?.foreground) style.color = override.foreground
  return style
}

/** Khung màn hình đã thu phóng. Đọc store, không có state riêng. */
function Screen({ scale }: { scale: number }) {
  const canvas = useEditorStore((s) => s.canvas)
  const order = useEditorStore((s) => s.order)
  const nodes = useEditorStore((s) => s.nodes)
  const theme = useEditorStore((s) => s.base?.theme)
  const extras = useEditorStore((s) => s.extras)

  const light = extras.mode === 'light'
  const base = light ? extras.lightBackground : extras.darkBackground
  const background = extras.gradient.enabled
    ? `linear-gradient(${extras.gradient.angle}deg, ${extras.gradient.from}, ${extras.gradient.to})`
    : base

  return (
    <div
      role="img"
      aria-label={`Xem trước ${canvas.width} × ${canvas.height}`}
      style={{
        position: 'relative',
        width: canvas.width * scale,
        height: canvas.height * scale,
        background,
        color: light ? '#111827' : '#e8ecf4',
        fontFamily: FONT_STACK[extras.typography.font],
        overflow: 'hidden',
        borderRadius: 20,
        outline: '6px solid #1b1f2b',
        outlineOffset: 0,
      }}
    >
      {order.map((id) => {
        const n = nodes[id]
        if (!n || !n.visible) return null
        const w = n.w === 'fill' ? canvas.width - n.x : n.w
        const h = n.h === 'fill' ? canvas.height - n.y : n.h
        const label = n.kind === 'text' ? text(n.props?.text) ?? '' : text(n.props?.text) ?? text(n.props?.title) ?? text(n.props?.label) ?? n.kind
        return (
          <div key={n.id} style={nodeStyle(n, Math.max(0, w), Math.max(0, h), scale, theme, extras)}>
            {label}
          </div>
        )
      })}
    </div>
  )
}

function Fit({ className }: { className: string }) {
  const canvas = useEditorStore((s) => s.canvas)
  const { ref, box } = useBox()
  const scale = fitScale(box, canvas)
  return (
    <div ref={ref} className={className} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {scale > 0 && <Screen scale={scale} />}
    </div>
  )
}

function FullscreenPreview({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label="Xem trước toàn màn hình" className="fixed inset-0 z-50 flex flex-col gap-2 bg-black/95 p-4">
      <div className="flex justify-end">
        <Button size="sm" variant="secondary" onClick={onClose}>
          <X /> Đóng (Esc)
        </Button>
      </div>
      <Fit className="min-h-0 flex-1" />
    </div>
  )
}

export function PhonePreview() {
  const canvas = useEditorStore((s) => s.canvas)
  const setCanvas = useEditorStore((s) => s.setCanvas)
  const [fullscreen, setFullscreen] = useState(false)
  const presetId = CANVAS_PRESETS.find((p) => p.width === canvas.width && p.height === canvas.height)?.id ?? 'custom'
  const landscape = canvas.width >= canvas.height

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Độ phân giải xem trước"
          value={presetId}
          onChange={(e) => {
            const p = CANVAS_PRESETS.find((x) => x.id === e.target.value)
            if (p) setCanvas(p.width, p.height)
          }}
          className="h-8 max-w-full rounded-md border border-input bg-background px-2 text-xs"
        >
          {presetId === 'custom' && (
            <option value="custom" disabled>
              Tùy chỉnh {canvas.width}×{canvas.height}
            </option>
          )}
          {CANVAS_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <Button size="sm" variant="outline" onClick={() => setCanvas(canvas.height, canvas.width)}>
          <RotateCw /> {landscape ? 'Xoay sang dọc' : 'Xoay sang ngang'}
        </Button>
        <Badge variant="outline">{landscape ? 'Ngang' : 'Dọc'}</Badge>
        <Button size="sm" variant="secondary" className="ml-auto" onClick={() => setFullscreen(true)}>
          <Maximize2 /> Toàn màn hình
        </Button>
      </div>

      <Fit className="h-[420px] w-full rounded-lg border border-border bg-muted/20 p-4" />

      <p className="text-xs text-muted-foreground">
        Xem trước cập nhật theo canvas và theme ngay khi bạn sửa. Đây là mô phỏng, không phải giao diện thật của launcher.
      </p>

      {fullscreen && <FullscreenPreview onClose={() => setFullscreen(false)} />}
    </div>
  )
}
