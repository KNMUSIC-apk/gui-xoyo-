import {
  FolderOpen,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Palette,
  PenTool,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

/** Danh sách điều hướng. Thêm trang mới: thêm mục ở đây. */
export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Làm việc',
    items: [
      { to: '/', label: 'Tổng quan', icon: LayoutDashboard, end: true },
      { to: '/projects', label: 'Dự án', icon: FolderOpen },
      { to: '/templates', label: 'Mẫu', icon: LayoutTemplate },
      { to: '/editor', label: 'Trình chỉnh sửa', icon: PenTool },
    ],
  },
  {
    title: 'Công cụ',
    items: [
      { to: '/themes', label: 'Theme', icon: Palette },
      { to: '/design-system', label: 'Hệ thống thiết kế', icon: Layers },
      { to: '/settings', label: 'Cài đặt', icon: Settings },
    ],
  },
]
