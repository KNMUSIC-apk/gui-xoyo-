import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon size={22} aria-hidden="true" />
      </div>
      <div>
        <p className="type-title">{title}</p>
        {description && <p className="mt-1 type-body text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
