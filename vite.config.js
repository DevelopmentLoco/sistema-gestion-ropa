import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/assets': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/css': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/pages': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/js': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: true
  },
  preview: {
    host: '0.0.0.0',
    port: 4173
  }
});
