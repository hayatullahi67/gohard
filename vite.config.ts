import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { apiDevPlugin } from './plugins/apiDev';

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

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');

    // Make server-only vars available to the /api handlers during `vite dev`
    // (they are never exposed to the browser bundle — no VITE_ prefix).
    // .env is the source of truth in dev, so always refresh the values on config reload.
    for (const key of SERVER_ENV_KEYS) {
        if (env[key]) process.env[key] = env[key];
    }

    return {
        server: {
            port: 3000,
            host: '0.0.0.0',
        },
        plugins: [react(), apiDevPlugin()],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, '.'),
            },
        },
    };
});
