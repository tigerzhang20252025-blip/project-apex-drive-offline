import { defineConfig } from 'vite';

export default defineConfig(({mode}) => ({
  base: './',
  css: { postcss: { plugins: [] } },
  build: {
    copyPublicDir: mode !== 'offline-release',
    chunkSizeWarningLimit: 2900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/@dimforge/')) return 'physics';
          if (id.includes('/node_modules/three/')) return 'render';
        },
      },
    },
  },
}));
