import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'

/** Khung chung: sidebar bên trái, nội dung trang bên phải. */
export function AppShell() {
  return (
    <div className="flex h-full min-h-0 bg-background text-text">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}
