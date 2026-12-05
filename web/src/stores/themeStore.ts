import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_THEME_ID, THEME_PRESETS, findTheme } from '../theme/themes'
import { applyTheme } from '../theme/applyTheme'

interface ThemeState {
  themeId: string
  setTheme: (id: string) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      themeId: DEFAULT_THEME_ID,
      setTheme: (id) => {
        if (!THEME_PRESETS.some((t) => t.id === id)) return
        set({ themeId: id })
      },
    }),
    {
      name: 'xoyo-gui-theme',
      version: 1,
    },
  ),
)

// Áp theme ngay khi có thay đổi, kể cả lần đầu tải từ localStorage.
useThemeStore.subscribe((state) => applyTheme(findTheme(state.themeId)))
applyTheme(findTheme(useThemeStore.getState().themeId))
