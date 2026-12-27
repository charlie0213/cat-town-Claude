// Made by Claude — 發布前把線上前一版的程式檔也放進 dist，保留一天：瀏覽器記住的舊網頁才不會找不到檔案。node tools/keep-old.mjs <網站網址>
// 任何一步失敗都只略過，不會擋住發布
import fs from 'node:fs';
const site = (process.argv[2] ?? '').replace(/\/?$/, '/'), DIR = 'dist/assets/', DAY = 864e5, now = Date.now(), NAME = /[\w-]+-[\w-]{8}\.(?:js|css|woff2?)/g;
const get = async f => { const r = await fetch(site + f, { cache: 'no-store', signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status + ' ' + f); return Buffer.from(await r.arrayBuffer()); };
try {
  const kept = await get('assets/kept.json').then(b => JSON.parse(b), () => ({})), out = {}, todo = new Map(Object.entries(kept).filter(([, t]) => now - t < DAY)), seen = new Set();
  for (const f of (await get('?k=' + now)).toString().match(NAME) ?? []) todo.set(f, now);
  while (todo.size) { const [f, t] = todo.entries().next().value; todo.delete(f); if (seen.has(f)) continue; seen.add(f); const own = fs.existsSync(DIR + f); try { const b = own ? fs.readFileSync(DIR + f) : await get('assets/' + f); if (!own) { fs.writeFileSync(DIR + f, b); out[f] = t; } if (/\.(js|css)$/.test(f)) for (const g of b.toString().match(NAME) ?? []) if (!seen.has(g) && !todo.has(g)) todo.set(g, t); } catch { /* 名字像檔案但其實不是，或已經不在線上 */ } }
  fs.writeFileSync(DIR + 'kept.json', JSON.stringify(out)); console.log('保留前一版的檔案', Object.keys(out).length, Object.keys(out).join(' '));
} catch (e) { console.log('略過保留舊檔案：', e.message); }