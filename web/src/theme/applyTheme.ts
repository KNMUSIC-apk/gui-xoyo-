import type { ThemePreset, ThemeTokens } from './themes'

const TOKEN_VARS: Record<keyof ThemeTokens, string> = {
  background: '--background',
  foreground: '--foreground',
  card: '--card',
  cardForeground: '--card-foreground',
  popover: '--popover',
  popoverForeground: '--popover-foreground',
  primary: '--primary',
  primaryForeground: '--primary-foreground',
  secondary: '--secondary',
  secondaryForeground: '--secondary-foreground',
  muted: '--muted',
  mutedForeground: '--muted-foreground',
  accent: '--accent',
  accentForeground: '--accent-foreground',
  destructive: '--destructive',
  destructiveForeground: '--destructive-foreground',
  border: '--border',
  input: '--input',
  ring: '--ring',
  success: '--success',
  warning: '--warning',
}

/** Ghi token màu và bo góc của theme lên :root. Chỉ đụng <html>. */
export function applyTheme(theme: ThemePreset): void {
  const root = document.documentElement
  for (const key of Object.keys(TOKEN_VARS) as (keyof ThemeTokens)[]) {
    root.style.setProperty(TOKEN_VARS[key], theme.tokens[key])
  }
  root.style.setProperty('--radius', `${theme.radius}px`)
  root.dataset.theme = theme.id
}
