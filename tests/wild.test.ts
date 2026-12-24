// Made by Claude — 自然長出的樹不能擋住扭蛋機
import { describe, expect, it } from 'vitest';
import { hides, wild } from '../src/world/wild';
import { Save, center, newSave } from '../src/engine/state';
const T0 = 1793498460000, base = newSave(T0, 1);
const bld = (k: number, id: string, x: number, z: number) => ({ k, id, isle: 0, x, z, r: 0, lv: 1, need: 0, got: 0, t: T0 });
describe('空地上的樹', () => {
  it('扭蛋機放在主島任何地方、轉任何方向，正面都沒有樹', () => {
    const areas = ['front', 'shop', 'onsen', 'shrine', 'port'] as Save['areas']; let bad = 0, near = 0;
    for (const open of [areas.slice(0, 1), areas]) for (let x = 0; x < 20; x++) for (let z = -12; z < 16; z++) for (let r = 0; r < 4; r++) {
      const g = { k: 1, id: 'gacha', isle: 0, x, z, r, p: 0 }, s = { ...base, areas: open, bld: [], dec: [g] } as Save, [cx, cz] = center(g, 'd'), l = wild(s, 0);
      for (const t of l) { if (hides(t, cx, cz, r * Math.PI / 2)) bad++; if (l.some(q => q !== t && Math.hypot(q.x - t.x, q.z - t.z) < 1.49)) near++; }
    }
    expect([bad, near]).toEqual([0, 0]);
  });
  it('剛拿到扭蛋機時，擋到的樹會換位置而不是消失，也不擋房子正面', () => {
    const s = { ...base, areas: ['front'], bld: [bld(10, 'station', 2, 0), bld(11, 'machiya', 0, 3)], dec: [...base.dec, { k: 12, id: 'gacha', isle: 0, x: 2, z: 5, r: 0, p: 0 }] } as Save;
    const l = wild(s, 0), m = l.filter(t => t.id === 'maple'); expect(m.length).toBe(1); expect(hides(m[0], 2.5, 5.5, 0)).toBe(false);
    for (const b of s.bld) { const [x, z] = center(b, 'b'); expect(hides(m[0], x, z, b.r * Math.PI / 2)).toBe(false); }
    expect(wild({ ...s, dec: base.dec } as Save, 0).length).toBe(l.length);
  });
});
