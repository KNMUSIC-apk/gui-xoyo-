import { Panel } from '../components/ui/Panel'
import { useLayoutStore } from '../stores/layoutStore'
import { useThemeStore } from '../stores/themeStore'
import { findTheme } from '../theme/themes'

export function HomePage() {
  const doc = useLayoutStore((s) => s.document)
  const themeId = useThemeStore((s) => s.themeId)
  const theme = findTheme(themeId)
  const componentCount = Object.values(doc.screens).reduce((n, s) => n + s.components.length, 0)

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Tổng quan</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Bố cục hiện tại">
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-text-muted">Theme</dt>
            <dd>{theme.name}</dd>
            <dt className="text-text-muted">Màn hình</dt>
            <dd>{Object.keys(doc.screens).join(', ') || '—'}</dd>
            <dt className="text-text-muted">Component</dt>
            <dd>{componentCount}</dd>
            <dt className="text-text-muted">Schema</dt>
            <dd>v{doc.schemaVersion}</dd>
          </dl>
        </Panel>
        <Panel title="Trạng thái">
          <p className="text-sm text-text-muted">
            Giai đoạn 1: nền tảng web đã sẵn sàng. Trình chỉnh sửa và lưu file sẽ làm ở các giai đoạn sau.
          </p>
        </Panel>
      </div>
    </div>
  )
}
