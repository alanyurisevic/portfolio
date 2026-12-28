import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  server: { port: 5190 },
  preview: { port: 5191 },
  build: { copyPublicDir: !isSsrBuild },
}))
