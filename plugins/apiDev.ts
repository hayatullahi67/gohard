import { loadEnv, type Plugin } from 'vite';

const SERVER_ENV_KEYS = [
    'DATABASE_URL',
    'AWS_ENDPOINT_URL_S3',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_REGION',
    'STORAGE_BUCKET',
    'STORAGE_PUBLIC_URL',
    'ADMIN_USERNAME',
    'ADMIN_PASSWORD_HASH',
    'AUTH_SECRET',
];

/**
 * Dev-only bridge: serves the Vercel Functions in /api through the Vite dev server,
 * so `npm run dev` exercises the exact same handlers as production.
 *
 * Server-only env vars are read straight from .env on each request (dev source of truth),
 * so editing .env needs no manual restart and nothing is injected into the browser bundle.
 */
export function apiDevPlugin(): Plugin {
    return {
        name: 'neon-api-dev-middleware',
        configureServer(server) {
            server.middlewares.use(async (req, res, next) => {
                const url = req.url || '';
                if (!url.startsWith('/api/')) return next();

                try {
                    const env = loadEnv(server.config.mode, server.config.root, '');
                    for (const key of SERVER_ENV_KEYS) {
                        if (env[key]) process.env[key] = env[key];
                    }
                } catch {
                    // fall back to whatever is already in process.env
                }

                // Supports nested routes too, e.g. /api/auth/login → api/auth/login.ts
                const name = url.split('?')[0].replace(/^\/api\//, '').replace(/\/+$/, '');
                if (!name) return next();

                try {
                    const mod = await server.ssrLoadModule(`/api/${name}.ts`);
                    const handler = mod.default;
                    if (typeof handler !== 'function') {
                        res.statusCode = 404;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ error: `No API handler for ${name}` }));
                        return;
                    }
                    await handler(req, res);
                } catch (error: any) {
                    console.error(`[api-dev] /api/${name} failed:`, error);
                    if (!res.headersSent) {
                        res.statusCode = 500;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ error: error?.message || 'API dev error' }));
                    }
                }
            });
        },
    };
}
