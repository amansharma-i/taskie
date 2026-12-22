import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

function taskieApiPlugin() {
  return {
    name: 'taskie-api-dev-middleware',
    async configureServer(server) {
      const { default: app } = await import('./lib/app.js');
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api')) {
          return app(req, res, next);
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), taskieApiPlugin()],
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
