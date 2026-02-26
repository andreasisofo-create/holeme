import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '',

  plugins: [react()],

  server: {
    host: true,
    port: 5173,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless',
    },
  },

  assetsInclude: ['**/*.wasm', '**/*.zpt', '**/*.glb'],

  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,

    rollupOptions: {
      external: ['./modules/talkinghead.mjs'],
      output: {
        entryFileNames: 'index.js',
        chunkFileNames: '[name]-[hash].js',
        assetFileNames: '[name]-[hash].[ext]',

        manualChunks(id) {
          // React + R3F + Zappar in same chunk to avoid circular dep / TDZ errors
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/') ||
            id.includes('node_modules/zustand/') ||
            id.includes('node_modules/@react-three/') ||
            id.includes('node_modules/@zappar/')
          ) {
            return 'vendor-react';
          }
          if (
            id.includes('node_modules/three/')
          ) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/@vapi-ai/')) {
            return 'vendor-vapi';
          }
        },
      },
    },
  },

  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'three',
      '@react-three/fiber',
      '@react-three/drei',
    ],
    exclude: ['@zappar/zappar-cv'],
  },
});
