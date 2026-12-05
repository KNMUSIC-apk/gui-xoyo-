import type { ReactNode } from 'react'

interface PanelProps {
  title?: string
  children: ReactNode
  className?: string
}

/** Khung nội dung dùng chung: nền surface, viền mờ, bo góc theo theme. */
export function Panel({ title, children, className = '' }: PanelProps) {
  return (
    <section
      className={`rounded-(--radius-base) border border-border bg-surface p-4 ${className}`}
    >
      {title && <h2 className="mb-3 text-sm font-semibold text-text-muted">{title}</h2>}
      {children}
    </section>
  )
}
