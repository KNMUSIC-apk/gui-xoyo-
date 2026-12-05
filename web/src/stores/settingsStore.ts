import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Density = 'comfortable' | 'compact'

export const RECENT_COUNT_OPTIONS: readonly number[] = [2, 3, 4, 6, 8]

interface SettingsValues {
  density: Density
  reduceMotion: boolean
  recentCount: number
}

interface SettingsState extends SettingsValues {
  setDensity: (density: Density) => void
  setReduceMotion: (value: boolean) => void
  setRecentCount: (count: number) => void
  reset: () => void
}

const DEFAULTS: SettingsValues = {
  density: 'comfortable',
  reduceMotion: false,
  recentCount: 4,
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setDensity: (density) => set({ density }),
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
      setRecentCount: (recentCount) => {
        if (!RECENT_COUNT_OPTIONS.includes(recentCount)) return
        set({ recentCount })
      },
      reset: () => set(DEFAULTS),
    }),
    { name: 'xoyo-gui-settings', version: 1 },
  ),
)

// Đưa cài đặt ra DOM để CSS đọc (chuyển động, mật độ).
function applyToDom(s: SettingsValues): void {
  const root = document.documentElement
  root.dataset.density = s.density
  root.dataset.motion = s.reduceMotion ? 'reduced' : 'full'
}

useSettingsStore.subscribe((state) => applyToDom(state))
applyToDom(useSettingsStore.getState())
