import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const runtimeRoot = resolve(__dirname, 'src/runtime');

export default defineConfig({
  root: '.',
  publicDir: 'public',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      characters: resolve(runtimeRoot, 'characters'),
      input: resolve(runtimeRoot, 'input'),
      main: resolve(runtimeRoot, 'main'),
      menus: resolve(runtimeRoot, 'menus'),
      physics: resolve(runtimeRoot, 'physics'),
      settings: resolve(runtimeRoot, 'settings.ts'),
      stages: resolve(runtimeRoot, 'stages'),
      target: resolve(runtimeRoot, 'target'),
    },
  },
  optimizeDeps: {
    noDiscovery: true,
    include: ['howler', 'jquery', 'localforage', 'pako'],
  },
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT ?? 5173),
  },
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT ?? 4173),
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/runtime/animations/')) {
            return 'animations';
          }
        },
      },
    },
  },
});
