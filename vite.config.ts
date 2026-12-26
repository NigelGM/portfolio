import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative paths, so the build works on any host or sub-folder, GitHub Pages included.
  base: './',
  plugins: [react()],
  // Offer the AI assistant only when its key is set. Only true or false goes into the page, never the key.
  define: { __ASSISTANT__: Boolean(process.env.ANTHROPIC_API_KEY) },
  // The 3D island is one large chunk by nature. It loads after the page is readable.
  build: { chunkSizeWarningLimit: 1100 },
})
