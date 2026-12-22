import fs from 'node:fs';
import path from 'node:path';

let lastMtime = 0;

/**
 * Dev-only safety net: load server-side vars straight from .env (no variable expansion, so
 * values containing ":"/"$" survive intact). On Vercel the real env vars are already in
 * process.env and VERCEL is set, so this is a no-op there.
 */
export function ensureEnv(): void {
    if (process.env.VERCEL) return;
    try {
        const file = path.join(process.cwd(), '.env');
        const stat = fs.statSync(file);
        if (stat.mtimeMs === lastMtime) return;
        const text = fs.readFileSync(file, 'utf8');
        for (const rawLine of text.split(/\r?\n/)) {
            const line = rawLine.trim();
            if (!line || line.startsWith('#')) continue;
            const eq = line.indexOf('=');
            if (eq === -1) continue;
            const key = line.slice(0, eq).trim();
            if (!key || key.startsWith('VITE_')) continue;
            let value = line.slice(eq + 1).trim();
            if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            process.env[key] = value;
        }
        lastMtime = stat.mtimeMs;
    } catch {
        // no .env available — rely on process.env
    }
}
