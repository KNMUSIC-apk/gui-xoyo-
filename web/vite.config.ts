import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Cho phép đọc schema XOYO ở thư mục gốc repo (schema/layout.schema.json).
    fs: { allow: ['..'] },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
})
