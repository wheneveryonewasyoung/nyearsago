import { defineConfig } from 'vite';

// base: './' — GitHub Pages(https://<org>.github.io/<repo>/)와 커스텀 도메인 둘 다에서 동작하도록 상대 경로로 빌드
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1200,
  },
  server: {
    host: true,
  },
});
