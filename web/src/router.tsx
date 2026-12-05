import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from './layout/AppShell'
import { DashboardPage } from './pages/DashboardPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { ThemesPage } from './pages/ThemesPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RouteErrorPage } from './components/common/RouteErrorPage'

// Trình chỉnh sửa tải khi cần, để trang đầu nhẹ hơn.
async function loadEditor() {
  const m = await import('./pages/EditorPage')
  return { Component: m.EditorPage }
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'templates', element: <TemplatesPage /> },
      { path: 'editor', lazy: loadEditor },
      { path: 'editor/:projectId', lazy: loadEditor },
      { path: 'themes', element: <ThemesPage /> },
      { path: 'design-system', element: <DesignSystemPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
