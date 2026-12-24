// Made by Claude — 自然長出的樹不能擋住扭蛋機
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { hides, wild } from '../src/world/wild';
import { Save, center } from '../src/engine/state';
const late: Save = JSON.parse(fs.readFileSync('public/models/dev/save-late.json', 'utf8'));
describe('空地上的樹', () => {
  it('扭蛋機放在主島任何地方、轉任何方向，正面都沒有樹', () => {
    const areas = ['front', 'shop', 'onsen', 'shrine', 'port'] as Save['areas']; let bad = 0, near = 0;
    for (const open of [areas.slice(0, 1), areas]) for (let x = 0; x < 20; x++) for (let z = -12; z < 16; z++) for (let r = 0; r < 4; r++) {
      const g = { k: 1, id: 'gacha', isle: 0, x, z, r, p: 0 }, s = { ...late, areas: open, bld: [], dec: [g] } as Save, [cx, cz] = center(g, 'd'), l = wild(s, 0);
      for (const t of l) { if (hides(t, cx, cz, r * Math.PI / 2)) bad++; if (l.some(q => q !== t && Math.hypot(q.x - t.x, q.z - t.z) < 1.49)) near++; }
    }
    expect([bad, near]).toEqual([0, 0]);
  });
  it('剛拿到扭蛋機時，擋到的樹會換位置而不是消失，也不擋房子正面', () => {
    const s = { ...late, areas: ['front'], bld: late.bld.filter(b => b.k === 10 || b.k === 11), dec: late.dec.filter(d => [1, 2, 3, 12].includes(d.k)) } as Save;
    const l = wild(s, 0), m = l.filter(t => t.id === 'maple'); expect(m.length).toBe(1); expect(hides(m[0], 2.5, 5.5, 0)).toBe(false);
    for (const b of s.bld) { const [x, z] = center(b, 'b'); expect(hides(m[0], x, z, b.r * Math.PI / 2)).toBe(false); }
    expect(wild({ ...s, dec: s.dec.filter(d => d.id !== 'gacha') } as Save, 0).length).toBe(l.length);
  });
});
