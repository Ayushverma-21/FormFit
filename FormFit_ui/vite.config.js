import { defineConfig } from 'vite';
import { existsSync } from 'node:fs';
import react from '@vitejs/plugin-react';

export default defineConfig({
  define: { 'import.meta.env.PORTRAIT_MODEL': JSON.stringify(existsSync('public/portrait-v1/modnet.onnx')) },
  worker: { format: 'es' },
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    strictPort: true,
  },
  preview: {
    port: 3000,
    host: true,
  },
  test: {
    testTimeout: 30000,
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    css: true,
  },
});
