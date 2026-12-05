import type { ThemePreset } from './themes'

/** Ghi các biến CSS của theme lên :root. Không đụng DOM ngoài <html>. */
export function applyTheme(theme: ThemePreset): void {
  const root = document.documentElement
  const c = theme.colors
  root.style.setProperty('--background', c.background)
  root.style.setProperty('--surface', c.surface)
  root.style.setProperty('--surface-raised', c.surfaceRaised)
  root.style.setProperty('--border', c.border)
  root.style.setProperty('--text', c.text)
  root.style.setProperty('--text-muted', c.textMuted)
  root.style.setProperty('--primary', c.primary)
  root.style.setProperty('--primary-text', c.primaryText)
  root.style.setProperty('--danger', c.danger)
  root.style.setProperty('--radius-base', `${theme.radius}px`)
  root.dataset.theme = theme.id
}
