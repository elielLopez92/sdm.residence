import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// `base: './'` keeps every asset URL relative, so the production build also works
// when served from a sub-folder, opened from a static host, or wrapped by Capacitor.
// The 3D map is lazy-loaded (see src/app/AppLayout.jsx), so three.js lives in its own chunk.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}', 'scripts/**/*.test.{js,mjs}'],
    css: false,
  },
});
