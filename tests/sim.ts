// Made by Claude — 自動玩家：照規則玩完整個流程，供測試與產生示範進度
import { expect } from 'vitest';
import { BUILDING } from '../src/data/buildings';
import { CATS } from '../src/data/cats';
import { DECORS } from '../src/data/decor';
import { Goal } from '../src/data/quests';
import { rngOf } from '../src/data/islands';
import { Act, applyAction } from '../src/engine/rules';
import { Save, autoSpot, center, isleProg, isleQuest, mainProg, mainQuest, newSave } from '../src/engine/state';

export const T0 = Date.UTC(2026, 11, 24, 2);
export class Game {
  s: Save; now = T0; rng: () => number; n = 0; constructor(seed = 1, now = T0) { this.now = now; this.rng = rngOf(seed); this.s = newSave(this.now, seed); }
  do(a: Act) { const o = applyAction(this.s, a, { now: this.now, rng: this.rng }); this.s = o.s; return o.r; }
  focus(target: number | null, min: number, cat: string | null = null) { const id = 'f' + this.n++; this.do({ t: 'focus', id, min, target, subject: '數學', cat }); this.now += min * 60000; return this.do({ t: 'focusEnd', id }).report; }
  build(id: string, isle = 0, area?: any) { const p = autoSpot(this.s, isle, 'b', id, { area }); expect(p, '沒有空位放 ' + id).toBeTruthy(); const { k } = this.do({ t: 'build', id, isle, ...p! }); let guard = 0; while (this.s.bld.find(b => b.k === k)!.need) { const b = this.s.bld.find(b => b.k === k)!; this.focus(k, b.need === 1 ? 1 : Math.max(10, Math.min(120, b.need - b.got))); if (guard++ > 30) throw new Error('卡住'); } return k; }
  place(id: string, isle = 0, o: any = {}) { const p = autoSpot(this.s, isle, 'd', id, o); expect(p, '沒有空位放 ' + id).toBeTruthy(); return this.do({ t: 'decor', id, isle, ...p! }); }
  road(from: string, to: string) { // 用寬度搜尋鋪一條路
    const A = this.s.bld.find(b => b.id === from)!, B = this.s.bld.find(b => b.id === to && b.lv > 0)!; const near = (b: any, x: number, z: number) => { const w = b.r % 2 ? BUILDING[b.id].d : BUILDING[b.id].w, d = b.r % 2 ? BUILDING[b.id].w : BUILDING[b.id].d; return (x >= b.x && x < b.x + w && (z === b.z - 1 || z === b.z + d)) || (z >= b.z && z < b.z + d && (x === b.x - 1 || x === b.x + w)); };
    const free = (x: number, z: number) => { try { applyAction(this.s, { t: 'decor', id: 'path-stone', isle: 0, x, z, r: 0 }, { now: this.now, rng: this.rng }); return true; } catch { return false; } }; const q: [number, number, string][] = [], prev = new Map<string, string | null>(); for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) if (near(A, x, z) && free(x, z)) { q.push([x, z, x + ',' + z]); prev.set(x + ',' + z, null); }
    while (q.length) { const [x, z, k] = q.shift()!; if (near(B, x, z)) { let c: string | null = k; let n = 0; while (c) { const [a, b] = c.split(',').map(Number); this.do({ t: 'decor', id: 'path-stone', isle: 0, x: a, z: b, r: 0 }); c = prev.get(c)!; n++; } return n; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, K = X + ',' + Z; if (prev.has(K) || !free(X, Z)) continue; prev.set(K, k); q.push([X, Z, K]); } } throw new Error('沒有路可以鋪');
  }
  solve(g: Goal, isle = 0) {
    if (g.t === 'build') { const area = isle ? undefined : mainQuest(this.s)?.area; while (this.s.bld.filter(b => b.id === g.b && b.lv > 0 && (!isle || b.isle === isle)).length < g.n) this.build(g.b, isle, area); }
    else if (g.t === 'decor') { const nb = g.near ? this.s.bld.find(b => b.id === g.near && b.isle === isle)! : null; let guard = 0; const ok = () => (isle ? isleProg(this.s, isle) : mainProg(this.s)).filter(p => !p.ok).length === 0; while (!ok()) { const id = Object.keys(this.s.inv).find(k => DECORS.find(d => d.id === k)?.tags.includes(g.tag)); expect(id, '缺少免費提供的 ' + g.tag).toBeTruthy(); const near = nb ? [...center(nb, 'b'), 4] as [number, number, number] : undefined; this.place(id!, isle, { area: g.area, near }); if (guard++ > 20) throw new Error('放不完'); } }
    else if (g.t === 'path') this.road(g.from, g.to);
    else if (g.e === 'collect') this.do({ t: 'collect', k: 'all' }); else if (g.e === 'festival') this.do({ t: 'festival', s: 'summer' });
    else { const keys = g.e === 'wish' || g.e === 'gift' ? CATS.slice(0, 5).map(c => c.id) : Array.from({ length: g.n }, (_, i) => 'x' + i); for (const k of keys.slice(0, g.n)) this.do({ t: 'ev', e: g.e, key: k, isle }); }
  }
  main() { const q = mainQuest(this.s)!; this.do({ t: 'accept' }); for (const g of q.goals) this.solve(g); expect(mainProg(this.s).every(p => p.ok), q.id + JSON.stringify(mainProg(this.s))).toBe(true); return this.do({ t: 'claim' }); }
  chapter() { while (mainQuest(this.s)) this.main(); return this; }
  isle() { const r = this.do({ t: 'discover' }), i = r.isle as number; while (isleQuest(this.s, i)) { const q = isleQuest(this.s, i)!; this.do({ t: 'accept', isle: i }); for (const g of q.goals) this.solve(g, i); this.do({ t: 'claim', isle: i }); } return i; }
}
