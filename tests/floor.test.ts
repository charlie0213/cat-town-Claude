// Made by Claude — 地板：上面能蓋房子、放裝飾，大家都站在表面上
import { describe, expect, it } from 'vitest';
import { Save, autoSpot, canPlace, newSave, route } from '../src/engine/state';
import { applyAction } from '../src/engine/rules';
import { FLOOR, Nav } from '../src/world/nav';

const mk = (dec: [string, number, number, number?][] = [], bld: [string, number, number][] = []): Save => { const s = (newSave as any)(0, 480) as Save; s.areas = ['front', 'shop', 'onsen', 'shrine', 'port']; s.dec = dec.map(([id, x, z, r], i) => ({ k: 100 + i, id, isle: 0, x, z, r: r ?? 0, p: 0 })) as any; s.bld = bld.map(([id, x, z], i) => ({ k: 500 + i, id, isle: 0, x, z, r: 0, lv: 1, need: 0, acc: 0 })) as any; return s; };
const wood = (x0: number, z0: number, w: number, d: number) => Array.from({ length: w * d }, (_, i) => ['path-wood', x0 + i % w, z0 + Math.floor(i / w)] as [string, number, number]);
describe('地板', () => {
  it('地板上可以放裝飾、蓋房子、放鳥居；同一格不能疊兩樣', () => {
    const s = mk(wood(1, 1, 5, 5)); for (const id of ['bench', 'pond', 'sakura', 'wisteria', 'torii', 'gacha']) expect(canPlace(s, 0, 'd', id, 2, 2, 0), id).toBe(true); expect(canPlace(s, 0, 'b', 'machiya', 1, 1, 0)).toBe(true); expect(canPlace(s, 0, 'd', 'path-stone', 2, 2, 0)).toBe(false);
    const t = mk([...wood(1, 1, 5, 5), ['bench', 2, 2], ['torii', 3, 4]]); for (const id of ['bench', 'pot', 'torii']) { expect(canPlace(t, 0, 'd', id, 2, 2, 0)).toBe(false); expect(canPlace(t, 0, 'd', id, 3, 4, 0)).toBe(false); } expect(canPlace(t, 0, 'b', 'machiya', 1, 1, 0)).toBe(false);
  });
  it('裝飾下面能補鋪地板，房子下面不行；斜坡上仍然只有路和鳥居', () => {
    const s = mk([['bench', 2, 2]], [['machiya', 5, 4]]); expect(canPlace(s, 0, 'd', 'path-wood', 2, 2, 0)).toBe(true); expect(canPlace(s, 0, 'd', 'path-wood', 5, 4, 0)).toBe(false);
    const h = mk([['path-stone', 3, -2]]); expect(canPlace(h, 0, 'd', 'bench', 3, -2, 0)).toBe(false); expect(canPlace(h, 0, 'd', 'path-stone', 4, -2, 0)).toBe(true);
  });
  it('建議的位置先用空地，整片都是地板時才放上去；鋪路不會穿過裝飾', () => {
    const s = mk(wood(0, 0, 8, 7)); s.areas = ['front']; const a = autoSpot(s, 0, 'd', 'bench')!; expect(a.z).toBe(7); const f = mk(wood(0, 0, 8, 8)); f.areas = ['front']; expect(autoSpot(f, 0, 'd', 'bench')).toBeTruthy(); expect(autoSpot(f, 0, 'b', 'machiya')).toBeTruthy();
    const r = mk([['bench', 3, 3], ['bench', 3, 4]], [['machiya', 0, 3], ['taiyaki', 5, 3]]), way = route(r, 0, 'machiya', 'taiyaki'); expect(way?.length).toBeGreaterThan(0); for (const [x, z] of way!) expect(r.dec.some(d => d.x === x && d.z === z)).toBe(false);
  });
  it('實際動作：在地板上放長椅，地板還在', () => {
    const s = mk(wood(1, 1, 3, 3)); s.inv = { bench: 1 }; const n = applyAction(s, { t: 'decor', id: 'bench', isle: 0, x: 2, z: 2, r: 0 }, { now: 0, rng: () => .5 } as any).s; expect(n.dec.filter(d => d.x === 2 && d.z === 2).map(d => d.id).sort()).toEqual(['bench', 'path-wood']);
  });
  it('腳底高度：踩在表面、邊緣平順、跨格的東西整個墊平', () => {
    const s = mk([...wood(2, 2, 2, 2), ['pond', 3, 3]]), n = new Nav(); n.floors(s, 0); const h = FLOOR['path-wood']; expect(n.height(2.5, 2.5)).toBeCloseTo(h); expect(n.height(1.5, 2.5)).toBe(0); expect(n.ground(2.5, 2.5)).toBe(0); expect(n.floor(3, 3, 2, 2)).toBeCloseTo(h); expect(n.height(4.5, 4.5)).toBeCloseTo(h); expect(n.floor(1, 2, 2, 1, true)).toBe(0);
    let m = 0; for (let x = 1; x < 6; x += .005) m = Math.max(m, Math.abs(n.height(x + .005, 2.5) - n.height(x, 2.5))); expect(m).toBeLessThan(.004);
  });
});
