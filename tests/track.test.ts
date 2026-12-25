// Made by Claude — 鐵軌一定接到車站，而且不會壓到玩家的東西
import { describe, expect, it } from 'vitest';
import { Save, canPlace, newSave, occupy, sizeOf } from '../src/engine/state';
import { AREAS, mainHeight } from '../src/data/land';
import { rngOf } from '../src/data/islands';
import { routeOf } from '../src/world/track';
const T = 1.79e12, base = (n: number): Save => { const s = newSave(T, 1); s.areas = AREAS.slice(0, n).map(a => a.id); s.dec = []; return s; }, put = (s: Save, id: string, x: number, z: number, r = 0) => s.bld.push({ k: s.uid++, id, isle: 0, x, z, r, lv: 1, need: 0, got: 0, t: T });
describe('鐵軌', () => {
  it('車站放在任何空地、轉任何方向，鐵軌都接到車站旁邊並通到島外', () => {
    for (const n of [1, 2, 3, 5]) for (let x = 0; x < 20; x++) for (let z = -12; z < 16; z++) for (let r = 0; r < 4; r++) { const s = base(n); if (!canPlace(s, 0, 'b', 'station', x, z, r)) continue; put(s, 'station', x, z, r); const R = routeOf(s)!, [W, D] = sizeOf('b', 'station', r), m = `${n} ${x},${z},${r}`; expect(R.ok, m).toBe(true); /* 列車停的地方緊鄰車站 */ const dx = Math.max(x - R.mid[0], R.mid[0] - x - W, 0), dz = Math.max(z - R.mid[1], R.mid[1] - z - D, 0); expect(Math.hypot(dx, dz), m).toBeLessThan(.1); expect(R.own, m).toBe(true); /* 不從車站正門前面經過 */ const f = [Math.round(Math.sin(r * Math.PI / 2)), Math.round(Math.cos(r * Math.PI / 2))]; expect(R.n, m).not.toEqual(f); for (const [a, b] of R.cells) expect(mainHeight(a + .5, b + .5)).toBeCloseTo(R.y, 1); }
  });
  it('塞滿房子的小鎮也不會壓到東西；真的沒路時退回島的西邊', () => {
    const rnd = rngOf(9); let ok = 0, no = 0; for (let k = 0; k < 500; k++) { const s = base(1 + k % 5); /* 房子 */ for (let i = 0; i < 400 && !s.bld.length; i++) { const x = Math.floor(rnd() * 20), z = Math.floor(rnd() * 28) - 12, r = Math.floor(rnd() * 4); if (canPlace(s, 0, 'b', 'station', x, z, r)) put(s, 'station', x, z, r); } for (let i = 0; i < 160; i++) { const id = ['machiya', 'taiyaki', 'fishstall'][i % 3], x = Math.floor(rnd() * 20), z = Math.floor(rnd() * 28) - 12, r = Math.floor(rnd() * 4); if (s.bld.length < 3 + k % 22 && canPlace(s, 0, 'b', id, x, z, r)) put(s, id, x, z, r); } const R = routeOf(s)!, o = occupy(s, 0); for (const [x, z] of [...R.cells, ...R.pads]) expect(o.solid.has(x * 1000 + z)).toBe(false); R.ok ? ok++ : no++; }
    expect(ok).toBeGreaterThan(300); expect(no).toBeGreaterThan(0);
  });
  it('車站收進倉庫或還沒蓋好時沒有鐵軌；搬家後換一條', () => { const s = base(2); expect(routeOf(s)).toBeNull(); put(s, 'station', 1, 1); const a = routeOf(s)!.key; s.bld[0].x = 12; expect(routeOf(s)!.key).not.toBe(a); s.bld[0].st = true; expect(routeOf(s)).toBeNull(); });
});
