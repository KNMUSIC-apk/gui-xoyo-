import { X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../lib/cn'
import { Logo } from '../components/brand/Logo'
import { Button } from '../components/ui/button'
import { NAV_GROUPS } from './nav'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

/**
 * Điều hướng theo kích thước màn hình:
 * - mobile (<768px): ngăn kéo trượt, có lớp nền mờ.
 * - tablet (768–1023px): thu gọn, chỉ icon.
 * - desktop (≥1024px): đầy đủ nhãn.
 */
export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        aria-label="Thanh điều hướng"
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col gap-1 border-r border-border bg-card p-3 transition-transform duration-200',
          'md:sticky md:top-0 md:h-dvh md:w-16 md:translate-x-0 lg:w-60',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-2 px-1 pt-1 pb-4 md:justify-center lg:justify-between">
          <Logo />
          <Button variant="ghost" size="icon" className="md:hidden" onClick={onClose} aria-label="Đóng menu">
            <X />
          </Button>
        </div>

        <nav aria-label="Điều hướng chính" className="flex flex-col gap-4 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <div className="px-3 pb-1 type-label text-muted-foreground md:hidden lg:block">{group.title}</div>
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  title={label}
                  aria-label={label}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 type-body transition-colors md:justify-center lg:justify-start',
                      isActive
                        ? 'bg-accent font-medium text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                    )
                  }
                >
                  <Icon size={18} aria-hidden="true" className="shrink-0" />
                  <span className="md:hidden lg:inline">{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="mt-auto px-3 py-2 text-[11px] text-muted-foreground md:hidden lg:block">
          Phiên bản 0.2.0
        </div>
      </aside>
    </>
  )
}
