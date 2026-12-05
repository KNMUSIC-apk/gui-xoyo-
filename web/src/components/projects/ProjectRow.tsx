import { Layers } from 'lucide-react'
import { countComponents } from '../../projects/summary'
import type { Project } from '../../projects/types'
import { findTemplate } from '../../templates/templates'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'
import { useSettingsStore } from '../../stores/settingsStore'
import { ProjectMenu } from './ProjectMenu'

interface ProjectRowProps {
  project: Project
  onOpen: () => void
  onDuplicate: () => void
  onDelete: () => void
}

/** Một dòng trong danh sách dự án. Trên màn hình nhỏ ẩn cột ngày. */
export function ProjectRow({ project, onOpen, onDuplicate, onDelete }: ProjectRowProps) {
  const density = useSettingsStore((s) => s.density)
  const template = findTemplate(project.templateId)

  return (
    <div
      className={cn(
        'group flex items-center gap-3 px-4 transition-colors hover:bg-accent/50',
        density === 'compact' ? 'py-2' : 'py-3',
      )}
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
        <Layers size={18} aria-hidden="true" />
      </div>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 cursor-pointer text-left">
        <div className="truncate type-body font-medium text-foreground group-hover:text-primary">{project.name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {template.name} · {countComponents(project.document)} thành phần
        </div>
      </button>
      <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
        {formatDateTime(project.updatedAt)}
      </span>
      <ProjectMenu onOpen={onOpen} onDuplicate={onDuplicate} onDelete={onDelete} />
    </div>
  )
}
