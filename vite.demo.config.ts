import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Demo app. Deployed to GitHub Pages at /react-seatmap-kit/.
export default defineConfig({
  root: resolve(import.meta.dirname, 'demo'),
  base: process.env.DEMO_BASE ?? '/react-seatmap-kit/',
  plugins: [react()],
  resolve: {
    alias: {
      'react-seatmap-kit/styles.css': resolve(import.meta.dirname, 'src/styles.css'),
      'react-seatmap-kit': resolve(import.meta.dirname, 'src/index.ts'),
    },
  },
  build: {
    outDir: resolve(import.meta.dirname, 'demo-dist'),
    emptyOutDir: true,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
});
