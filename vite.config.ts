import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://localhost:7247',
        changeOrigin: true,
        secure: false, // for self-signed certificate
      },
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});