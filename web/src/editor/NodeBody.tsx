import { Image as ImageIcon } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import type { ComponentKind, PropValue } from '../schema/layout'
import { ICONS } from './library'

type Props = Record<string, PropValue>

function str(p: Props, key: string, fallback = ''): string {
  const v = p[key]
  return typeof v === 'string' ? v : fallback
}
function num(p: Props, key: string, fallback: number): number {
  const v = p[key]
  return typeof v === 'number' ? v : fallback
}
function bool(p: Props, key: string, fallback: boolean): boolean {
  const v = p[key]
  return typeof v === 'boolean' ? v : fallback
}

const TEXT_DEFAULT = '#E6EAF2'

const SHADOW: Record<string, string> = {
  none: 'none',
  sm: '0 1px 2px rgba(0,0,0,0.35)',
  md: '0 4px 10px rgba(0,0,0,0.4)',
  lg: '0 12px 28px rgba(0,0,0,0.5)',
}
const FONT: Record<string, string> = {
  sans: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, monospace',
}
const TEXT_ALIGN: Record<string, CSSProperties['textAlign']> = {
  start: 'left',
  center: 'center',
  end: 'right',
}
const JUSTIFY: Record<string, CSSProperties['justifyContent']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
}

// Mặc định khi chưa đặt thuộc tính. Thuộc tính người dùng đặt luôn thắng.
const DEFAULT_BG: Partial<Record<ComponentKind, string>> = {
  button: '#2E3A59',
  icon_button: '#2E3A59',
  card: '#1B2130',
  container: '#161B24',
  sidebar: '#161B24',
  navigation_bar: '#1B2130',
  navigation_item: '#2A3345',
  input: '#121722',
  image: '#121722',
  widget: '#1B2130',
  fps_counter: '#121722',
  system_stats: '#121722',
}
const DEFAULT_RADIUS: Partial<Record<ComponentKind, number>> = {
  button: 8,
  icon_button: 22,
  card: 12,
  container: 8,
  input: 8,
  navigation_item: 8,
  navigation_bar: 12,
  system_stats: 10,
  fps_counter: 6,
  image: 6,
  widget: 12,
  progress_bar: 6,
}
// Kind tự vẽ bên trong (không dùng nền/viền của khung ngoài).
const PAINTS_INSIDE: ReadonlySet<ComponentKind> = new Set(['divider', 'switch', 'slider', 'progress_bar'])

/** Style khung ngoài: nền, viền, bo góc, bóng, độ đục, đệm, chữ. Kích thước nhân zoom. */
function surfaceStyle(kind: ComponentKind, p: Props, zoom: number): CSSProperties {
  const inside = PAINTS_INSIDE.has(kind)
  const bg = str(p, 'background')
  const bw = num(p, 'borderWidth', 0)
  return {
    backgroundColor: inside ? undefined : bg || DEFAULT_BG[kind],
    border: !inside && bw > 0 ? `${bw * zoom}px solid ${str(p, 'borderColor', '#4A5366')}` : undefined,
    borderRadius: num(p, 'radius', DEFAULT_RADIUS[kind] ?? 0) * zoom,
    boxShadow: SHADOW[str(p, 'shadow', 'none')] ?? 'none',
    opacity: num(p, 'opacity', 100) / 100,
    padding: num(p, 'padding', 0) * zoom,
    color: str(p, 'textColor', TEXT_DEFAULT),
    fontSize: num(p, 'fontSize', 14) * zoom,
    fontWeight: str(p, 'fontWeight', '500'),
    fontFamily: FONT[str(p, 'fontFamily', 'sans')] ?? FONT.sans,
    textAlign: TEXT_ALIGN[str(p, 'align', 'center')],
  }
}

function clampPct(v: number): number {
  return Math.min(100, Math.max(0, v))
}

function KindContent({ kind, p, zoom }: { kind: ComponentKind; p: Props; zoom: number }): ReactNode {
  const text = str(p, 'text')
  const Icon = ICONS[str(p, 'icon')]
  const textColor = str(p, 'textColor') || TEXT_DEFAULT
  const trackColor = str(p, 'background') || '#3A4150'
  const fillColor = str(p, 'textColor') || '#4F8CFF'

  switch (kind) {
    case 'button':
    case 'navigation_item':
      return (
        <span className="flex min-w-0 items-center gap-[0.4em] truncate">
          {Icon && <Icon className="size-[1em] shrink-0" />}
          {text}
        </span>
      )
    case 'icon_button':
      return Icon ? <Icon className="size-[55%]" style={{ color: textColor }} /> : null
    case 'text':
    case 'widget':
    case 'card':
      return <span className="min-w-0 whitespace-pre-wrap break-words">{text}</span>
    case 'sidebar':
    case 'container':
      return text ? <span className="min-w-0 truncate">{text}</span> : null
    case 'image':
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-[0.3em] text-muted-foreground">
          <ImageIcon className="size-[40%] max-h-[2.5em] max-w-[2.5em]" />
          <span className="max-w-full truncate text-[0.8em]">{str(p, 'src')}</span>
        </div>
      )
    case 'divider': {
      const thickness = num(p, 'borderWidth', 2) * zoom
      return (
        <div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2"
          style={{ height: Math.max(1, thickness), backgroundColor: str(p, 'borderColor') || '#3A4150' }}
        />
      )
    }
    case 'navigation_bar':
      return (
        <div className="flex h-full w-full items-center justify-around gap-[0.5em]">
          {text.split('|').map((item, i) => (
            <span key={i} className="truncate">
              {item}
            </span>
          ))}
        </div>
      )
    case 'switch': {
      const on = bool(p, 'checked', false)
      return (
        <div className="relative h-full w-full rounded-full" style={{ backgroundColor: on ? fillColor : trackColor }}>
          <div
            className="absolute top-1/2 aspect-square -translate-y-1/2 rounded-full bg-white shadow"
            style={{ height: '78%', left: on ? undefined : '11%', right: on ? '11%' : undefined }}
          />
        </div>
      )
    }
    case 'slider': {
      const v = clampPct(num(p, 'value', 0))
      return (
        <div className="relative h-full w-full">
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full"
            style={{ height: Math.max(2, 4 * zoom), backgroundColor: trackColor }}
          >
            <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${v}%`, backgroundColor: fillColor }} />
          </div>
          <div
            className="absolute top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow"
            style={{ left: `${v}%`, height: '80%' }}
          />
        </div>
      )
    }
    case 'progress_bar': {
      const v = clampPct(num(p, 'value', 0))
      return (
        <div className="relative h-full w-full overflow-hidden rounded-full" style={{ backgroundColor: trackColor }}>
          <div className="absolute inset-y-0 left-0" style={{ width: `${v}%`, backgroundColor: fillColor }} />
        </div>
      )
    }
    case 'input':
      return <span className="min-w-0 truncate opacity-60">{str(p, 'placeholder')}</span>
    case 'fps_counter':
      return <span className="tabular-nums">FPS 60</span>
    case 'system_stats': {
      // Giá trị mẫu để xem bố cục. Không phải số liệu thật.
      const parts: string[] = []
      if (bool(p, 'showRam', true)) parts.push('RAM 62%')
      if (bool(p, 'showCpu', true)) parts.push('CPU 38%')
      if (bool(p, 'showGpu', true)) parts.push('GPU 21%')
      return <span className="tabular-nums">{parts.join(' · ') || '—'}</span>
    }
  }
}

interface NodeBodyProps {
  kind: ComponentKind
  props: Props
  zoom: number
}

/** Hình vẽ của node theo thuộc tính. Đổi props là hình đổi ngay. */
export function NodeBody({ kind, props, zoom }: NodeBodyProps) {
  const margin = num(props, 'margin', 0) * zoom
  const style: CSSProperties = {
    ...surfaceStyle(kind, props, zoom),
    position: 'absolute',
    inset: margin,
    display: 'flex',
    alignItems: 'center',
    justifyContent: JUSTIFY[str(props, 'align', 'center')],
    overflow: 'hidden',
  }
  return (
    <div style={style} className="pointer-events-none">
      <KindContent kind={kind} p={props} zoom={zoom} />
    </div>
  )
}
