import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        mode1: resolve(import.meta.dirname, 'mode1/index.html'),
        mode2: resolve(import.meta.dirname, 'mode2/index.html'),
        mode3: resolve(import.meta.dirname, 'mode3/index.html')
      }
    }
  }
});