// Made by Claude — 扭蛋規則：機率、保底、不重複、收集完等級後的比例分配
import { CATS, POOL, Tier } from '../data/cats';
import { DECORS } from '../data/decor';
export const RATES: Record<'common' | 'rare' | 'special' | 'hidden', number> = { common: 60, rare: 28, special: 10, hidden: 2 };
export const GACHA_COST = 100, PITY_SPECIAL = 10, PITY_HIDDEN = 30;
export type PTier = keyof typeof RATES;
export interface Pity { n: number; sp: number; hi: number }
export interface Drawn { kind: 'cat' | 'shiny' | 'decor'; id: string; tier: Tier | 'gift' }
const ORDER: PTier[] = ['common', 'rare', 'special', 'hidden'];
/** 目前實際機率（收集完的等級按比例分給其餘等級；保底觸發時也會反映） */
export function odds(left: Record<PTier, number>, p: Pity): Record<PTier, number> {
  const o = { common: 0, rare: 0, special: 0, hidden: 0 } as Record<PTier, number>; if (p.hi >= PITY_HIDDEN - 1 && left.hidden) { o.hidden = 100; return o; }
  const pool = p.sp >= PITY_SPECIAL - 1 && (left.special || left.hidden) ? (['special', 'hidden'] as PTier[]) : ORDER; const sum = pool.reduce((a, t) => a + (left[t] ? RATES[t] : 0), 0); if (sum) for (const t of pool) if (left[t]) o[t] = RATES[t] / sum * 100; return o;
}
/** 抽一次。owned：已有的一般貓；shiny：已有的閃亮版。會更新保底計數 */
export function draw(owned: Set<string>, shiny: Set<string>, p: Pity, rng: () => number): Drawn {
  let kind: 'cat' | 'shiny' = 'cat', rest = POOL.filter(c => !owned.has(c.id)); if (!rest.length) { kind = 'shiny'; rest = POOL.filter(c => !shiny.has(c.id)); } p.n++; if (!rest.length) return { kind: 'decor', id: DECORS[Math.floor(rng() * DECORS.length)].id, tier: 'gift' };
  const left = { common: 0, rare: 0, special: 0, hidden: 0 } as Record<PTier, number>; for (const c of rest) left[c.tier as PTier]++; const o = odds(left, p); let v = rng() * 100, tier: PTier = ORDER.filter(t => o[t] > 0).at(-1)!; for (const t of ORDER) { if (!o[t]) continue; if (v < o[t]) { tier = t; break; } v -= o[t]; }
  if (tier === 'hidden') { p.sp = 0; p.hi = 0; } else { p.hi++; p.sp = tier === 'special' ? 0 : p.sp + 1; } const c = rest.filter(x => x.tier === tier); return { kind, id: c[Math.floor(rng() * c.length)].id, tier };
}
export const leftBy = (owned: Set<string>) => { const l = { common: 0, rare: 0, special: 0, hidden: 0 } as Record<PTier, number>; for (const c of CATS) if (c.tier !== 'main' && !owned.has(c.id)) l[c.tier as PTier]++; return l; };
