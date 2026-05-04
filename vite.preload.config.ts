import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'node20',
    sourcemap: true,
    rollupOptions: {
      external: ['electron'],
    },
  },
});
