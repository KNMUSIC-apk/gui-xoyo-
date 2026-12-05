import { Check } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Panel } from '../components/ui/Panel'
import { useThemeStore } from '../stores/themeStore'
import { THEME_PRESETS } from '../theme/themes'

export function ThemesPage() {
  const themeId = useThemeStore((s) => s.themeId)
  const setTheme = useThemeStore((s) => s.setTheme)

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Theme</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {THEME_PRESETS.map((preset) => {
          const active = preset.id === themeId
          return (
            <Panel key={preset.id} title={preset.name}>
              <div className="flex items-center gap-2 pb-3">
                {(['background', 'surface', 'primary', 'text'] as const).map((k) => (
                  <span
                    key={k}
                    title={k}
                    className="h-6 w-6 rounded-full border border-border"
                    style={{ background: preset.colors[k] }}
                  />
                ))}
              </div>
              <Button
                variant={active ? 'primary' : 'ghost'}
                onClick={() => setTheme(preset.id)}
                icon={active ? <Check size={16} aria-hidden="true" /> : undefined}
                aria-pressed={active}
              >
                {active ? 'Đang dùng' : 'Dùng theme này'}
              </Button>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}
