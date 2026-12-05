import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from './layout/AppShell'
import { DashboardPage } from './pages/DashboardPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { EditorPage } from './pages/EditorPage'
import { ThemesPage } from './pages/ThemesPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'templates', element: <TemplatesPage /> },
      { path: 'editor', element: <EditorPage /> },
      { path: 'editor/:projectId', element: <EditorPage /> },
      { path: 'themes', element: <ThemesPage /> },
      { path: 'design-system', element: <DesignSystemPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
