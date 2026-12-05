import { Download, RotateCcw, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { PageHeader } from '../components/common/PageHeader'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Select } from '../components/ui/select'
import { Switch } from '../components/ui/switch'
import { downloadJson } from '../lib/download'
import { useProjectsStore } from '../stores/projectsStore'
import { RECENT_COUNT_OPTIONS, useSettingsStore, type Density } from '../stores/settingsStore'
import { useThemeStore } from '../stores/themeStore'
import { useToastStore } from '../stores/toastStore'
import { DEFAULT_THEME_ID, THEME_PRESETS } from '../theme/themes'

export function SettingsPage() {
  const themeId = useThemeStore((s) => s.themeId)
  const setTheme = useThemeStore((s) => s.setTheme)
  const density = useSettingsStore((s) => s.density)
  const setDensity = useSettingsStore((s) => s.setDensity)
  const reduceMotion = useSettingsStore((s) => s.reduceMotion)
  const setReduceMotion = useSettingsStore((s) => s.setReduceMotion)
  const recentCount = useSettingsStore((s) => s.recentCount)
  const setRecentCount = useSettingsStore((s) => s.setRecentCount)
  const resetSettings = useSettingsStore((s) => s.reset)
  const projects = useProjectsStore((s) => s.projects)
  const clearAll = useProjectsStore((s) => s.clearAll)
  const push = useToastStore((s) => s.push)
  const [confirmClear, setConfirmClear] = useState(false)

  function exportProjects() {
    downloadJson('xoyo-gui-projects.json', {
      app: 'xoyo-gui-editor',
      exportedAt: new Date().toISOString(),
      projects,
    })
    push(`Đã xuất ${projects.length} dự án`, 'success')
  }

  function restoreDefaults() {
    resetSettings()
    setTheme(DEFAULT_THEME_ID)
    push('Đã khôi phục cài đặt mặc định', 'success')
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Cài đặt" description="Tùy chỉnh giao diện và cách làm việc của editor." />

      <Group title="Giao diện" description="Theme và mật độ hiển thị.">
        <Row label="Theme" hint="Đổi màu toàn bộ editor.">
          <Select aria-label="Chọn theme" value={themeId} onChange={(e) => setTheme(e.target.value)}>
            {THEME_PRESETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Row>
        <Row label="Mật độ" hint="Khoảng cách trong danh sách dự án.">
          <Select
            aria-label="Chọn mật độ"
            value={density}
            onChange={(e) => setDensity(e.target.value as Density)}
          >
            <option value="comfortable">Thoáng</option>
            <option value="compact">Gọn</option>
          </Select>
        </Row>
        <Row label="Giảm chuyển động" hint="Tắt hoạt ảnh chuyển trang và hiệu ứng.">
          <Switch aria-label="Giảm chuyển động" checked={reduceMotion} onCheckedChange={setReduceMotion} />
        </Row>
      </Group>

      <Group title="Dự án" description="Hành vi trang tổng quan.">
        <Row label="Số dự án gần đây" hint="Hiện bao nhiêu thẻ ở mục Gần đây.">
          <Select
            aria-label="Số dự án gần đây"
            value={recentCount}
            onChange={(e) => setRecentCount(Number(e.target.value))}
          >
            {RECENT_COUNT_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </Row>
      </Group>

      <Group title="Dữ liệu" description="Dữ liệu chỉ lưu trên thiết bị này.">
        <Row label="Xuất tất cả dự án" hint={`Tải về file JSON gồm ${projects.length} dự án.`}>
          <Button variant="outline" onClick={exportProjects} disabled={projects.length === 0}>
            <Download /> Xuất JSON
          </Button>
        </Row>
        <Row label="Xóa toàn bộ dự án" hint="Không khôi phục được. Hãy xuất trước.">
          <Button variant="destructive" onClick={() => setConfirmClear(true)} disabled={projects.length === 0}>
            <Trash2 /> Xóa tất cả
          </Button>
        </Row>
      </Group>

      <Group title="Khác" description="Khôi phục và công cụ phát triển.">
        <Row label="Khôi phục mặc định" hint="Đặt lại giao diện và mật độ. Không xóa dự án.">
          <Button variant="outline" onClick={restoreDefaults}>
            <RotateCcw /> Khôi phục
          </Button>
        </Row>
        <Row label="Hệ thống thiết kế" hint="Màu, chữ, khoảng cách và thành phần đang dùng.">
          <Button variant="outline" asChild>
            <Link to="/design-system">Mở</Link>
          </Button>
        </Row>
      </Group>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Xóa toàn bộ dự án?"
        description={`${projects.length} dự án sẽ bị xóa vĩnh viễn trên thiết bị này.`}
        confirmLabel="Xóa tất cả"
        onConfirm={() => {
          clearAll()
          push('Đã xóa toàn bộ dự án', 'success')
        }}
      />
    </div>
  )
}

function Group({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="divide-y divide-border p-0">{children}</CardContent>
    </Card>
  )
}

function Row({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="type-body font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{hint}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}
