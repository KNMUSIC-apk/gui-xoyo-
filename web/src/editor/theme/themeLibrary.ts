import type { ThemeOverrides } from '../../schema/layout'
import type { EditorThemeExtras } from '../../projects/types'
import { sanitizeExtras } from './extras'

/** Theme đã lưu trong trình duyệt. Chỉ là tiện ích cá nhân, không đồng bộ. */
export interface SavedTheme {
  id: string
  name: string
  savedAt: number
  /** Phần xuất được cho launcher. */
  theme: ThemeOverrides
  /** Phần chỉ dùng trong editor. */
  extras: EditorThemeExtras
}

const KEY = 'xoyo.themeLibrary.v1'
const HEX = /^#[0-9a-fA-F]{6}$/

/** Lọc phần launcher về đúng các khóa schema cho phép. */
export function sanitizeTheme(raw: unknown): ThemeOverrides {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  const out: ThemeOverrides = {}
  if (typeof r.primary === 'string' && HEX.test(r.primary)) out.primary = r.primary
  if (typeof r.secondary === 'string' && HEX.test(r.secondary)) out.secondary = r.secondary
  if (typeof r.radius === 'number' && r.radius >= 0 && r.radius <= 48) out.radius = r.radius
  if (typeof r.glass === 'boolean') out.glass = r.glass
  if (typeof r.textOpacity === 'number' && r.textOpacity >= 0 && r.textOpacity <= 100) out.textOpacity = r.textOpacity
  return out
}

export function loadThemeLibrary(): SavedTheme[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const list: unknown = JSON.parse(raw)
    if (!Array.isArray(list)) return []
    return list.flatMap((x: unknown) => {
      if (typeof x !== 'object' || x === null) return []
      const o = x as Record<string, unknown>
      if (typeof o.id !== 'string' || typeof o.name !== 'string') return []
      return [
        {
          id: o.id,
          name: o.name,
          savedAt: typeof o.savedAt === 'number' ? o.savedAt : 0,
          theme: sanitizeTheme(o.theme),
          extras: sanitizeExtras(o.extras),
        },
      ]
    })
  } catch {
    return []
  }
}

function writeLibrary(list: SavedTheme[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

export function addSavedTheme(name: string, theme: ThemeOverrides, extras: EditorThemeExtras): SavedTheme[] | null {
  const list = loadThemeLibrary()
  const entry: SavedTheme = {
    id: `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name,
    savedAt: Date.now(),
    theme: sanitizeTheme(theme),
    extras: sanitizeExtras(extras),
  }
  const next = [entry, ...list]
  return writeLibrary(next) ? next : null
}

export function removeSavedTheme(id: string): SavedTheme[] {
  const next = loadThemeLibrary().filter((t) => t.id !== id)
  writeLibrary(next)
  return next
}
