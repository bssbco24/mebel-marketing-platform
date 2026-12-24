import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Демо без сервера одним HTML-файлом: страница /kuhnya/ на сайте демо платформы,
// этот же файл открывается с диска без интернета.
export default defineConfig({
  root: fileURLToPath(new URL('./public', import.meta.url)),
  base: './',
  resolve: { alias: { './vendor/three.module.js': 'three' } },
  plugins: [viteSingleFile()],
  build: { target: 'es2022', outDir: fileURLToPath(new URL('../dist/kuhnya', import.meta.url)), emptyOutDir: true, assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 2000 },
});
