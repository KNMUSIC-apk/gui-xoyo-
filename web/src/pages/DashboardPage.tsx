import { FolderOpen, LayoutTemplate, Palette, Plus, Clock } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/common/EmptyState'
import { PageHeader } from '../components/common/PageHeader'
import { CreateProjectDialog } from '../components/projects/CreateProjectDialog'
import { ProjectsView } from '../components/projects/ProjectsView'
import { Button } from '../components/ui/button'
import { Card, CardContent } from '../components/ui/card'
import { TEMPLATES } from '../templates/templates'
import { useProjectsStore } from '../stores/projectsStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useThemeStore } from '../stores/themeStore'
import { findTheme } from '../theme/themes'

export function DashboardPage() {
  const projects = useProjectsStore((s) => s.projects)
  const recentCount = useSettingsStore((s) => s.recentCount)
  const themeId = useThemeStore((s) => s.themeId)
  const [createOpen, setCreateOpen] = useState(false)

  // Gần đây: mở gần nhất trước. Chưa mở lần nào thì dùng ngày cập nhật.
  const recent = useMemo(
    () =>
      [...projects]
        .sort((a, b) => (b.lastOpenedAt ?? b.updatedAt) - (a.lastOpenedAt ?? a.updatedAt))
        .slice(0, recentCount),
    [projects, recentCount],
  )

  const latest = useMemo(() => [...projects].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5), [projects])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Tổng quan"
        description="Tiếp tục công việc hoặc bắt đầu bố cục mới."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> Dự án mới
          </Button>
        }
      />

      <section aria-label="Thống kê" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<FolderOpen size={18} />} label="Dự án" value={projects.length} />
        <Stat icon={<Clock size={18} />} label="Đã mở gần đây" value={recent.filter((p) => p.lastOpenedAt).length} />
        <Stat icon={<LayoutTemplate size={18} />} label="Mẫu có sẵn" value={TEMPLATES.length} />
        <Stat icon={<Palette size={18} />} label="Theme" value={findTheme(themeId).name} />
      </section>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Chưa có dự án nào"
          description="Tạo dự án đầu tiên từ một mẫu có sẵn hoặc bố cục trống."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus /> Tạo dự án
            </Button>
          }
        />
      ) : (
        <>
          <Section title="Gần đây" action={{ to: '/projects', label: 'Xem tất cả' }}>
            <ProjectsView projects={recent} variant="cards" />
          </Section>

          <Section title="Cập nhật mới nhất" action={{ to: '/projects', label: 'Danh sách đầy đủ' }}>
            <ProjectsView projects={latest} variant="rows" />
          </Section>
        </>
      )}

      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: number | string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary/15 text-primary">{icon}</div>
        <div>
          <div className="type-label text-muted-foreground">{label}</div>
          <div className="mt-1 truncate text-xl font-semibold">{value}</div>
        </div>
      </CardContent>
    </Card>
  )
}

function Section({
  title,
  action,
  children,
}: {
  title: string
  action: { to: string; label: string }
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="type-title">{title}</h2>
        <Link to={action.to} className="type-body text-primary hover:underline">
          {action.label}
        </Link>
      </div>
      {children}
    </section>
  )
}
