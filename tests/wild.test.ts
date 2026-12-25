// Made by Claude — 自然長出的樹不能擋住扭蛋機
import { describe, expect, it } from 'vitest';
import { hides, stored, wild } from '../src/world/wild';
import { Save, center, newSave } from '../src/engine/state';
import { applyAction, importSave, visitView } from '../src/engine/rules';
import { gravel } from '../src/world/road';
/** 還沒換成新規則的舊存檔：空地會自己長樹 */
const old = (s: Save): Save => { const o = { ...s, dec: [{ k: 1, id: 'sakura', isle: 0, x: 0, z: 0, r: 0, p: 0 }, ...s.dec, { k: 3, id: 'pine', isle: 0, x: 7, z: 0, r: 1, p: 0 }] }; delete o.rv; return o; };
const T0 = 1793498460000, base = old(newSave(T0, 1));
const bld = (k: number, id: string, x: number, z: number) => ({ k, id, isle: 0, x, z, r: 0, lv: 1, need: 0, got: 0, t: T0 });
describe('碎石路', () => {
  it('開口一定對著相鄰的路，封住的邊沒有路；單獨一塊照玩家的方向', () => {
    /* 每個模型沒旋轉時的開口：東、北、西、南 */ const open: Record<string, number[]> = { 'path-gravel': [0, 2], 'path-gravel-l': [0, 3], 'path-gravel-t': [0, 2, 3], 'path-gravel-x': [0, 1, 2, 3] }, D = [[1, 0], [0, -1], [-1, 0], [0, 1]];
    for (let m = 1; m < 16; m++) { const has = (x: number, z: number) => D.some(([a, b], i) => m >> i & 1 && a === x && b === z), g = gravel(has, 0, 0, 1), o = open[g.id].map(i => (i + g.r) % 4); for (let i = 0; i < 4; i++) if (m >> i & 1) expect(o, `${m}`).toContain(i); if (![1, 2, 4, 8].includes(m)) expect(o.length).toBe([0, 1, 2, 3].filter(i => m >> i & 1).length); expect(g.joined).toBe(true); }
    for (let r = 0; r < 4; r++) expect(gravel(() => false, 0, 0, r)).toEqual({ id: 'path-gravel', r, joined: false });
  });
});
describe('空地上的樹', () => {
  it('扭蛋機放在主島任何地方、轉任何方向，正面都沒有樹', () => {
    const areas = ['front', 'shop', 'onsen', 'shrine', 'port'] as Save['areas']; let bad = 0, near = 0;
    for (const open of [areas.slice(0, 1), areas]) for (let x = 0; x < 20; x++) for (let z = -12; z < 16; z++) for (let r = 0; r < 4; r++) {
      const g = { k: 1, id: 'gacha', isle: 0, x, z, r, p: 0 }, s = { ...base, areas: open, bld: [], dec: [g] } as Save, [cx, cz] = center(g, 'd'), l = wild(s, 0);
      for (const t of l) { if (hides(t, cx, cz, r * Math.PI / 2)) bad++; if (l.some(q => q !== t && Math.hypot(q.x - t.x, q.z - t.z) < 1.24)) near++; }
    }
    expect([bad, near]).toEqual([0, 0]);
  });
  it('蓋房子、鋪路和擺東西之後，樹會搬到旁邊，不會變少', () => {
    const path = [[1, 3], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [5, 4]].map(([x, z], i) => ({ k: 30 + i, id: 'path-stone', isle: 0, x, z, r: 0, p: 0 }));
    const s = { ...base, areas: ['front'], bld: [bld(10, 'station', 3, 0), bld(11, 'machiya', 0, 0)], dec: [...base.dec.slice(1), { k: 12, id: 'gacha', isle: 0, x: 1, z: 5, r: 0, p: 0 }, { k: 13, id: 'flowerbed', isle: 0, x: 3, z: 3, r: 0, p: 0 }, ...path] } as Save;
    const kinds = (x: Save) => wild(x, 0).map(t => t.k + t.id).sort(); expect(kinds(s)).toEqual(kinds({ ...base, dec: [] })); expect(wild(s, 0).filter(t => /sakura|shidare/.test(t.id))).toHaveLength(4);
  });
  it('玩家搬過的樹留在原地；別人不能佔同一格，後來蓋了東西才讓開', () => {
    const c = { now: T0, rng: () => .5 }, act = (s: Save, t: any) => applyAction(s, t, c).s, at = (s: Save, k: string) => wild(s, 0).find(t => t.k === k)!; let s = act(base, { t: 'tree', id: 'front:0', x: 4, z: 4 });
    expect([at(s, 'front:0').x, at(s, 'front:0').z]).toEqual([4.5, 4.5]); expect(() => act(s, { t: 'tree', id: 'front:1', x: 4, z: 4 })).toThrow('放不下'); expect(() => act(s, { t: 'tree', id: 'front:1', x: 0, z: 0 })).toThrow('放不下'); expect(() => act(s, { t: 'tree', id: 'front:1', x: 12, z: 4 })).toThrow('放不下');
    for (const id of ['shop:0', 'i1:0', '__proto__', 'front:99', 'front:0x']) expect(() => act(s, { t: 'tree', id, x: 5, z: 5 })).toThrow('找不到');
    for (const t of wild(base, 0)) if (t.k !== 'front:0') expect(at(s, t.k)).toEqual(t);
    expect((visitView(s) as any).trees).toEqual({ 'front:0': [4, 4] }); expect(importSave({ ...s, trees: { ...s.trees, bad: [1, 1], 'front:2': ['x', 1] } }, T0).trees).toEqual({ 'front:0': [4, 4] });
    const b = { ...s, bld: [bld(10, 'station', 3, 3)] } as Save; expect([at(b, 'front:0').x, at(b, 'front:0').z]).not.toEqual([4.5, 4.5]); s = act(s, { t: 'tree', id: 'front:0', x: null, z: null }); expect(at(s, 'front:0')).toEqual(at(base, 'front:0'));
  });
  it('樹可以收進倉庫，再種回任何一座島', () => {
    const c = { now: T0, rng: () => .5 }, act = (s: Save, t: any) => applyAction(s, t, c).s, two = { ...base, isles: [...base.isles, { theme: 'bamboo', seed: 3, name: '竹', q: 0, acc: false, ev: [], lit: false, at: T0 }] } as Save, n0 = wild(two, 0).length, n1 = wild(two, 1).length, id = wild(two, 0)[0].id;
    let s = act(two, { t: 'tree', id: 'front:0', x: null, z: null, store: true }); expect(stored(s).map(t => [t.k, t.id])).toEqual([['front:0', id]]); expect(wild(s, 0)).toEqual(wild(two, 0).filter(t => t.k !== 'front:0'));
    expect(importSave(s, T0).trees).toEqual({ 'front:0': 0 }); expect(wild(visitView(s) as any, 0)).toHaveLength(n0 - 1);
    let spot: [number, number] | null = null; for (let x = 0; x < 12 && !spot; x++) for (let z = 0; z < 12 && !spot; z++) try { s = act(s, { t: 'tree', id: 'front:0', x, z, isle: 1 }); if (wild(s, 1).some(t => t.k === 'front:0' && t.x === x + .5 && t.z === z + .5)) spot = [x, z]; } catch { /* 有東西 */ }
    expect(spot).toBeTruthy(); expect(stored(s)).toEqual([]); expect(wild(s, 0)).toHaveLength(n0 - 1); expect(wild(s, 1)).toHaveLength(n1 + 1); expect(importSave(s, T0).trees).toEqual({ 'front:0': [...spot!, 1] }); expect(importSave({ ...s, trees: { 'front:0': [1, 1, 9] } }, T0).trees).toEqual({});
    expect(() => act(s, { t: 'tree', id: 'front:1', x: spot![0], z: spot![1], isle: 1 })).toThrow('放不下'); expect(() => act(s, { t: 'tree', id: 'front:1', x: 1, z: 1, isle: 7 })).toThrow();
    s = act(s, { t: 'tree', id: 'front:0', x: null, z: null }); expect(wild(s, 0)).toEqual(wild(two, 0));
  });
  it('剛拿到扭蛋機時，擋到的樹會換位置而不是消失，也不擋房子正面', () => {
    const s = { ...base, areas: ['front'], bld: [bld(10, 'station', 2, 0), bld(11, 'machiya', 0, 3)], dec: [...base.dec, { k: 12, id: 'gacha', isle: 0, x: 2, z: 5, r: 0, p: 0 }] } as Save;
    const l = wild(s, 0), m = l.filter(t => t.id === 'maple'); expect(m.length).toBe(1); expect(hides(m[0], 2.5, 5.5, 0)).toBe(false);
    for (const b of s.bld) { const [x, z] = center(b, 'b'); expect(hides(m[0], x, z, b.r * Math.PI / 2)).toBe(false); }
    expect(wild({ ...s, dec: base.dec } as Save, 0).length).toBe(l.length);
  });
});
