import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import type { ComponentType } from 'react'
import { AppShell } from './layout/AppShell'
import { DashboardPage } from './pages/DashboardPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RouteErrorPage } from './components/common/RouteErrorPage'

/** Trang tải khi cần. Trang đầu chỉ mang theo tổng quan và khung app. */
function lazyPage(load: () => Promise<Record<string, unknown>>, name: string): RouteObject['lazy'] {
  return async () => {
    const m = await load()
    const Component = m[name]
    if (typeof Component !== 'function') throw new Error(`Không tìm thấy trang ${name}`)
    return { Component: Component as ComponentType }
  }
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'projects', lazy: lazyPage(() => import('./pages/ProjectsPage'), 'ProjectsPage') },
      { path: 'templates', lazy: lazyPage(() => import('./pages/TemplatesPage'), 'TemplatesPage') },
      { path: 'editor', lazy: lazyPage(() => import('./pages/EditorPage'), 'EditorPage') },
      { path: 'editor/:projectId', lazy: lazyPage(() => import('./pages/EditorPage'), 'EditorPage') },
      { path: 'themes', lazy: lazyPage(() => import('./pages/ThemesPage'), 'ThemesPage') },
      { path: 'design-system', lazy: lazyPage(() => import('./pages/DesignSystemPage'), 'DesignSystemPage') },
      { path: 'settings', lazy: lazyPage(() => import('./pages/SettingsPage'), 'SettingsPage') },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
