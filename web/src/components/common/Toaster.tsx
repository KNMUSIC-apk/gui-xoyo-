import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useToastStore, type ToastTone } from '../../stores/toastStore'

const ICONS: Record<ToastTone, typeof Info> = {
  default: Info,
  success: CheckCircle2,
  error: CircleAlert,
}

const TONE_CLASS: Record<ToastTone, string> = {
  default: 'border-border',
  success: 'border-success/50',
  error: 'border-destructive/60',
}

/** Thông báo ngắn ở góc dưới. Tự ẩn sau vài giây. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.tone]
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              'pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border bg-popover px-4 py-3 text-sm text-popover-foreground shadow-panel',
              TONE_CLASS[t.tone],
            )}
          >
            <Icon size={16} aria-hidden="true" className="shrink-0" />
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => dismiss(t.id)}
              className="rounded text-muted-foreground hover:text-foreground"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
