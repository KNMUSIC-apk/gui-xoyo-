import { useState } from 'react'
import type { Project } from '../../projects/types'
import { useProjectActions } from '../../projects/useProjectActions'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { ProjectCard } from './ProjectCard'
import { ProjectRow } from './ProjectRow'

interface ProjectsViewProps {
  projects: Project[]
  variant: 'rows' | 'cards'
}

/** Hiển thị danh sách dự án kèm hộp xác nhận xóa. Dùng chung cho các trang. */
export function ProjectsView({ projects, variant }: ProjectsViewProps) {
  const actions = useProjectActions()
  const [pending, setPending] = useState<Project | null>(null)

  const handlers = (p: Project) => ({
    onOpen: () => actions.open(p.id),
    onDuplicate: () => actions.duplicate(p.id),
    onDelete: () => setPending(p),
  })

  return (
    <>
      {variant === 'cards' ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} {...handlers(p)} />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {projects.map((p) => (
            <ProjectRow key={p.id} project={p} {...handlers(p)} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
        title="Xóa dự án?"
        description={pending ? `"${pending.name}" sẽ bị xóa vĩnh viễn và không khôi phục được.` : ''}
        confirmLabel="Xóa dự án"
        onConfirm={() => {
          if (pending) actions.remove(pending.id, pending.name)
          setPending(null)
        }}
      />
    </>
  )
}
