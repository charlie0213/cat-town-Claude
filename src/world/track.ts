// Made by Claude — 鐵軌的路線：不管小鎮怎麼擺，都從車站的正後方接一條長長的鐵軌通到島外
import { TALLEST } from '../data/heights';
import { mainHeight } from '../data/land';
import { Save, landAt, occupy, sizeOf, slopeAt } from '../engine/state';

export type P2 = [number, number]; export type P3 = [number, number, number];
/** 一定從車站的正後方接出去；車站沒蓋好或收起來時沒有路線 */
export interface Route {
  /** 路線不同時才需要重鋪 */ key: string; /** 由遠到近的控制點 */ pts: P3[]; /** 列車前進的方向、從車站指向軌道的方向 */ h: P2; n: P2; /** 車站地面的高度、高架時軌道再高多少 */ y: number; up: number;
  /** 軌道盡頭 */ end: P2; /** 鐵軌佔用的地面格子 */ cells: P2[]; /** 直線部分有多長、從哪裡開始離開島 */ straight: number; edge: number; /** 還沒離開島、但底下是空的（兩塊地中間）：要架橋 */ air: number[]; /** 車站月台要往外加寬幾格才碰得到軌道 */ deck: 0 | 1 | 2; /** 旅客下車的月台 */ plat: P2; /** 高架的橋柱：離盡頭多遠、地面多高 */ posts: [number, number][]; /** 停車時的中心 */ mid: P2; /** 站前廣場 */ front: P2;
}
export const station = (s: Save) => s.bld.find(b => b.id === 'station' && b.isle === 0 && b.lv > 0 && !b.st);
const at = (e: P2, o: P2, u: number): P2 => [e[0] + o[0] * u, e[1] + o[1] * u];
function sky(e: P2, o: P2, k: P2, S: number, y: number): P3[] {
  const L: [number, number, number][] = o[1] < 0 ? [[3, .8, .1], [6.2, 4.4, .6], [7.8, 10, 1.6], [9.5, 19, 3.4], [16, 32, 6], [25, 46, 9]] : [[6, .8, .15], [13, 3.2, 1], [22, 9, 2.8], [33, 18, 5.4], [45, 31, 8.4], [56, 46, 11]]; const p = (u: number, v: number, a: number): P3 => [e[0] + o[0] * u + k[0] * v, y + a, e[1] + o[1] * u + k[1] * v];
  const out = L.map(([u, v, a]) => p(S + u, v, a)).reverse(); const m = Math.ceil(S / 4); for (let i = m; i >= 0; i--) out.push(p(S * i / m, 0, 0)); return out;
}
export function routeOf(s: Save): Route | null {
  const b = station(s); if (!b) return null; const [W, D] = sizeOf('b', b.id, b.r), y0 = mainHeight(b.x + W / 2, b.z + D / 2), occ = occupy(s, 0), K = (x: number, z: number) => x * 1000 + z, F = b.r * Math.PI / 2, f: P2 = [Math.round(Math.sin(F)), Math.round(Math.cos(F))], cx = b.x + W / 2, cz = b.z + D / 2, front: P2 = [cx + f[0] * (W / 2 + 1), cz + f[1] * (D / 2 + 1)];
  /** 這一格：0 空中、1 可以鋪、-1 不行 */ const look = (x: number, z: number) => !landAt(s, 0, x, z) ? 0 : occ.solid.has(K(x, z)) || slopeAt(0, x, z) || Math.abs(mainHeight(x + .5, z + .5) - y0) > .02 ? -1 : 1;
  const n: P2 = [-f[0], -f[1]], L = f[0] ? D : W, dirs: P2[] = f[1] ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]]; let best: Route | null = null, bc = 1e9;
  /** 從車站尾端往 o 方向第 t 格、往後第 r 排（0 是車站自己最後面那一排） */ const cellOf = (o: P2) => (t: number, r: number): P2 => [Math.floor(cx + o[0] * (t + .5 - L / 2) + n[0] * (r + 1)), Math.floor(cz + o[1] * (t + .5 - L / 2) + n[1] * (r + 1))];
  const make = (o: P2, d: number, edge: number, cells: P2[], x: { deck?: 0 | 1 | 2; up?: number; from?: number; posts?: [number, number][] } = {}): Route => { const from = x.from ?? 0, up = x.up ?? 0, E = Math.max(0, edge - from), S = edge - from + (o[1] < 0 ? 4 : edge ? 12 : 16), k: P2 = o[0] ? [0, -1] : [cx < 10 ? -1 : 1, 0], e: P2 = [cx + n[0] * d - o[0] * (L / 2 - from), cz + n[1] * d - o[1] * (L / 2 - from)], deck = x.deck ?? 0, q = deck ? deck : up ? .42 : .34;
    return { key: '', pts: sky(e, o, k, S, y0 + up + .1), h: [-o[0], -o[1]], n, y: y0, up, end: e, cells, straight: S, edge: E, deck, air: up ? [] : Array.from({ length: E }, (_, u) => u).filter(u => !landAt(s, 0, Math.floor(e[0] + o[0] * (u + .5)), Math.floor(e[1] + o[1] * (u + .5)))), plat: [cx + n[0] * q, cz + n[1] * q], posts: x.posts ?? [], mid: at(e, o, 2.2), front }; };
  /* 一、軌道緊貼車站背面，或往外挪一排、月台加寬到軌道邊（車站靠島緣時就整條浮在島外）：挑佔島上格子最少的，在島上永遠只有一排；二、都被擋住才往外挪兩排 */
  for (const deck of [0, 1, 2] as const) { if (best && deck === 2) break; for (const o of dirs) { const cell = cellOf(o), row = deck, cells: P2[] = []; let edge = deck ? 0 : L, c = 0, bad = false;
    for (let r = 1; r < row; r++) for (let t = 0; t < L; t++) { const p = cell(t, r); if (look(...p) !== 1) bad = true; cells.push(p); }
    for (let t = deck ? 0 : L; t < 34 && !bad; t++) { const p = cell(t, row), v = look(...p); if (v < 0) bad = true; else if (v) { edge = t + 1; cells.push(p); if (occ.path.has(K(...p)) || occ.over.has(K(...p))) c += .3; } }
    c += cells.length + (cells.length ? deck * .5 : -deck) + (o[1] < 0 ? 3 : 0); if (bad || c >= bc) continue; bc = c; best = make(o, deck + 1.05, edge, cells, { deck }); } }
  /* 三、背面整個被圍住：改成高架，一樣從車站正後方出發，從屋頂上面通過 */
  if (!best) { const top = new Map<number, number>(); const tall = (id: string, x: number, z: number, w: number, d: number) => { const h = mainHeight(x + w / 2, z + d / 2) + (TALLEST[id] ?? 1.2); for (let a = 0; a < w; a++) for (let c = 0; c < d; c++) top.set(K(x + a, z + c), Math.max(h, top.get(K(x + a, z + c)) ?? 0)); }; for (const e of s.bld) if (e.isle === 0 && !e.st && e !== b) tall(e.id, e.x, e.z, ...sizeOf('b', e.id, e.r)); for (const e of s.dec) if (e.isle === 0) tall(e.id, e.x, e.z, ...sizeOf('d', e.id, e.r));
    for (const o of dirs) { const cell = cellOf(o), cells: P2[] = [], posts: [number, number][] = [[1.5, 0], [L - .4, 0]]; let edge = L, up = 2.7; for (let t = 0; t < 34; t++) for (const r of [0, 1]) { const p = cell(t, r); if (t < L && !r) continue; if (!landAt(s, 0, ...p)) continue; if (!r) edge = t + 1; up = Math.max(up, Math.max(top.get(K(...p)) ?? 0, mainHeight(p[0] + .5, p[1] + .5)) - y0 + .5); if (!r && !occ.solid.has(K(...p))) cells.push(p); }
      /* 橋柱只立在空地上 */ for (let t = L; t < edge; t++) { const p = cell(t, 0), q = cell(t, 1); if ([p, q].every(c => landAt(s, 0, ...c) && !occ.solid.has(K(...c))) && t + .5 - posts[posts.length - 1][0] >= 1.8) posts.push([t + .5, mainHeight(p[0] + .5, p[1] + .5) - y0]); }
      const c = edge * .12 + (o[1] < 0 ? 3 : 0) + up * 1.5; if (c >= bc) continue; bc = c; best = make(o, 1.25, edge, cells, { up, from: .95, posts: posts.map(([t, h]) => [t - .95, h]) }); } }
  best!.key = JSON.stringify([best!.end, best!.h, best!.n, best!.edge, best!.straight, best!.plat, best!.y, best!.up, best!.deck, best!.posts, best!.air, best!.cells]); return best;
}
/** 鐵軌佔用的格子：不能再放別的東西 */
export const railCells = (r: Route | null) => new Set((r?.cells ?? []).map(c => c[0] * 1000 + c[1]));
/** 遠處的小島擋到鐵軌時，往旁邊讓開多少 */
export function dodge(line: P3[], x: number, z: number, r: number): P2 { let X = x, Z = z; for (let i = 0; i < 5; i++) { let m = 1e9, a = 0, b = 0; for (const p of line) { const d = Math.hypot(X - p[0], Z - p[2]); if (d < m) { m = d; a = p[0]; b = p[2]; } } const need = r + 1.8 - m; if (need <= 0) break; const l = m || 1; X += (X - a) / l * (need + .1); Z += (Z - b) / l * (need + .1); } return [X, Z]; }
