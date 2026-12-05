import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Nạp store sớm để theme và cài đặt áp lên DOM trước khi render.
import './stores/themeStore'
import './stores/settingsStore'
import { App } from './App'

const container = document.getElementById('root')
if (!container) throw new Error('Thiếu phần tử #root trong index.html')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
