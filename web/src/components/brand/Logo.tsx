import { cn } from '../../lib/cn'

interface LogoProps {
  className?: string
}

/** Logo XOYO GUI Editor. Chữ ẩn ở màn hình tablet (md), hiện lại ở desktop (lg). */
export function Logo({ className }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-primary" />
        <path
          d="M9 9l7 7 7-7M9 23l7-7 7 7"
          fill="none"
          className="stroke-primary-foreground"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="leading-tight md:hidden lg:block">
        <div className="text-sm font-bold tracking-wide">XOYO</div>
        <div className="text-[11px] text-muted-foreground">GUI Editor</div>
      </div>
    </div>
  )
}
