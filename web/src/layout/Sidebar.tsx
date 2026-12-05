import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Palette, PenTool, Settings } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

// Danh sách điều hướng nằm ở một chỗ, dễ thêm mục ở giai đoạn sau.
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Tổng quan', icon: LayoutDashboard },
  { to: '/editor', label: 'Trình chỉnh sửa', icon: PenTool },
  { to: '/themes', label: 'Theme', icon: Palette },
]

export function Sidebar() {
  return (
    <aside className="flex w-56 shrink-0 flex-col gap-1 border-r border-border bg-surface p-3">
      <div className="mb-4 px-2 pt-1 text-base font-bold tracking-wide text-primary">XOYO GUI</div>
      <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm transition ${
                isActive ? 'bg-surface-raised text-text' : 'text-text-muted hover:text-text'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-2 px-3 py-2 text-xs text-text-muted">
        <Settings size={14} aria-hidden="true" />
        v0.1.0 · giai đoạn 1
      </div>
    </aside>
  )
}
