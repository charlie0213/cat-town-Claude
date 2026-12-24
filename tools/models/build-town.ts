// Made by Claude — 平行產生建築、裝飾、地形、扭蛋機等獨立 GLB。用法：npx tsx tools/models/build-town.ts [buildings|decor|rooms] [名稱…]
import { fork } from 'node:child_process'; import os from 'node:os';
import { Model } from './lib/geo'; import { Entry, saveManifest, writeModel } from './lib/glb';
const [set, ...arg] = process.argv.slice(2);
const mod: { keys: string[]; make: (k: string) => Promise<Model>; kind: (k: string) => string; dir: string } = set === 'buildings' ? await import('./buildings').then(x => ({ keys: x.BUILDING_KEYS, make: x.makeBuilding, kind: () => 'building', dir: 'buildings' })) : set === 'rooms' ? await import('./rooms').then(x => ({ keys: x.ROOM_KEYS, make: x.makeRoomSet, kind: x.roomKind, dir: 'rooms' })) : await import('./decor').then((x: any) => ({ keys: x.DECOR_KEYS, make: x.makeDecor, kind: x.kindOf, dir: 'town' }));
if (process.send) { const out: Entry[] = []; for (const k of arg) { try { out.push(await writeModel(await mod.make(k), mod.kind(k), mod.dir)); } catch (e) { console.log('失敗', k, (e as Error).stack?.split('\n').slice(0, 4).join(' | ')); } } process.send(out, undefined, undefined, () => process.exit(0)); }
else {
  const ids = arg.length ? mod.keys.filter(k => arg.some(a => k === a || k.startsWith(a + ':') || (a.startsWith(':') && k.endsWith(a)))) : mod.keys; const n = Math.min(10, Math.ceil(os.cpus().length / 2), ids.length), g: string[][] = Array.from({ length: n }, () => []); ids.forEach((x, i) => g[i % n].push(x)); const t0 = Date.now();
  const r = (await Promise.all(g.map(x => new Promise<Entry[]>((ok, no) => { let m: Entry[] = []; const p = fork(process.argv[1], [set, ...x], { execArgv: process.execArgv }); p.on('message', v => m = v as Entry[]); p.on('exit', c => c ? no(new Error('失敗 ' + x)) : ok(m)); })))).flat(); const key = (e: Entry) => ids.findIndex(k => k.replace(':', '-') === e.id);
  r.sort((a, b) => key(a) - key(b)); if (!arg.length) saveManifest(set, r); const big = [...r].sort((a, b) => b.tris - a.tris).slice(0, 4).map(e => `${e.id} ${e.tris}面 ${Math.round(e.kb)}KB`); console.log(r.length, '個，最大：', big.join('；'), ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
