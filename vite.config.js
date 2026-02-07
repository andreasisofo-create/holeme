import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: true
  },
  build: {
    outDir: 'dist',
    assetsDir: '', // Put assets in root, not in assets/ folder
    rollupOptions: {
      output: {
        entryFileNames: 'index.js',
        chunkFileNames: 'index.js',
        assetFileNames: '[name].[ext]'
      }
    },
    minify: true,
  }
})
