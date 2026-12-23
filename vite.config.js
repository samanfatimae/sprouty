import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // Keep the dev server away from the copies of the game inside the app builds
  optimizeDeps: { entries: ['index.html'] },
  server: {
    host: true,
    port: 5173,
    watch: { ignored: ['**/android/**', '**/release/**'] }
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0
  }
});
