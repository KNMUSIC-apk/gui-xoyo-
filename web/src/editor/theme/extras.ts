import type { EditorThemeExtras } from '../../projects/types'

export const DEFAULT_EXTRAS: EditorThemeExtras = {
  mode: 'dark',
  darkBackground: '#0a0d14',
  lightBackground: '#f5f7fb',
  gradient: { enabled: false, from: '#1f2638', to: '#0a0d14', angle: 180 },
  typography: { font: 'system', scale: 1 },
  shadow: { enabled: false, blur: 12, opacity: 40 },
  components: {},
}

export const FONT_STACK: Record<EditorThemeExtras['typography']['font'], string> = {
  system: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, monospace',
}

const HEX = /^#[0-9a-fA-F]{6}$/

/** Đưa giá trị lạ (từ thư viện đã lưu) về giá trị hợp lệ. Không ném lỗi. */
export function sanitizeExtras(raw: unknown): EditorThemeExtras {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<EditorThemeExtras>
  const hex = (v: unknown, fallback: string) => (typeof v === 'string' && HEX.test(v) ? v : fallback)
  const num = (v: unknown, lo: number, hi: number, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback
  const g = r.gradient
  const t = r.typography
  const s = r.shadow
  return {
    mode: r.mode === 'light' ? 'light' : 'dark',
    darkBackground: hex(r.darkBackground, DEFAULT_EXTRAS.darkBackground),
    lightBackground: hex(r.lightBackground, DEFAULT_EXTRAS.lightBackground),
    gradient: {
      enabled: g?.enabled === true,
      from: hex(g?.from, DEFAULT_EXTRAS.gradient.from),
      to: hex(g?.to, DEFAULT_EXTRAS.gradient.to),
      angle: num(g?.angle, 0, 360, DEFAULT_EXTRAS.gradient.angle),
    },
    typography: {
      font: t?.font === 'serif' || t?.font === 'mono' ? t.font : 'system',
      scale: num(t?.scale, 0.8, 1.4, 1),
    },
    shadow: {
      enabled: s?.enabled === true,
      blur: num(s?.blur, 0, 40, DEFAULT_EXTRAS.shadow.blur),
      opacity: num(s?.opacity, 0, 100, DEFAULT_EXTRAS.shadow.opacity),
    },
    components: typeof r.components === 'object' && r.components !== null ? r.components : {},
  }
}
