import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the build can be served from any sub-path (GitHub Pages included).
  base: './',
  plugins: [vue()],
})
