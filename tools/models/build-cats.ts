// Made by Claude — 產生貓咪模型（平行處理）
import { fork } from 'node:child_process';
import os from 'node:os';
import { CATS, NPC_CATS } from '../../src/data/cats';
import { CAT_SCALE, Cat } from './cat';
import { LOOKS, NPC } from './cat-looks';
import { CatAnim } from './cat-anim';
import { Entry, saveManifest, writeSkinned } from './lib/glb';

export async function buildCat(id: string): Promise<Entry> {
  const npc = NPC[id], d = npc ?? LOOKS[id]; const c = new Cat(id, d.shape, d.look); const parts = c.build(); const an = new CatAnim(c); an.common(); if (id.startsWith('worker')) an.worker(); if (!npc) an.signature(id);
  const def = CATS.find(x => x.id === id);
  return writeSkinned('cat-' + id, def?.name ?? NPC_CATS.find(n => n.id === id)!.name, npc ? 'npc-cat' : 'cat', 'cats', c.bones, parts, { scale: CAT_SCALE, clips: an.clips, extras: { fit: c.fit() }, lod: .12, ao: .3, aoDist: 1.6 });
}
if (process.argv[1].endsWith('build-cats.ts')) {
  const arg = process.argv.slice(2);
  if (process.send) { const out: Entry[] = []; for (const id of arg) out.push(await buildCat(id)); process.send(out, undefined, undefined, () => process.exit(0)); }
  else {
    const ids = arg.length ? arg : [...CATS.map(c => c.id), ...NPC_CATS.map(c => c.id)]; const n = Math.min(9, Math.ceil(os.cpus().length / 2), ids.length); const g: string[][] = Array.from({ length: n }, () => []); ids.forEach((x, i) => g[i % n].push(x)); const t0 = Date.now();
    const r = (await Promise.all(g.map(x => new Promise<Entry[]>((ok, no) => { let m: Entry[] = []; const p = fork(process.argv[1], x, { execArgv: process.execArgv }); p.on('message', v => m = v as Entry[]); p.on('exit', c => c ? no(new Error('失敗 ' + x)) : ok(m)); })))).flat();
    r.sort((a, b) => ids.indexOf(a.id.slice(4)) - ids.indexOf(b.id.slice(4))); if (!arg.length) saveManifest('cats', r); else for (const e of r) console.log(e.id, e.tris, 'tris', e.kb, 'KB', e.clips.length, 'clips'); console.log(((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
}
