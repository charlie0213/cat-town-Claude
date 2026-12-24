// Made by Claude — 空地上自然長出的樹：只是風景，不佔格子；玩家在那裡蓋東西時會自動讓開
import { AREAS, THEME_SIZE, ThemeId } from '../data/land';
import { scenery } from '../data/islands';
import { mul } from '../data/scenic';
import { Save, center, sizeOf } from '../engine/state';
export interface Wild { id: string; x: number; z: number; s: number; ry: number }
/** 每個街區的樹種與數量：車站前以櫻花為主，神社有楓葉與銀杏 */
const KIND: Record<string, [string[], number]> = {
  front: [['sakura', 'tree-sakura-b', 'maple', 'tree-shidare'], 5], shop: [['sakura', 'tree-ginkgo', 'tree-sakura-b', 'maple', 'tree-ginkgo'], 7], onsen: [['maple', 'tree-maple-b', 'pine', 'sakura', 'tree-maple-b'], 8], shrine: [['tree-maple-b', 'tree-ginkgo', 'sakura', 'pine', 'maple', 'tree-shidare'], 7], port: [['sakura', 'pine', 'tree-sakura-b', 'maple', 'tree-shidare'], 8],
  bamboo: [['maple', 'tree-maple-b', 'sakura'], 3], rice: [['tree-ginkgo', 'maple', 'sakura'], 4], valley: [['maple', 'tree-maple-b', 'sakura', 'pine'], 5], market: [['sakura', 'tree-shidare', 'tree-sakura-b'], 3], snow: [['pine'], 2], flower: [['sakura', 'tree-shidare', 'tree-sakura-b'], 4], star: [['pine'], 1],
};
/** 扭蛋機的正面，以及預設鏡頭看過去的方向：這條線上不長樹，才不會被樹冠擋住 */
const VIEW = .5;
export const hides = (t: { x: number; z: number }, gx: number, gz: number, ry: number) => [ry, VIEW].some(a => { const dx = t.x - gx, dz = t.z - gz, f = dx * Math.sin(a) + dz * Math.cos(a), l = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); return f > -.3 && f < 5.2 && l < 1.6; });
/** 主島不長樹的地方：鐵軌入口、石階、街區接縫與碼頭邊 */
const keep = (id: string) => (x: number, z: number) => (x < 1.6 && Math.abs(z - 6) < 1.4) || (Math.abs(x - 4) < 1.4 && z < .8 && z > -3.6) || (x < 8.4 && z < 0 && z > -3.2) || Math.abs(x - 8) < .5 && z < .6 || (id === 'port' && z > 14.2);
const cache = new Map<string, Wild[]>();
function plan(key: string, x0: number, z0: number, w: number, d: number, n: number, kinds: string[], seed: number, bad: (x: number, z: number) => boolean): Wild[] {
  const k = key + seed; let o = cache.get(k); if (o) return o; o = []; const R = mul(seed * 97 + key.length * 131 + key.charCodeAt(0) * 17);
  // 先種在外圍與後方，中央留給建築；南側少種，才不會擋住視線
  for (let i = 0, g = 0; i < n && g < 500; g++) { const edge = R(), a = R(), side = edge < .42 ? 0 : edge < .66 ? 1 : edge < .9 ? 2 : 3, m = .55 + R() * .5, x = side === 1 ? x0 + m : side === 2 ? x0 + w - m : x0 + .6 + a * (w - 1.2), z = side === 0 ? z0 + m : side === 3 ? z0 + d - m : z0 + .6 + a * (d - 1.6); if (bad(x, z) || o.some(t => Math.hypot(t.x - x, t.z - z) < 1.5)) continue; const id = kinds[i % kinds.length]; o.push({ id, x, z, s: .92 + R() * .4, ry: R() * 6.28 }); i++; }
  cache.set(k, o); return o;
}
export function wild(s: Save, isle: number): Wild[] {
  let l: Wild[] = []; if (isle === 0) for (const A of AREAS) { if (!s.areas.includes(A.id)) continue; const [k, n] = KIND[A.id]; l = l.concat(plan(A.id, A.x, A.z, A.w, A.d, n, k, 5, keep(A.id))); }
  else { const I = s.isles[isle], [k, n] = KIND[I.theme] ?? [['sakura'], 2], sc = scenery(I.theme as ThemeId, I.seed); l = plan(I.theme, 0, 0, THEME_SIZE, THEME_SIZE, n, k, I.seed + 3, (x, z) => (z > THEME_SIZE - 2.4 && Math.abs(x - THEME_SIZE / 2) < 2) || sc.some(c => x > c.x - .5 && x < c.x + c.w + .5 && z > c.z - .5 && z < c.z + c.d + .5)); }
  const free = (t: Wild) => { for (const b of s.bld) if (b.isle === isle && !b.st) { const [w, d] = sizeOf('b', b.id, b.r); if (t.x > b.x - .75 && t.x < b.x + w + .75 && t.z > b.z - .75 && t.z < b.z + d + .95) return false; } for (const e of s.dec) if (e.isle === isle) { const [cx, cz] = center(e, 'd'), r = e.id.startsWith('path-') ? .72 : e.id === 'pond' || e.id === 'torii' || e.id === 'gacha' ? 1.5 : 1; if (Math.hypot(cx - t.x, cz - t.z) < r) return false; } return true; };
  const eye = s.dec.filter(e => e.isle === isle && e.id === 'gacha').map(e => [...center(e, 'd'), e.r * Math.PI / 2]), hid = (t: Wild) => eye.some(([x, z, ry]) => hides(t, x, z, ry));
  const o = l.filter(t => free(t) && !hid(t));
  // 擋到扭蛋機的樹改種到同一街區靠角落的邊緣，也盡量不擋房子正面；真的沒位置才不種
  const door = s.bld.filter(b => b.isle === isle && !b.st).map(b => [...center(b, 'b'), b.r * Math.PI / 2]);
  for (const t of l) { if (!hid(t)) continue; const A = AREAS.find(A => t.x >= A.x && t.x <= A.x + A.w && t.z >= A.z && t.z <= A.z + A.d); if (!A || !free(t)) continue; const bad = keep(A.id), c: (Wild & { e: number })[] = []; for (let x = .6; x < A.w - .5; x += .4) for (let z = .6; z < A.d - .5; z += .4) { const ex = Math.min(x, A.w - x), ez = Math.min(z, A.d - z); if (Math.min(ex, ez) < 1) c.push({ ...t, x: A.x + x, z: A.z + z, e: ex + ez }); } c.sort((a, b) => a.e - b.e); const ok = c.filter(p => !bad(p.x, p.z) && free(p) && !hid(p) && !o.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 1.5)), n = ok.find(p => !door.some(([x, z, ry]) => hides(p, x, z, ry))) ?? ok[0]; if (n) o.push({ id: n.id, x: n.x, z: n.z, s: n.s, ry: n.ry }); }
  return o;
}
