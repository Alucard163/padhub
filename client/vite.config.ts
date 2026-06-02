import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/readiness': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/liveness': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
