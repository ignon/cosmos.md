import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { outDir: 'build' },
  css: {
    // semantic-ui-css has a few invalid selectors, skip them instead of failing
    lightningcss: { errorRecovery: true }
  },
  server: {
    // API runs separately in development (npm run dev in server/)
    proxy: {
      '/graphql': 'http://localhost:4000'
    }
  }
})
