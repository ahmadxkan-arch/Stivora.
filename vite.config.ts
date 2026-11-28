import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { stivoraApiMiddleware } from './server/apiMiddleware.mjs';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'stivora-api-dev-middleware',
      configureServer(server) {
        server.middlewares.use('/api', stivoraApiMiddleware);
      },
    },
  ],
  server: {
    port: 5173,
    host: true,
  },
});
