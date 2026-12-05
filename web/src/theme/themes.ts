// Bộ theme có sẵn. Mỗi theme là tập biến CSS, áp lên :root qua applyTheme.

export interface ThemePreset {
  id: string
  name: string
  colors: {
    background: string
    surface: string
    surfaceRaised: string
    border: string
    text: string
    textMuted: string
    primary: string
    primaryText: string
    danger: string
  }
  radius: number
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'xoyo-dark',
    name: 'XOYO Dark',
    colors: {
      background: '#0A0D14',
      surface: '#11151F',
      surfaceRaised: '#1A2030',
      border: '#262E42',
      text: '#E8ECF4',
      textMuted: '#8D97AD',
      primary: '#FFB86B',
      primaryText: '#1A1206',
      danger: '#FF6B6B',
    },
    radius: 16,
  },
  {
    id: 'ocean',
    name: 'Ocean',
    colors: {
      background: '#06121C',
      surface: '#0C1C2B',
      surfaceRaised: '#132A40',
      border: '#1D3A55',
      text: '#E6F4FF',
      textMuted: '#8AAFC9',
      primary: '#22C7FF',
      primaryText: '#00121C',
      danger: '#FF6B6B',
    },
    radius: 12,
  },
]

export const DEFAULT_THEME_ID = 'xoyo-dark'

export function findTheme(id: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0]!
}
