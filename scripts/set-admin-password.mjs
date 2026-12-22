/**
 * Set (or rotate) the admin dashboard credentials.
 *
 *   node scripts/set-admin-password.mjs <username> [password]
 *
 * - If no password is given, a strong one is generated and printed once.
 * - Stores only a scrypt hash in .env (ADMIN_PASSWORD_HASH) + ADMIN_USERNAME + AUTH_SECRET.
 * - Copy the same three values into Vercel → Settings → Environment Variables.
 */
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(root, '.env');

const username = process.argv[2];
let password = process.argv[3];

if (!username) {
    console.error('Usage: node scripts/set-admin-password.mjs <username> [password]');
    process.exit(1);
}

let generated = false;
if (!password) {
    // 20 URL-safe characters (~120 bits) — easy to copy, hard to guess
    password = randomBytes(15).toString('base64url');
    generated = true;
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
// "scrypt:<salt>:<hash>" — colon separators survive dotenv variable expansion ("$" would not)
const stored = `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;

let envText = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
const lines = envText.split(/\r?\n/);

function upsert(key, value) {
    const index = lines.findIndex((line) => new RegExp(`^\\s*${key}\\s*=`).test(line));
    const entry = `${key}=${value}`;
    if (index >= 0) lines[index] = entry;
    else lines.push(entry);
}

// Keep an existing AUTH_SECRET (so live sessions survive a password rotation); otherwise create one.
const existingSecret = lines.find((line) => /^\s*AUTH_SECRET\s*=/.test(line));
const secretValue = existingSecret ? existingSecret.split('=').slice(1).join('=').trim().replace(/^"|"$/g, '') : '';
const authSecret = secretValue && secretValue.length >= 32 ? secretValue : randomBytes(48).toString('hex');

upsert('ADMIN_USERNAME', username);
upsert('ADMIN_PASSWORD_HASH', stored);
upsert('AUTH_SECRET', authSecret);

writeFileSync(envPath, lines.join('\n'), 'utf8');

console.log('Admin credentials updated in .env');
console.log('  ADMIN_USERNAME       =', username);
if (generated) console.log('  ADMIN_PASSWORD       =', password, '  ← store this now; only the hash is saved');
console.log('  ADMIN_PASSWORD_HASH  = (scrypt hash saved)');
console.log('  AUTH_SECRET          =', secretValue && secretValue.length >= 32 ? '(kept existing)' : '(generated)');
console.log('\nAdd ADMIN_USERNAME, ADMIN_PASSWORD_HASH and AUTH_SECRET to Vercel env vars too.');
