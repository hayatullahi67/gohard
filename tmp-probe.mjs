const urls = ['https://gohard.vercel.app/api/products','https://gohard.vercel.app/api/auth/me','https://gohard.vercel.app/'];
for (const u of urls) {
  try {
    const r = await fetch(u, { redirect: 'manual' });
    const t = await r.text();
    console.log('==', u, r.status);
    console.log('x-vercel-error:', r.headers.get('x-vercel-error'));
    console.log('server:', r.headers.get('server'), 'content-type:', r.headers.get('content-type'));
    console.log(t.slice(0, 300).replace(/\s+/g, ' '));
  } catch (e) { console.log('ERR', u, e.message); }
}
