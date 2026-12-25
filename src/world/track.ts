// Made by Claude — 鐵軌的路線：從島外一路接到車站旁邊；車站搬家、轉向或旁邊蓋了東西時，重新找一條路
import { mainHeight } from '../data/land';
import { Save, landAt, occupy, sizeOf, slopeAt } from '../engine/state';

export type P2 = [number, number]; export type P3 = [number, number, number];
export interface Route {
  /** 路線不同時才需要重鋪 */ key: string; /** 有接到車站；false 表示車站四周沒有空的一排，暫時停在島的西邊 */ ok: boolean; /** 只經過、不是終點 */ through: boolean;
  /** 由遠到近的控制點 */ pts: P3[]; /** 列車前進的方向、從車站指向軌道的方向 */ h: P2; n: P2; y: number;
  /** 軌道盡頭 */ end: P2; /** 地面上的軌道格、月台格 */ cells: P2[]; pads: P2[]; /** 直線部分有多長、從哪裡開始離開地面 */ straight: number; edge: number; plat: P2 | null; /** 停在車站自己的月台 */ own: boolean; /** 車站背面月台旁的四格軌道從哪裡開始、往哪個方向 */ back: [P2, P2]; /** 停車時的中心 */ mid: P2; /** 站前廣場 */ front: P2;
}
/** 月台與軌道中心的距離 */ const GAP = 1.05;
export const station = (s: Save) => s.bld.find(b => b.id === 'station' && b.isle === 0 && b.lv > 0 && !b.st);
const at = (e: P2, o: P2, u: number): P2 => [e[0] + o[0] * u, e[1] + o[1] * u];
function sky(e: P2, o: P2, k: P2, S: number, y: number): P3[] {
  const L: [number, number, number][] = o[1] < 0 ? [[3, .8, .1], [6.2, 4.4, .6], [7.8, 10, 1.6], [9.5, 19, 3.4], [16, 32, 6], [25, 46, 9]] : [[6, .8, .15], [13, 3.2, 1], [22, 9, 2.8], [33, 18, 5.4], [45, 31, 8.4], [56, 46, 11]]; const p = (u: number, v: number, a: number): P3 => [e[0] + o[0] * u + k[0] * v, y + a, e[1] + o[1] * u + k[1] * v];
  const out = L.map(([u, v, a]) => p(S + u, v, a)).reverse(); const m = Math.ceil(S / 4); for (let i = m; i >= 0; i--) out.push(p(S * i / m, 0, 0)); return out;
}
export function routeOf(s: Save): Route | null {
  const b = station(s); if (!b) return null; const [W, D] = sizeOf('b', b.id, b.r), y0 = mainHeight(b.x + W / 2, b.z + D / 2), occ = occupy(s, 0), K = (x: number, z: number) => x * 1000 + z, F = b.r * Math.PI / 2, f: P2 = [Math.round(Math.sin(F)), Math.round(Math.cos(F))], cx = b.x + W / 2, cz = b.z + D / 2, front: P2 = [cx + f[0] * (W / 2 + 1), cz + f[1] * (D / 2 + 1)];
  /** 這一格：0 空中、1 可以鋪、-1 不行 */ const look = (x: number, z: number) => !landAt(s, 0, x, z) ? 0 : occ.solid.has(K(x, z)) || slopeAt(0, x, z) || Math.abs(mainHeight(x + .5, z + .5) - y0) > .02 ? -1 : 1; let best: Route | null = null, bc = 1e9;
  /* 一、車站背面本來就有月台：從那裡往左或往右直直通到島外 */ const B: P2 = [-f[0], -f[1]], LW = f[0] ? D : W, bk: P2 = [cx + B[0] * 1.25, cz + B[1] * 1.25], back: [P2, P2] = [[bk[0] - Math.abs(f[1]) * LW / 2, bk[1] - Math.abs(f[0]) * LW / 2], [Math.abs(f[1]), Math.abs(f[0])]];
  for (const q of [1, -1]) { const o: P2 = f[1] ? [q, 0] : [0, q], base: P2 = [cx - o[0] * LW / 2, cz - o[1] * LW / 2], cell = (t: number, r: number): P2 => [Math.floor(base[0] + o[0] * (t + .5) + B[0] * r), Math.floor(base[1] + o[1] * (t + .5) + B[1] * r)]; let edge = LW, c = 0, bad = false; const cells: P2[] = []; for (let t = LW; t < 34; t++) { const p = cell(t, 1), v = look(...p); if (v < 0) { bad = true; break; } if (!v) continue; edge = t + 1; cells.push(p); if (occ.path.has(K(...p)) || occ.over.has(K(...p))) c += .3; /* 車身會稍微超出這一排，後面有房子就擠一點 */ if (look(...cell(t, 2)) < 0) c += 1.5; } if (bad) continue; c += edge * .12 + (o[1] < 0 ? 3 : 0); if (c >= bc) continue; bc = c;
    const end: P2 = [bk[0] - o[0] * LW / 2, bk[1] - o[1] * LW / 2], straight = edge + (o[1] < 0 ? 4 : 12), k: P2 = o[0] ? [0, -1] : [cx < 10 ? -1 : 1, 0]; best = { key: '', ok: true, through: false, own: true, back, pts: sky(end, o, k, straight, y0 + .1), h: [-o[0], -o[1]], n: B, y: y0, end, cells, pads: [], straight, edge, plat: [cx + B[0] * .42, cz + B[1] * .42], mid: at(end, o, 2.2), front }; }
  /* 二、背面兩邊都被擋住：改從車站的其他面接，另外蓋一個小月台 */ if (!best)
  for (const n of [[-1, 0], [1, 0], [0, 1], [0, -1]] as P2[]) for (const pl of [true, false]) for (const q of [1, -1]) {
    const o: P2 = n[0] ? [0, q] : [q, 0], side = n[0] ? W : D, len = n[0] ? D : W, row = pl ? 1 : 0; /* 盡頭在車站離島外最遠的那一端 */ const base: P2 = [cx + n[0] * (side / 2) - o[0] * len / 2, cz + n[1] * (side / 2) - o[1] * len / 2], cell = (t: number, r: number): P2 => [Math.floor(base[0] + o[0] * (t + .5) + n[0] * (r + .5)), Math.floor(base[1] + o[1] * (t + .5) + n[1] * (r + .5))];
    let edge = 0, bad = false, c = 0; const cells: P2[] = [], pads: P2[] = []; for (let t = 0; t < 34 && !bad; t++) { const p = cell(t, row), v = look(...p); if (v < 0) bad = true; else if (v) { edge = t + 1; cells.push(p); if (occ.path.has(K(...p)) || occ.over.has(K(...p))) c += .3; } } if (bad) continue; if (pl) for (let t = 0; t < 4; t++) { const p = cell(t, 0), v = look(...p); if (v < 0) { bad = true; break; } if (v) { pads.push(p); if (occ.path.has(K(...p)) || occ.over.has(K(...p))) c += .8; } } if (bad) continue;
    c += edge * .12 + (n[0] === f[0] && n[1] === f[1] ? 6 : 0) + (o[1] < 0 ? 3 : 0) + (n[1] < 0 ? 1.2 : 0) + (pl ? 0 : 5); if (c >= bc) continue; bc = c;
    const off = pl ? .46 + GAP : .6, end: P2 = [base[0] + n[0] * off, base[1] + n[1] * off], straight = edge + (o[1] < 0 ? 4 : edge ? 12 : 16), k: P2 = o[0] ? [0, -1] : [cx < 10 ? -1 : 1, 0]; const plat = pl ? at([base[0] + n[0] * .47, base[1] + n[1] * .47], o, 2) : null;
    best = { key: '', ok: true, through: false, own: false, back, pts: sky(end, o, k, straight, y0 + .1), h: [-o[0], -o[1]], n, y: y0, end, cells, pads, straight, edge, plat, mid: at(end, o, 2.2), front };
  }
  if (!best) { const X = -1.56, Z = 2.4; best = { key: '', ok: false, through: true, own: false, back, pts: [[-56, 11, -72], [-38, 8.6, -60], [-22, 5.8, -48], [-10, 3.2, -36], [-4.4, 1.2, -25.5], [-2.1, .3, -18], [X, .1, -12], [X, .1, -6], [X, .1, 2], [X, .1, 9], [X, .1, 14.5], [-2.8, .6, 21], [-7.6, 2, 30], [-18, 4.8, 41], [-34, 8.2, 51], [-54, 11.5, 60]], h: [0, 1], n: [-1, 0], y: 0, end: [X, 14], cells: [], pads: [], straight: 24, edge: 0, plat: [X + GAP, Z], mid: [X, Z], front }; }
  best.key = JSON.stringify([best.end, best.h, best.n, best.edge, best.straight, best.plat, best.y, best.back]); return best;
}
/** 遠處的小島擋到鐵軌時，往旁邊讓開多少 */
export function dodge(line: P3[], x: number, z: number, r: number): P2 { let X = x, Z = z; for (let i = 0; i < 5; i++) { let m = 1e9, a = 0, b = 0; for (const p of line) { const d = Math.hypot(X - p[0], Z - p[2]); if (d < m) { m = d; a = p[0]; b = p[2]; } } const need = r + 1.8 - m; if (need <= 0) break; const l = m || 1; X += (X - a) / l * (need + .1); Z += (Z - b) / l * (need + .1); } return [X, Z]; }
