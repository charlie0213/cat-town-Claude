// Made by Claude — 列車時刻、折扣、活動、車票，以及舊存檔換成新規則
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { DECOR, DECORS, GIFTS, MEDIUM, SMALL } from '../src/data/decor';
import { EVENTS, STAY, TRAINS, WAIT, costOf, timetable, trainNow } from '../src/data/trains';
import { applyAction, importSave } from '../src/engine/rules';
import { Save, newSave } from '../src/engine/state';
import { handle } from '../backend/core';
import { stored, wild } from '../src/world/wild';
import { Game } from './sim';

const at = (h: number, m = 0, d = 24) => Date.UTC(2026, 11, d, h - 8, m), rng = () => .5;
const town = (now = at(12)): Save => { const s = newSave(now, 1); s.areas = ['front', 'shop']; s.bld.push({ k: 9, id: 'station', isle: 0, x: 3, z: 0, r: 0, lv: 1, need: 0, got: 0, t: now }); s.coins = 9999; s.day.d = 1e6; return s; };
const act = (s: Save, t: any, now: number) => applyAction(s, t, { now, rng });
/** 12/26 是週六：10 班車的到站時間 */
const RUN = Array.from({ length: 10 }, (_, i) => i % 2 ? at(19, 0, 30 + (i >> 1) * 7) : at(15, 0, 26 + (i >> 1) * 7)), M = 60000, S0 = RUN[0];
describe('列車', () => {
  it('每週只有兩班：週三 19 點、週六 15 點，各停 2 小時，五款輪流；沒有車站就沒有列車', () => {
    const s = town(), seen = new Set<string>(); for (const t0 of RUN) { expect(trainNow(s, t0 - 1)).toBeNull(); const t = trainNow(s, t0)!; expect(t.at).toBe(t0); seen.add(t.id); expect(trainNow(s, t0 + 119 * M)!.n).toBe(t.n); expect(trainNow(s, t0 + STAY)).toBeNull(); }
    expect(seen.size).toBe(5); expect(trainNow({ ...s, bld: [] }, S0 + M)).toBeNull(); expect(timetable(at(12), 480, 10).map(t => t.at)).toEqual(RUN); /* 一整週裡，有折扣的時間不到 3% */ let on = 0; for (let h = 0; h < 7 * 24; h++) if (trainNow(s, S0 - 36e5 + h * 36e5)) on++; expect(on).toBe(4);
    for (const tz of [-600, 0, 540]) { const d = new Date(timetable(at(12, 0, 25), tz, 1)[0].at + tz * M); expect([d.getUTCDay(), d.getUTCHours()]).toEqual([6, 15]); }
  });
  it('主打與限定品半價、其他八折；開走後恢復原價，限定品買不到', () => {
    const s = town(); for (const t0 of RUN) { const now = t0 + 5 * M, T = TRAINS.find(t => t.id === trainNow(s, now)!.id)!; for (const d of DECORS) { const c = costOf(s, d.id, now); if (d.train && d.train !== T.id) expect(c).toBeNull(); else expect(c).toBe(Math.round(d.price * (d.train || T.hot.includes(d.cat) ? .5 : .8))); } }
    expect(costOf(s, 'sakura', at(12))).toBe(DECOR.sakura.price); expect(costOf(s, 'wisteria', at(12))).toBeNull();
    const now = S0 + 5 * M, c = costOf(s, 'sakura', now)!, a = act(s, { t: 'decor', id: 'sakura', isle: 0, x: 0, z: 3, r: 0 }, now); expect(a.s.coins).toBe(9999 - c); /* 打折買的，復原只退打折後的錢；收起則進倉庫，列車走了也能免費再放 */ expect(act(a.s, { t: 'undecor', k: a.r.k, undo: true }, S0 + 5 * 36e5).s.coins).toBe(9999); const w = act(a.s, { t: 'undecor', k: a.r.k }, S0 + 5 * 36e5).s; expect([w.coins, w.inv.sakura]).toEqual([9999 - c, 1]); expect(act(w, { t: 'decor', id: 'sakura', isle: 0, x: 0, z: 3, r: 0 }, S0 + 5 * 36e5).s.coins).toBe(9999 - c);
    expect(act(s, { t: 'decor', id: 'sakura', isle: 0, x: 0, z: 3, r: 0 }, S0 + STAY + M).s.coins).toBe(9999 - c); expect(act(s, { t: 'decor', id: 'sakura', isle: 0, x: 0, z: 3, r: 0 }, S0 + STAY + 2 * M).s.coins).toBe(9999 - DECOR.sakura.price); expect(() => act(s, { t: 'decor', id: 'wisteria', isle: 0, x: 0, z: 3, r: 0 }, at(12))).toThrow('限定');
  });
  it('專心時錯過的列車會多等 15 分鐘；太短的專注不算', () => {
    let s = act(town(), { t: 'focus', id: 'a', min: 60, target: null, subject: '', cat: null }, S0 + 70 * M).s; const e = S0 + 130 * M, r = act(s, { t: 'focusEnd', id: 'a' }, e); expect(r.r.wait).toBe(true); const T = trainNow(r.s, e)!; expect(T.end).toBe(e + WAIT); expect(T.id).toBe(trainNow(s, S0)!.id); expect(trainNow(r.s, e + WAIT)).toBeNull();
    s = act(town(), { t: 'focus', id: 'b', min: 10, target: null, subject: '', cat: null }, at(11)).s; expect(act(s, { t: 'focusEnd', id: 'b' }, at(11, 10)).r.wait).toBe(false); expect(STAY).toBeGreaterThan(WAIT);
  });
  it('活動要照順序、每班一次；第一張車票送限定品，每五張送扭蛋券', () => {
    let s = town(), n = 0; const tix0 = s.tix; for (const t0 of RUN.slice(0, 5)) { const now = t0 + 9 * M, T = trainNow(s, now)!; expect(() => act(s, { t: 'rail', n: T.n, e: 'fest' }, now)).toThrow('前面'); expect(() => act(s, { t: 'rail', n: T.n + 1, e: 'hello' }, now)).toThrow('開走'); let last: any; for (const e of EVENTS) { const o = act(s, { t: 'rail', n: T.n, e }, now); s = o.s; last = o.r; } expect(last.ticket).toBe(T.id); expect(last.decor).toEqual({ [TRAINS.find(t => t.id === T.id)!.gift]: 1 }); expect(act(s, { t: 'rail', n: T.n, e: 'fest' }, now).r).toEqual({ again: true }); n++; }
    expect(Object.values(s.rail!.tix)).toEqual([1, 1, 1, 1, 1]); expect(s.tix).toBe(tix0 + 1); expect(() => act(s, { t: 'rail', n: 0, e: 'hello' }, at(12))).toThrow('開走');
  });
  it('贈禮不會送樹苗或限定品；每件商品與每節車都有模型', () => { for (const d of [...SMALL, ...MEDIUM, ...GIFTS]) { expect(d.train).toBeUndefined(); expect(d.tags).not.toContain('tree'); } const has = (id: string) => fs.existsSync(`public/models/town/${id}-Claude.glb`); for (const d of DECORS) expect(has(d.id), d.id).toBe(true); for (const t of TRAINS) { for (const c of t.cars) expect(has(c[0]), c[0]).toBe(true); for (const m of [t.stall, t.play.from, t.play.to]) if (m) expect(has(m), m).toBe(true); expect(DECOR[t.gift].train).toBe(t.id); } });
});
describe('換成新規則', () => {
  const old = () => { const g = new Game(3); for (let i = 0; i < 8; i++) g.main(); const s = structuredClone(g.s); delete s.rv; s.trees = { 'front:0': 0 }; return s; };
  it('空地不再長樹；搬過和收起來的樹留下，其餘進度不變', () => {
    const s = old(); let spot: number[] | null = null; for (let x = 0; x < 8 && !spot; x++) for (let z = 0; z < 8 && !spot; z++) try { s.trees = act(s, { t: 'tree', id: 'front:1', x, z }, at(12)).s.trees; spot = [x, z]; } catch { /* 有東西 */ } expect(spot).toBeTruthy(); const l = wild(s, 0), id0 = stored(s)[0].id, id1 = l.find(t => t.k === 'front:1')!.id; expect(l.length).toBeGreaterThan(5);
    const o = applyAction(s, { t: 'tut', id: 'x' }, { now: at(12), rng, up: true }).s; expect(o.rv).toBe(2); expect(wild(o, 0)).toEqual([]); expect(o.inv[id0]).toBe((s.inv[id0] ?? 0) + 1); expect(o.dec.some(d => d.id === id1 && d.x === spot![0] && d.z === spot![1] && !d.p)).toBe(true); expect([o.coins, o.bld, o.cats, o.main]).toEqual([s.coins, s.bld, s.cats, s.main]);
    const twice = applyAction(o, { t: 'tut', id: 'y' }, { now: at(12), rng, up: true }).s; expect(twice.dec).toEqual(o.dec); expect(twice.inv).toEqual(o.inv);
  });
  it('後端還沒更新時，網頁照舊價格走，也不會自己換規則', () => { const s = old(), o = act(s, { t: 'tut', id: 'x' }, S0 + 5 * M).s; expect(o.rv).toBeUndefined(); expect(costOf(o, 'sakura', S0 + 5 * M)).toBe(220); expect(costOf(o, 'tree-ginkgo', S0 + 5 * M)).toBeNull(); expect(() => act(o, { t: 'rail', n: trainNow(o, S0 + 5 * M)!.n, e: 'hello' }, S0 + 5 * M)).toThrow('開走'); });
  it('舊存檔一打開遊戲就換好：看到的價格就是要付的價格；撞到別台存檔時先照舊', async () => {
    let row: any = { data: old(), ver: 1 }, busy = false; const env: any = { now: () => at(12), rng, remove: async () => { }, rpc: async (f: string, a: any) => f === 'game_load' ? row : busy ? null : (row = { data: a.p_data, ver: row.ver + 1 }).ver };
    busy = true; const x = await handle(env, 'u', { op: 'load' }); expect(x.save.rv).toBeUndefined(); expect(x.ver).toBe(1); busy = false; const r = await handle(env, 'u', { op: 'load' }); expect([r.save.rv, r.ver]).toEqual([2, 2]); expect(costOf(r.save, 'sakura', at(12))).toBe(DECOR.sakura.price); expect((await handle(env, 'u', { op: 'load' })).ver).toBe(2);
  });
  it('雲端會自動把舊存檔換成新規則', async () => { let row: any = { data: old(), ver: 1 }; const env: any = { now: () => at(12), rng, remove: async () => { }, rpc: async (f: string, a: any) => f === 'game_load' ? row : (row = { data: a.p_data, ver: row.ver + 1 }).ver }; const r = await handle(env, 'u', { op: 'act', items: [{ a: '1', t: { t: 'play' } }] }); expect(r.save.rv).toBe(2); expect(r.save.trees).toBeUndefined(); });
  it('匯入時不接受把列車留到很久以後', () => { const s = town(); s.rail = { n: 0, ev: [], tix: {}, hold: { n: 1, end: at(12) + 9e9 } }; expect(importSave(s, at(12)).rail!.hold).toBeUndefined(); });
});
