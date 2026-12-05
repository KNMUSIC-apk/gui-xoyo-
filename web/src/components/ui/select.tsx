import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

/** Select gốc của trình duyệt, đã style. Đủ dùng và hoạt động tốt trên Android. */
export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
