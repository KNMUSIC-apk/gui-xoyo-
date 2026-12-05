import { Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Logo } from '../components/brand/Logo'
import { Button } from '../components/ui/button'
import { Sidebar } from './Sidebar'

/** Khung chung: sidebar theo kích thước màn hình và vùng nội dung. */
export function AppShell() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  // Đổi trang thì đóng ngăn kéo trên mobile.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Esc đóng ngăn kéo.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="flex h-dvh bg-background text-foreground">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Mở menu">
            <Menu />
          </Button>
          <Logo />
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
