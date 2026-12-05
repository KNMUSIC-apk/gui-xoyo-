import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './stores/themeStore' // áp theme sớm, trước khi render
import { App } from './App'

const container = document.getElementById('root')
if (!container) throw new Error('Thiếu phần tử #root trong index.html')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
