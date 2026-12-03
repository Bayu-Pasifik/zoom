import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    rollupOptions: { output: { manualChunks: { react: ['react', 'react-dom'] } } },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
