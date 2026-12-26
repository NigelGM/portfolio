import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative paths, so the build works on any host or sub-folder, GitHub Pages included.
  base: './',
  plugins: [react()],
  // The 3D island is one large chunk by nature. It loads after the page is readable.
  build: { chunkSizeWarningLimit: 1100 },
})
