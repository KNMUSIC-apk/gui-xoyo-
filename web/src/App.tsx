import { RouterProvider } from 'react-router-dom'
import { Toaster } from './components/common/Toaster'
import { router } from './router'

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  )
}
