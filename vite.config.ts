import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { IncomingMessage, ServerResponse } from 'node:http';

function localAdminApiPlugin(): Plugin {
  return {
    name: 'mtreat-local-admin-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (process.env[k] === undefined) {
          process.env[k] = v;
        }
      }

      const routeMap: Record<string, () => Promise<{ default: (req: IncomingMessage, res: ServerResponse) => Promise<void> }>> = {
        '/api/admin/login': () => import('./api/admin/login.ts'),
        '/api/admin/logout': () => import('./api/admin/logout.ts'),
        '/api/admin/session': () => import('./api/admin/session.ts'),
        '/api/admin/products': () => import('./api/admin/products.ts'),
        '/api/admin/orders': () => import('./api/admin/orders.ts'),
        '/api/admin/services': () => import('./api/admin/services.ts'),
        '/api/admin/testimonials': () => import('./api/admin/testimonials.ts'),
        '/api/admin/advertisements': () => import('./api/admin/advertisements.ts'),
        '/api/admin/settings': () => import('./api/admin/settings.ts'),
        '/api/admin/enquiries': () => import('./api/admin/enquiries.ts'),
        '/api/admin/upload': () => import('./api/admin/upload.ts'),
      };

      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        const loader = routeMap[pathname];
        if (!loader) {
          return next();
        }
        try {
          const mod = await loader();
          await mod.default(req, res);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Internal server error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localAdminApiPlugin()],
});
