// Made by Claude — 空地上自然長出的樹：只是風景，不佔格子；在那裡蓋東西時會自動搬到旁邊，玩家也能自己換位子
import { AREAS, THEME_SIZE, ThemeId } from '../data/land';
import { scenery } from '../data/islands';
import { mul } from '../data/scenic';
import { Save, center, occupy, sizeOf, treeIsle } from '../engine/state';
export interface Wild { /** 固定編號，搬動後用它記位置 */ k: string; id: string; x: number; z: number; s: number; ry: number; /** 收在倉庫裡 */ off?: boolean }
/** 自然長出的樹叫什麼 */
export const TREE: Record<string, string> = { sakura: '櫻花樹', 'tree-sakura-b': '櫻花樹', 'tree-shidare': '垂枝櫻', maple: '楓樹', 'tree-maple-b': '楓樹', 'tree-ginkgo': '銀杏', pine: '松樹' };
/** 每個街區的樹種與數量：車站前以櫻花為主，神社有楓葉與銀杏 */
const KIND: Record<string, [string[], number]> = {
  front: [['sakura', 'tree-sakura-b', 'maple', 'tree-shidare'], 5], shop: [['sakura', 'tree-ginkgo', 'tree-sakura-b', 'maple', 'tree-ginkgo'], 7], onsen: [['maple', 'tree-maple-b', 'pine', 'sakura', 'tree-maple-b'], 8], shrine: [['tree-maple-b', 'tree-ginkgo', 'sakura', 'pine', 'maple', 'tree-shidare'], 7], port: [['sakura', 'pine', 'tree-sakura-b', 'maple', 'tree-shidare'], 8],
  bamboo: [['maple', 'tree-maple-b', 'sakura'], 3], rice: [['tree-ginkgo', 'maple', 'sakura'], 4], valley: [['maple', 'tree-maple-b', 'sakura', 'pine'], 5], market: [['sakura', 'tree-shidare', 'tree-sakura-b'], 3], snow: [['pine'], 2], flower: [['sakura', 'tree-shidare', 'tree-sakura-b'], 4], star: [['pine'], 1],
};
type Bad = (x: number, z: number) => boolean; interface Rect { x: number; z: number; w: number; d: number }
/** 扭蛋機的正面，以及預設鏡頭看過去的方向：這條線上不長樹，才不會被樹冠擋住 */
const VIEW = .5;
export const hides = (t: { x: number; z: number }, gx: number, gz: number, ry: number) => [ry, VIEW].some(a => { const dx = t.x - gx, dz = t.z - gz, f = dx * Math.sin(a) + dz * Math.cos(a), l = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); return f > -.3 && f < 5.2 && l < 1.6; });
/** 主島不長樹的地方：鐵軌入口、石階、街區接縫與碼頭邊 */
const keep = (id: string): Bad => (x, z) => (x < 1.6 && Math.abs(z - 6) < 1.4) || (Math.abs(x - 4) < 1.4 && z < .8 && z > -3.6) || (x < 8.4 && z < 0 && z > -3.2) || Math.abs(x - 8) < .5 && z < .6 || (id === 'port' && z > 14.2);
const cache = new Map<string, Wild[]>();
function plan(tag: string, key: string, A: Rect, n: number, kinds: string[], seed: number, bad: Bad): Wild[] {
  const k = tag + key + seed; let o = cache.get(k); if (o) return o; o = []; const { x: x0, z: z0, w, d } = A, R = mul(seed * 97 + key.length * 131 + key.charCodeAt(0) * 17);
  // 先種在外圍與後方，中央留給建築；南側少種，才不會擋住視線
  for (let i = 0, g = 0; i < n && g < 500; g++) { const edge = R(), a = R(), side = edge < .42 ? 0 : edge < .66 ? 1 : edge < .9 ? 2 : 3, m = .55 + R() * .5, x = side === 1 ? x0 + m : side === 2 ? x0 + w - m : x0 + .6 + a * (w - 1.2), z = side === 0 ? z0 + m : side === 3 ? z0 + d - m : z0 + .6 + a * (d - 1.6); if (bad(x, z) || o.some(t => Math.hypot(t.x - x, t.z - z) < 1.5)) continue; const id = kinds[i % kinds.length]; o.push({ k: `${tag}:${i}`, id, x, z, s: .92 + R() * .4, ry: R() * 6.28 }); i++; }
  cache.set(k, o); return o;
}
interface Bed { A: Rect; bad: Bad; l: Wild[] }
function bedsOf(s: Save, isle: number): Bed[] {
  const beds: Bed[] = [];
  if (isle === 0) for (const A of AREAS) { if (!s.areas.includes(A.id)) continue; const [k, n] = KIND[A.id], bad = keep(A.id); beds.push({ A, bad, l: plan(A.id, A.id, A, n, k, 5, bad) }); }
  else { const I = s.isles[isle], [k, n] = KIND[I.theme] ?? [['sakura'], 2], sc = scenery(I.theme as ThemeId, I.seed), A = { x: 0, z: 0, w: THEME_SIZE, d: THEME_SIZE }, bad: Bad = (x, z) => (z > THEME_SIZE - 2.4 && Math.abs(x - THEME_SIZE / 2) < 2) || sc.some(c => x > c.x - .5 && x < c.x + c.w + .5 && z > c.z - .5 && z < c.z + c.d + .5); beds.push({ A, bad, l: plan('i' + isle, I.theme, A, n, k, I.seed + 3, bad) }); }
  return beds;
}
export const born = (s: Save, key: string) => { const i = treeIsle(s, key); return i === null ? undefined : bedsOf(s, i).flatMap(b => b.l).find(t => t.k === key); };
/** 收在倉庫裡的樹 */
export const stored = (s: Save): Wild[] => (s.rv ?? 1) >= 2 ? [] : Object.entries(s.trees ?? {}).flatMap(([k, p]) => { const t = p === 0 ? born(s, k) : undefined; return t ? [{ ...t, x: -99, z: -99, off: true }] : []; });
export function wild(s: Save, isle: number): Wild[] {
  /* 新規則：樹都是玩家自己買來種的 */ if ((s.rv ?? 1) >= 2) return [];
  const beds = bedsOf(s, isle);
  const B = s.bld.filter(b => b.isle === isle && !b.st).map(b => { const [w, d] = sizeOf('b', b.id, b.r), [cx, cz] = center(b, 'b'); return { x: b.x, z: b.z, w, d, cx, cz, ry: b.r * Math.PI / 2 }; });
  const D = s.dec.filter(e => e.isle === isle).map(e => { const [x, z] = center(e, 'd'); return { x, z, id: e.id, ry: e.r * Math.PI / 2, r: e.id.startsWith('path-') ? .72 : e.id === 'pond' || e.id === 'torii' || e.id === 'gacha' ? 1.5 : 1 }; });
  const free = (x: number, z: number) => !B.some(b => x > b.x - .75 && x < b.x + b.w + .75 && z > b.z - .75 && z < b.z + b.d + .95) && !D.some(e => Math.hypot(e.x - x, e.z - z) < e.r);
  const eye = D.filter(e => e.id === 'gacha'), hid = (t: { x: number; z: number }) => eye.some(e => hides(t, e.x, e.z, e.ry)), far = (o: Wild[], x: number, z: number, r: number) => !o.some(q => Math.hypot(q.x - x, q.z - z) < r), T = s.trees ?? {}, occ = occupy(s, isle);
  // 被房子、道路或扭蛋機擠掉的樹改種到同一街區：先找兩側與後方的邊緣，不擋房子正面，也不在鏡頭前排成一排；真的沒位置才不種
  const spots = new Map<number, { x: number; z: number; e: number }[]>();
  const settle = (o: Wild[], wait: [Wild, number][]) => { for (const [t, i] of wait) {
    let c = spots.get(i); if (!c) { const { A, bad } = beds[i]; c = []; for (let a = .6; a < A.w - .5; a += .4) for (let b = .6; b < A.d - .5; b += .4) { const x = A.x + a, z = A.z + b; if (bad(x, z) || !free(x, z) || hid({ x, z })) continue; const ex = Math.min(a, A.w - a), ez = Math.min(b, A.d - b); c.push({ x, z, e: ex + ez + (Math.min(ex, ez) < 1 ? 0 : 20) + (A.d - b < 1.6 ? 10 + ex : 0) + (B.some(q => hides({ x, z }, q.cx, q.cz, q.ry)) ? 40 : 0) }); } c.sort((a, b) => a.e - b.e); spots.set(i, c); }
    const n = c.find(p => far(o, p.x, p.z, 1.25)); if (n) o.push({ ...t, x: n.x, z: n.z });
  } return o; };
  // 先當作誰都沒搬過，排好每一棵；這樣搬走一棵時，其他的不會跟著換位置
  const o: Wild[] = [], wait: [Wild, number][] = []; beds.forEach(({ l }, i) => { for (const t of l) if (free(t.x, t.z) && !hid(t)) o.push(t); else wait.push([t, i]); }); settle(o, wait); if (!Object.keys(T).length) return o;
  // 玩家搬過的樹照他放的位置，擋到什麼都尊重；只有那一格後來蓋了東西才讓開
  const out: Wild[] = [], again: [Wild, number][] = [], here: [Wild, number][] = [];
  // 收進倉庫或搬去別座島的不在這裡；從別座島搬來的加進來
  beds.forEach(({ l }, i) => { for (const t of l) { const p = T[t.k]; if (p !== 0 && (p?.[2] ?? isle) === isle) here.push([t, i]); } });
  for (const [k, p] of Object.entries(T)) if (p && p[2] === isle && treeIsle(s, k) !== isle) { const t = born(s, k); if (t) here.push([t, Math.max(0, beds.findIndex(({ A }) => p[0] >= A.x && p[0] < A.x + A.w && p[1] >= A.z && p[1] < A.z + A.d))]); }
  for (const [t] of here) { const p = T[t.k]; if (p && occ.at(occ.solid, p[0], p[1]) === undefined && occ.at(occ.path, p[0], p[1]) === undefined && far(out, p[0] + .5, p[1] + .5, .9)) out.push({ ...t, x: p[0] + .5, z: p[1] + .5 }); }
  const done = new Set(out.map(t => t.k)); for (const [t, i] of here) { if (done.has(t.k)) continue; const at = o.find(q => q.k === t.k); if (at && far(out, at.x, at.z, .9)) out.push(at); else again.push([t, i]); }
  return settle(out, again);
}
