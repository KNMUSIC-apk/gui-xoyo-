import { LayoutTemplate } from 'lucide-react'
import { countComponents } from '../../projects/summary'
import type { Project } from '../../projects/types'
import { findTemplate } from '../../templates/templates'
import { formatDateTime } from '../../lib/format'
import { Card } from '../ui/card'
import { ProjectMenu } from './ProjectMenu'

interface ProjectCardProps {
  project: Project
  onOpen: () => void
  onDuplicate: () => void
  onDelete: () => void
}

/** Thẻ dự án cho lưới gần đây trên tổng quan. */
export function ProjectCard({ project, onOpen, onDuplicate, onDelete }: ProjectCardProps) {
  const template = findTemplate(project.templateId)

  return (
    <Card className="flex flex-col gap-3 p-4 transition-colors hover:border-primary/50">
      <div className="flex items-start justify-between gap-2">
        <div className="flex size-10 items-center justify-center rounded-md bg-primary/15 text-primary">
          <LayoutTemplate size={18} aria-hidden="true" />
        </div>
        <ProjectMenu onOpen={onOpen} onDuplicate={onDuplicate} onDelete={onDelete} />
      </div>
      <button type="button" onClick={onOpen} className="min-w-0 cursor-pointer text-left">
        <div className="truncate type-title">{project.name}</div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground">
          {template.name} · {countComponents(project.document)} thành phần
        </div>
        <div className="mt-2 text-xs text-muted-foreground">Cập nhật {formatDateTime(project.updatedAt)}</div>
      </button>
    </Card>
  )
}
