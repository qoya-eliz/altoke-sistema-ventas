import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
// Destino del API en desarrollo: variable de entorno o archivo .env.
const entorno = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'ALTOKE_');
return {
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: entorno.ALTOKE_DESTINO_API || 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
};
});
