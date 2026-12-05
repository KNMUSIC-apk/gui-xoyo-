import { FolderOpen, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState } from '../components/common/EmptyState'
import { PageHeader } from '../components/common/PageHeader'
import { CreateProjectDialog } from '../components/projects/CreateProjectDialog'
import { ProjectsView } from '../components/projects/ProjectsView'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Select } from '../components/ui/select'
import { useProjectsStore } from '../stores/projectsStore'

type SortKey = 'updated' | 'name' | 'created'

export function ProjectsPage() {
  const projects = useProjectsStore((s) => s.projects)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('updated')
  const [createOpen, setCreateOpen] = useState(false)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q ? projects.filter((p) => p.name.toLowerCase().includes(q)) : projects
    return [...filtered].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'vi')
      if (sort === 'created') return b.createdAt - a.createdAt
      return b.updatedAt - a.updatedAt
    })
  }, [projects, query, sort])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dự án"
        description={`${projects.length} dự án trên máy này.`}
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> Dự án mới
          </Button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Chưa có dự án"
          description="Tạo dự án mới để bắt đầu chỉnh giao diện."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus /> Tạo dự án
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Tìm dự án"
                placeholder="Tìm theo tên dự án…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="updated">Cập nhật gần nhất</option>
              <option value="name">Tên A–Z</option>
              <option value="created">Mới tạo nhất</option>
            </Select>
          </div>

          {visible.length === 0 ? (
            <p className="py-10 text-center type-body text-muted-foreground">Không có dự án khớp "{query}".</p>
          ) : (
            <ProjectsView projects={visible} variant="rows" />
          )}
        </>
      )}

      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
