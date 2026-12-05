import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset URLs so the Android WebView can load the bundled dist/.
  base: './',
  server: {
    port: 5173,
  },
})
