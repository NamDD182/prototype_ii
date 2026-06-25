import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls to the Express/MongoDB image server during dev
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
