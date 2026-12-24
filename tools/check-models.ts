// Made by Claude — 開發用：檢查模型有沒有「飄在空中的零件」與「兩個面疊在同一平面而閃爍」。用法：npx tsx tools/check-models.ts [rooms|decor|buildings] [名稱…]
import { fork } from 'node:child_process';
import type { Model } from './models/lib/geo'; import { biggest, clash, gapOf, groups, label, split } from './models/lib/settle';
const [set = 'rooms', ...arg] = process.argv.slice(2);
const { FURN } = await import('../src/data/rooms');
const src = set === 'rooms' ? await import('./models/rooms').then(x => ({ keys: x.ROOM_KEYS.filter(k => k.startsWith('in-')), make: x.makeRoomSet })) : set === 'buildings' ? await import('./models/buildings').then(x => ({ keys: x.BUILDING_KEYS, make: x.makeBuilding })) : await import('./models/decor').then((x: any) => ({ keys: x.DECOR_KEYS as string[], make: x.makeDecor as (k: string) => Promise<Model> }));

const check = async (k: string) => {
  const m = await src.make(k), P = split(m), id = k.replace(/^in-/, ''), wall = set === 'rooms' && !!(FURN as any)[id]?.wall, out: string[] = []; const { base, loose } = groups(P, wall, .003);
  for (const l of loose) { if (l.every(p => /leaf|water|smoke|glass|steam/.test(p.part))) continue; const g = gapOf(l, base); out.push(`飄 ${k} ${(g.d * 1000).toFixed(0)}‰ 往下${(g.down * 1000).toFixed(0)}‰ ${l.length}塊 ${label(biggest(l))}`); }
  for (const c of clash(P)) out.push(`疊 ${k} ${(c.s * 1e4).toFixed(1)}cm² 朝(${c.n.toArray().map(v => v.toFixed(1))}) ${label(c.a)} ✕ ${label(c.b)}`);
  return out;
};
if (process.send) { const o: string[] = []; for (const k of arg) try { o.push(...await check(k)); } catch (e) { o.push('錯誤 ' + k + ' ' + (e as Error).stack?.slice(0, 200)); } process.send(o, undefined, undefined, () => process.exit(0)); }
else { const ids = arg.length ? src.keys.filter(k => arg.includes(k) || arg.includes(k.replace(/^in-/, ''))) : src.keys, n = Math.min(8, ids.length), g: string[][] = Array.from({ length: n }, () => []); ids.forEach((x, i) => g[i % n].push(x)); const r = (await Promise.all(g.map(l => new Promise<string[]>(ok => { let m: string[] = ['錯誤 子程序沒有回報 ' + l]; const p = fork(process.argv[1], [set, ...l], { execArgv: process.execArgv }); p.on('message', v => m = v as string[]); p.on('exit', () => ok(m)); })))).flat().sort(); for (const l of r) console.log(l); console.log(`${ids.length} 個模型：飄 ${r.filter(x => x[0] === '飄').length}、疊 ${r.filter(x => x[0] === '疊').length}、錯誤 ${r.filter(x => x[0] === '錯').length}`); }
