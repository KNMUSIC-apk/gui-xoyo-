// Bộ theme có sẵn. Mỗi theme là tập token màu; applyTheme() ghi lên :root.

export interface ThemeTokens {
  background: string
  foreground: string
  card: string
  cardForeground: string
  popover: string
  popoverForeground: string
  primary: string
  primaryForeground: string
  secondary: string
  secondaryForeground: string
  muted: string
  mutedForeground: string
  accent: string
  accentForeground: string
  destructive: string
  destructiveForeground: string
  border: string
  input: string
  ring: string
  success: string
  warning: string
}

export interface ThemePreset {
  id: string
  name: string
  description: string
  tokens: ThemeTokens
  /** Bo góc gốc, px. Các bo góc khác suy ra từ đây. */
  radius: number
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'xoyo-dark',
    name: 'XOYO Dark',
    description: 'Nền tối, nhấn cam. Mặc định của launcher.',
    radius: 12,
    tokens: {
      background: '#0a0d14',
      foreground: '#e8ecf4',
      card: '#11151f',
      cardForeground: '#e8ecf4',
      popover: '#151a26',
      popoverForeground: '#e8ecf4',
      primary: '#ffb86b',
      primaryForeground: '#1a1206',
      secondary: '#1a2030',
      secondaryForeground: '#e8ecf4',
      muted: '#1a2030',
      mutedForeground: '#8d97ad',
      accent: '#1f2638',
      accentForeground: '#e8ecf4',
      destructive: '#ff6b6b',
      destructiveForeground: '#1a0606',
      border: '#262e42',
      input: '#262e42',
      ring: '#ffb86b',
      success: '#5cd6a0',
      warning: '#f5c25b',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Nền xanh đêm, nhấn xanh biển.',
    radius: 10,
    tokens: {
      background: '#06121c',
      foreground: '#e6f4ff',
      card: '#0c1c2b',
      cardForeground: '#e6f4ff',
      popover: '#0f2233',
      popoverForeground: '#e6f4ff',
      primary: '#22c7ff',
      primaryForeground: '#00121c',
      secondary: '#132a40',
      secondaryForeground: '#e6f4ff',
      muted: '#132a40',
      mutedForeground: '#8aafc9',
      accent: '#173350',
      accentForeground: '#e6f4ff',
      destructive: '#ff6b6b',
      destructiveForeground: '#1a0606',
      border: '#1d3a55',
      input: '#1d3a55',
      ring: '#22c7ff',
      success: '#5cd6a0',
      warning: '#f5c25b',
    },
  },
]

export const DEFAULT_THEME_ID = 'xoyo-dark'

export function findTheme(id: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0]!
}
