// Asks every cited page whether it is still there. 403 and 429 mean a site that turns scripts away, so they only print.
import { readdirSync, readFileSync } from 'node:fs';
const urls = new Set(); for (const f of readdirSync('src/content/posts')) for (const m of readFileSync(`src/content/posts/${f}`, 'utf8').matchAll(/https?:\/\/[^\s'")\]]+/g)) urls.add(m[0]);
const list = [...urls], dead = [];
const ask = async (u) => { try { const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'link-check' } }); if (r.status === 404 || r.status === 410) dead.push(`${r.status} ${u}`); else if (!r.ok) console.log(r.status, u); } catch (e) { console.log('no answer', u, e.name); } };
await Promise.all(Array.from({ length: 12 }, async () => { while (list.length) await ask(list.pop()); }));
dead.forEach((d) => console.error('gone', d)); console.log(`${urls.size} links asked, ${dead.length} gone`); process.exit(dead.length ? 1 : 0);
