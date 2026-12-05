import { Check } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { useThemeStore } from '../stores/themeStore'
import { THEME_PRESETS } from '../theme/themes'

export function ThemesPage() {
  const themeId = useThemeStore((s) => s.themeId)
  const setTheme = useThemeStore((s) => s.setTheme)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Theme" description="Đổi màu giao diện của editor. Áp dụng ngay." />

      <div className="grid gap-4 md:grid-cols-2">
        {THEME_PRESETS.map((preset) => {
          const active = preset.id === themeId
          const swatches = [preset.tokens.background, preset.tokens.card, preset.tokens.primary, preset.tokens.foreground]
          return (
            <Card key={preset.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{preset.name}</CardTitle>
                  {active && <Badge>Đang dùng</Badge>}
                </div>
                <CardDescription>{preset.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex gap-2" aria-hidden="true">
                  {swatches.map((color) => (
                    <span key={color} className="size-7 rounded-full border border-border" style={{ background: color }} />
                  ))}
                </div>
                <Button
                  variant={active ? 'secondary' : 'default'}
                  disabled={active}
                  onClick={() => setTheme(preset.id)}
                  className="self-start"
                >
                  {active ? (
                    <>
                      <Check /> Đang dùng
                    </>
                  ) : (
                    'Dùng theme này'
                  )}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
