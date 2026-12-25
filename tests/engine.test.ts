// Made by Claude — 規則引擎測試：主線不卡關、專注計時、扭蛋機率與保底、無限浮島
import { describe, expect, it } from 'vitest';
import { BUILDING, BUILDINGS, buildMinutes } from '../src/data/buildings';
import { SHRINES, lockedShrines } from '../src/data/shrines';
import { CATS, POOL } from '../src/data/cats';
import { DECORS, OLD_PRICE } from '../src/data/decor';
import { MAIN, SIDES } from '../src/data/quests';
import { THEMES, isleSpec, scenery } from '../src/data/islands';
import { WEARS } from '../src/data/wears';
import { PITY_HIDDEN, PITY_SPECIAL, Pity, RATES, draw, odds } from '../src/engine/gacha';
import { Act, applyAction, applyOnce, importSave, visitView } from '../src/engine/rules';
import { Goal } from '../src/data/quests';
import { Save, autoSpot, center, isleProg, isleQuest, levelOf, mainProg, mainQuest, newSave, shopLeft, sideDef, sideProg, activeCats } from '../src/engine/state';
import { rngOf } from '../src/data/islands';

import { Game, T0 } from './sim';

describe('主線第一章', () => {
  it('只靠任務提供的資源就能完成，不需抽獎、不需額外金幣', () => {
    const g = new Game(7); g.chapter(); expect(g.s.chapter).toBe(true); expect(g.s.lit).toEqual(['front', 'shop', 'onsen', 'shrine', 'port']); for (const id of ['orange', 'grey', 'white', 'calico', 'black']) expect(g.s.cats[id]).toBeTruthy(); expect(Object.keys(g.s.cats)).toHaveLength(5); expect(g.s.gacha.n).toBe(0); expect(g.s.gacha.on).toBe(true); expect(g.s.tix).toBeGreaterThan(0);
  });
  it('主線施工時間符合設定範圍', () => { const m = (id: string) => BUILDING[id].minutes; expect(m('station')).toBe(1); expect(m('machiya')).toBeGreaterThanOrEqual(10); expect(m('machiya')).toBeLessThanOrEqual(25); for (const i of ['taiyaki', 'fishstall', 'bookshop']) { expect(m(i)).toBeGreaterThanOrEqual(25); expect(m(i)).toBeLessThanOrEqual(50); } for (const i of ['sento', 'teahouse', 'shrine']) { expect(m(i)).toBeGreaterThanOrEqual(50); expect(m(i)).toBeLessThanOrEqual(100); } for (const i of ['pier', 'lighthouse']) { expect(m(i)).toBeGreaterThanOrEqual(100); expect(m(i)).toBeLessThanOrEqual(200); } });
  it('沒有藍圖不能蓋；時間不足不會完工；分次累積會接續', () => {
    const g = new Game(3); expect(() => g.do({ t: 'build', id: 'station', x: 1, z: 1, r: 0, isle: 0 })).toThrow(/藍圖/); g.main(); g.main(); g.do({ t: 'accept' }); const p = autoSpot(g.s, 0, 'b', 'machiya')!; const { k } = g.do({ t: 'build', id: 'machiya', isle: 0, ...p }); const id = 'half'; g.do({ t: 'focus', id, min: 10, target: k, subject: '', cat: null }); g.now += 4.5 * 60000; const r = g.do({ t: 'focusEnd', id }).report; expect(r.min).toBe(4); expect(r.full).toBe(false); expect(r.bonusC).toBe(0); const b = () => g.s.bld.find(x => x.k === k)!; expect(b().lv).toBe(0); expect(b().got).toBe(4); const r2 = g.focus(k, 10); expect(b().lv).toBe(1); expect(r2.extra).toBe(4); expect(r2.done).toBe(true); expect(() => g.do({ t: 'claim' })).toThrow();
  });
  it('已達成條件的任務接下後直接算完成；主要建築移動與收納不影響任務', () => { const g = new Game(5); g.main(); g.main(); g.main(); const st = g.s.bld.find(b => b.id === 'machiya')!; g.do({ t: 'store', k: st.k }); expect(g.s.bld.filter(b => b.id === 'machiya')).toHaveLength(2); const p = autoSpot(g.s, 0, 'b', 'machiya')!; g.do({ t: 'move', k: st.k, ...p }); expect(g.s.bld.find(b => b.k === st.k)!.st).toBe(false); g.main(); g.do({ t: 'accept' }); g.solve(mainQuest(g.s)!.goals[0]); expect(mainProg(g.s)[0].ok).toBe(true); });
  it('多組亂數下都能走完，土地一定放得下', () => { for (let s = 20; s < 26; s++) expect(new Game(s).chapter().s.chapter).toBe(true); });
});

describe('專注計時', () => {
  it('使用伺服器時間；重複開始與重複領取只算一次', () => {
    const g = new Game(9); g.main(); const st = g.do({ t: 'accept' }); void st; const c = (n: number) => ({ now: T0 + n, rng: g.rng }); let s = g.s; let o = applyOnce(s, 'a1', { t: 'focus', id: 'F', min: 25, target: null, subject: '英文', cat: null }, c(0)); s = o.s; const dup = applyOnce(s, 'a1', { t: 'focus', id: 'F', min: 25, target: null, subject: '英文', cat: null }, c(5)); expect(dup.dup).toBe(true); expect(() => applyAction(s, { t: 'focus', id: 'G', min: 25, target: null, subject: '', cat: null }, c(9))).toThrow(/已經有/);
    const c0 = s.coins, m0 = s.mats; o = applyOnce(s, 'a2', { t: 'focusEnd', id: 'F' }, c(3 * 3600000)); s = o.s; expect(o.r.report.min).toBe(25); const lv = o.r.report.lvUp; expect(lv).toBe(2); expect(s.coins - c0).toBe(50 + 5 + 24); expect(s.mats - m0).toBe(25 + 25 + 3 + 14); const again = applyOnce(s, 'a2', { t: 'focusEnd', id: 'F' }, c(4 * 3600000)); expect(again.dup).toBe(true); expect(() => applyAction(s, { t: 'focusEnd', id: 'F' }, c(4 * 3600000))).toThrow(); expect(s.stats['2026-12-24']['英文']).toBe(25);
  });
  it('長度限制 10～120 分鐘，1 分鐘只給教學', () => { const g = new Game(2); for (const m of [1, 5, 121, NaN]) expect(() => g.do({ t: 'focus', id: 'x', min: m, target: null, subject: '', cat: null })).toThrow(); });
});

describe('扭蛋', () => {
  it('公開機率加總為 100%，數量符合 16/12/8/4', () => { expect(Object.values(RATES).reduce((a, b) => a + b)).toBe(100); const c = (t: string) => POOL.filter(x => x.tier === t).length; expect([c('common'), c('rare'), c('special'), c('hidden')]).toEqual([16, 12, 8, 4]); expect(CATS).toHaveLength(45); });
  it('模擬 20 萬次：基礎機率接近公開值（不計保底）', () => { const r = rngOf(42), n = { common: 0, rare: 0, special: 0, hidden: 0 } as any; const N = 200000; for (let i = 0; i < N; i++) n[draw(new Set(), new Set(), { n: 0, sp: 0, hi: 0 }, r).tier]++; for (const t of Object.keys(RATES)) expect(Math.abs(n[t] / N * 100 - (RATES as any)[t])).toBeLessThan(.4); });
  it('模擬 12 萬次連抽：保底永遠成立', () => { const r = rngOf(99); const p: Pity = { n: 0, sp: 0, hi: 0 }; let a = 0, b = 0, maxA = 0, maxB = 0, hid = 0; for (let i = 0; i < 120000; i++) { const t = draw(new Set(), new Set(), p, r).tier; a = t === 'special' || t === 'hidden' ? 0 : a + 1; b = t === 'hidden' ? 0 : b + 1; if (t === 'hidden') hid++; maxA = Math.max(maxA, a); maxB = Math.max(maxB, b); } expect(maxA).toBe(PITY_SPECIAL - 1); expect(maxB).toBe(PITY_HIDDEN - 1); expect(hid / 120000).toBeGreaterThan(.02); });
  it('兩種保底同時觸發時隱藏優先，抽到隱藏後兩種都重置', () => { const p: Pity = { n: 0, sp: 9, hi: 29 }; expect(draw(new Set(), new Set(), p, () => .5).tier).toBe('hidden'); expect(p.sp).toBe(0); expect(p.hi).toBe(0); const q: Pity = { n: 0, sp: 9, hi: 3 }; expect(['special', 'hidden']).toContain(draw(new Set(), new Set(), q, () => .3).tier); });
  it('某等級收集完，機率按比例分給其餘；保底對應的貓都有時略過', () => { const o = odds({ common: 0, rare: 3, special: 1, hidden: 1 }, { n: 0, sp: 0, hi: 0 }); expect(o.common).toBe(0); expect(o.rare).toBeCloseTo(70); expect(o.special).toBeCloseTo(25); expect(o.hidden).toBeCloseTo(5); const z = odds({ common: 5, rare: 5, special: 0, hidden: 0 }, { n: 0, sp: 9, hi: 29 }); expect(z.common + z.rare).toBeCloseTo(100); });
  it('300 輪完整收集：40 隻不重複 → 40 隻閃亮版不重複 → 裝飾', () => { const r = rngOf(5); for (let k = 0; k < 300; k++) { const own = new Set<string>(), sh = new Set<string>(), p: Pity = { n: 0, sp: 0, hi: 0 }; for (let i = 0; i < 40; i++) { const d = draw(own, sh, p, r); expect(d.kind).toBe('cat'); expect(own.has(d.id)).toBe(false); own.add(d.id); } for (let i = 0; i < 40; i++) { const d = draw(own, sh, p, r); expect(d.kind).toBe('shiny'); expect(sh.has(d.id)).toBe(false); sh.add(d.id); } expect(draw(own, sh, p, r).kind).toBe('decor'); } });
  it('主線貓不影響保底計數；重送同一抽不會重複扣款', () => { const g = new Game(8); for (let i = 0; i < 5; i++) g.main(); const before = { ...g.s.gacha }; g.main(); expect(g.s.cats.orange).toBeTruthy(); expect(g.s.gacha).toEqual(before); g.s.tix = 0; g.s.coins = 250; const c = { now: g.now, rng: g.rng }; const a = applyOnce(g.s, 'd1', { t: 'gacha' }, c), b = applyOnce(a.s, 'd1', { t: 'gacha' }, c); expect(a.s.coins).toBe(150); expect(b.s.coins).toBe(150); expect(b.r.draw.id).toBe(a.r.draw.id); expect(a.s.pend.some(x => x.id === a.r.draw.id)).toBe(true); });
});

describe('貓咪、支線與店鋪', () => {
  it('45 隻貓都有小任務與專屬配件，完成後取得', () => {
    expect(new Set(CATS.map(c => c.acc.id)).size).toBe(45); const g = new Game(4); g.chapter(); for (let i = 0; i < 40; i++) { g.s.tix = 1; g.do({ t: 'gacha' }); } expect(Object.keys(g.s.cats)).toHaveLength(45); for (let i = 0; i < g.s.isles.length; i++) expect(activeCats(g.s, i).length).toBeLessThanOrEqual(20);
    for (const c of CATS) { expect(() => g.do({ t: 'catDone', cat: c.id })).toThrow(); if (c.quest.type === 'focus') g.focus(null, 15, c.id); else for (let i = 0; i < c.quest.n; i++) g.do({ t: 'catEv', cat: c.id, key: 'k' + i }); expect(g.do({ t: 'catDone', cat: c.id }).acc).toBe(c.acc.id); expect(g.s.cats[c.id].own).toBe(true); g.do({ t: 'wear', cat: c.id, slot: 'own', id: null }); expect(g.s.cats[c.id].own).toBe(false); g.do({ t: 'wear', cat: c.id, slot: 'own', id: 'own' }); expect(g.s.cats[c.id].own).toBe(true); }
  });
  it('支線至少 15 種，不連續重複，可更換', () => { expect(SIDES.length).toBeGreaterThanOrEqual(15); const g = new Game(12); for (let i = 0; i < 6; i++) g.main(); g.do({ t: 'play' }); let last = ''; for (let i = 0; i < 40; i++) { expect(g.s.side.length).toBeLessThanOrEqual(2); const q = g.s.side[0]; expect(q.t).not.toBe(last); last = q.t; g.do({ t: 'sideSwap', k: q.k }); } });
  it('支線可以完成並領獎', () => { const g = new Game(15); g.chapter(); g.place('windbell'); let done = 0; for (let i = 0; i < 60 && done < 25; i++) { const q = g.s.side[0], d = sideDef(q); g.do({ t: 'sideOn', k: q.k }); if (d.goal.t === 'decor') { for (const [id, n] of Object.entries(d.give!)) for (let k = 0; k < n; k++) { const p = autoSpot(g.s, 0, 'd', id); if (p) g.do({ t: 'decor', id, isle: 0, ...p }); } } else { const e = d.goal.e; for (let k = 0; k < d.goal.n; k++) { if (e === 'focus') g.focus(null, 10); else if (['feed', 'pet', 'hug', 'wand', 'photo'].includes(e)) g.do({ t: 'love', cat: Object.keys(g.s.cats)[k % 5], act: e as any }); else if (e === 'stroll') { g.do({ t: 'walk', cat: null }); g.do({ t: 'walk', cat: 'orange' }); } else if (e === 'wear') g.do({ t: 'wear', cat: 'orange', slot: 'neck', id: g.s.wears[0] }); else if (e === 'collect') { g.now += 3600000 * 30; g.do({ t: 'collect', k: 'all' }); } else if (e === 'buy') { g.s.coins += 5; g.do({ t: 'buy', k: g.s.bld.find(b => b.id === 'taiyaki')!.k }); } else g.do({ t: 'ev', e, key: e === 'letter' ? q.cat : 'z' + k }); } } expect(sideProg(g.s, g.s.side[0]).ok, d.id).toBe(true); g.do({ t: 'sideClaim', k: q.k }); done++; } expect(done).toBe(25); });
  it('店鋪離線營業有存放上限，每日合計最多 100 金幣', () => { const g = new Game(6); g.chapter(); g.now += 86400000 * 30; const a = g.do({ t: 'collect', k: 'all' }).coins; expect(a).toBeGreaterThan(20); expect(a).toBeLessThanOrEqual(100); let sum = a; for (let i = 0; i < 5; i++) { g.now += 3600000; sum += g.do({ t: 'collect', k: 'all' }).coins; } expect(sum).toBeLessThanOrEqual(200); expect(shopLeft(g.s, g.now)).toBeGreaterThanOrEqual(0); });
  it('裝飾全額退款；贈品收回倉庫，不能換成金幣', () => { const g = new Game(6); for (let i = 0; i < 5; i++) g.main(); g.now = Date.UTC(2026, 11, 24, 4); g.s.coins = 300; const c0 = g.s.coins, { k } = g.place('gas-lamp'); expect(g.s.coins).toBe(c0 - DECORS.find(d => d.id === 'gas-lamp')!.price); g.do({ t: 'undecor', k }); expect(g.s.coins).toBe(c0); const gift = g.s.dec.find(e => e.id === 'bush' && !e.p)!, n0 = g.s.inv.bush ?? 0; g.do({ t: 'undecor', k: gift.k }); expect(g.s.coins).toBe(c0); expect(g.s.inv.bush).toBe(n0 + 1); });
});

describe('無限建設', () => {
  it('40 座新島：都能完成、主題不連續重複、升級到 5 級', () => {
    const g = new Game(77); g.chapter(); let prev = ''; for (let i = 0; i < 40; i++) { const k = g.isle(); expect(g.s.isles[k].theme).not.toBe(prev); prev = g.s.isles[k].theme; expect(g.s.isles[k].lit).toBe(true); } expect(new Set(g.s.isles.map(i => i.theme)).size).toBe(8); g.s.mats = 5000; const b = g.s.bld.find(x => x.id === 'machiya')!.k; for (let l = 2; l <= 5; l++) { g.do({ t: 'upgrade', k: b }); const n = g.s.bld.find(x => x.k === b)!.need; expect(n).toBeLessThanOrEqual(200); while (g.s.bld.find(x => x.k === b)!.need) g.focus(b, 60); expect(g.s.bld.find(x => x.k === b)!.lv).toBe(l); } expect(() => g.do({ t: 'upgrade', k: b })).toThrow(/最高/); expect(levelOf(g.s.exp)).toBeGreaterThan(10); const p = autoSpot(g.s, 1, 'b', 'machiya'); expect(p).toBeTruthy(); g.do({ t: 'build', id: 'machiya', isle: 1, ...p! });
  });
  it('每種主題的景觀都保留中央空地', () => { for (const t of THEMES) for (let s = 1; s < 60; s++) { const c = scenery(t.id, s * 9973); expect(isleSpec(t.id, s * 9973).quests).toHaveLength(4); for (const x of c) for (let a = 0; a < x.w; a++) for (let b = 0; b < x.d; b++) { const X = x.x + a, Z = x.z + b; expect(X >= 2 && X < 10 && Z >= 2 && Z < 10).toBe(false); } } });
});

describe('神社與建造時間', () => {
  it('四座神社依序送來藍圖，每座只送一次，蓋好要靠專注', () => {
    const g = new Game(31), has = () => SHRINES.filter(d => g.s.bp[d.id]).map(d => d.id); expect(has()).toEqual([]); expect(lockedShrines(g.s)).toHaveLength(4); g.chapter(); expect(has()).toEqual(['inari', 'enmusubi']); g.isle(); expect(has()).toEqual(['inari', 'enmusubi', 'tenjin']); g.isle(); expect(has()).toEqual(['inari', 'enmusubi', 'tenjin', 'suijin']); expect(lockedShrines(g.s)).toHaveLength(0); expect(SHRINES.every(d => g.s.bp[d.id] === 1)).toBe(true);
    g.s.mats = 9999; const p = autoSpot(g.s, 1, 'b', 'inari')!; expect(p).toBeTruthy(); g.do({ t: 'build', id: 'inari', isle: 1, ...p }); const b = g.s.bld.find(x => x.id === 'inari')!; expect(b.lv).toBe(0); expect(b.need).toBe(BUILDING.inari.minutes); expect(g.s.bp.inari).toBeUndefined(); g.focus(b.k, 60); expect(g.s.bld.find(x => x.k === b.k)!.lv).toBe(0); g.focus(b.k, 60); expect(g.s.bld.find(x => x.k === b.k)!.lv).toBe(1); g.do({ t: 'collect', k: 'all' }); expect(g.s.bp.inari).toBeUndefined();
  });
  it('以前就點亮過浮島的存檔，下一個動作就會補上藍圖', () => { const g = new Game(32); g.chapter(); g.isle(); for (const d of SHRINES) delete g.s.bp[d.id]; g.do({ t: 'collect', k: 'all' }); expect(['inari', 'enmusubi', 'tenjin'].every(id => g.s.bp[id] === 1)).toBe(true); });
  it('越後期的建築蓋越久', () => { const line = ['station', 'machiya', 'taiyaki', 'fishstall', 'bookshop', 'sento', 'teahouse', 'shrine', 'pier', 'lighthouse', 'hotel'].map(id => BUILDING[id].minutes); for (let i = 1; i < line.length; i++) expect(line[i]).toBeGreaterThan(line[i - 1]); const S = SHRINES.map(d => BUILDING[d.id].minutes); expect(S).toEqual([...S].sort((a, b) => a - b)); for (const b of BUILDINGS.filter(b => b.theme)) { expect(b.minutes).toBeGreaterThan(BUILDING.lighthouse.minutes); expect(buildMinutes(b.id, 2)).toBe(b.minutes + 15); expect(buildMinutes(b.id, 40)).toBe(b.minutes + 90); } });
});
describe('資料與隱私', () => {
  it('參觀資料不含金幣、科目、專注紀錄', () => { const g = new Game(6); g.main(); g.do({ t: 'accept' }); g.focus(null, 25); const v = JSON.stringify(visitView(g.s)); for (const w of ['coins', 'stats', 'subject', '數學', 'focus', 'report', 'recent', 'exp"']) expect(v.includes(w), w).toBe(false); });
  it('匯入進度時，未來的開始時間會被修正', () => { const s = newSave(T0, 1); s.focus = { id: 'a', start: T0 + 1e9, dur: 25, target: null, subject: '', cat: null }; expect(importSave(s, T0).focus!.start).toBe(T0); expect(() => importSave({ v: 9 }, T0)).toThrow(); });
  it('裝飾要慢慢存：全部買齊原價約一百二十小時，一棵樹約四小時，道路與小物仍買得起', () => { const min = (p: number) => p / 2.2, P = (id: string) => DECORS.find(d => d.id === id)!.price, sum = DECORS.reduce((a, d) => a + d.price, 0); expect(min(sum) / 60).toBeGreaterThan(90); expect(min(sum) / 60).toBeLessThan(140); expect(min(P('sakura')) / 60).toBeGreaterThan(3.5); expect(min(P('path-stone'))).toBeLessThan(5); expect(min(P('pot'))).toBeLessThan(25); for (const d of DECORS) if (OLD_PRICE[d.id]) expect(d.price).toBeGreaterThanOrEqual(OLD_PRICE[d.id] * 2); });
  it('所有建築、裝飾、配件資料齊全', () => { expect(BUILDINGS.length).toBe(22); expect(DECORS.length).toBeGreaterThan(30); expect(WEARS.filter(w => !w.festival).length).toBeGreaterThanOrEqual(10); expect(MAIN).toHaveLength(25); });
});
