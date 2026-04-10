import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});

curl -X POST https://localhost:8000/signin \
-H "Content-Type: application/json" \
-d '{"email":"ms.gayathridevi6@gmail.com","password":"Geetha@515494"}'