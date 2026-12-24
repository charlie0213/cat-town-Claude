// Made by Claude — 建模工具：圓潤有機造型（距離場）、花色切線上色與骨架權重
import * as THREE from 'three';
import { G, V3, emptyG, lin } from './geo';

export type F = (x: number, y: number, z: number) => number;
const { sqrt, min, max, abs, hypot } = Math;

export const ell = (cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): F => (x, y, z) => {
  x -= cx; y -= cy; z -= cz; const k0 = sqrt((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2), k1 = sqrt((x / rx / rx) ** 2 + (y / ry / ry) ** 2 + (z / rz / rz) ** 2); return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
};
/** 兩端半徑不同的膠囊 */
export const cone = (a: V3, b: V3, ra: number, rb: number, flatZ = 1): F => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L = bx * bx + by * by + bz * bz;
  return (x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; const t = max(0, min(1, (x * bx + y * by + z * bz) / L)); return hypot(x - bx * t, y - by * t, (z - bz * t) / flatZ) - (ra + (rb - ra) * t); };
};
export const rbox = (cx: number, cy: number, cz: number, hx: number, hy: number, hz: number, r: number): F => (x, y, z) => { const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
export const smin = (a: number, b: number, k: number) => { if (k <= 0) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
/** 在局部座標旋轉（繞 X/Y/Z，角度） */
export const rotF = (f: F, c: V3, rx: number, ry: number, rz: number): F => {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx * Math.PI / 180, ry * Math.PI / 180, rz * Math.PI / 180)).invert().elements;
  return (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; return f(c[0] + m[0] * x + m[4] * y + m[8] * z, c[1] + m[1] * x + m[5] * y + m[9] * z, c[2] + m[2] * x + m[6] * y + m[10] * z); };
};

export interface Prim { bone: string; f: F; k: number }
export interface Surf { p: number[]; n: number[]; t: number[]; tc: number[]; /** 模擬後的位置與法線；花色仍依攤平時的位置上色 */ dp?: number[]; dn?: number[] }

export const grad = (f: F, x: number, y: number, z: number, e = .01): V3 => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };

/** 表面網（surface nets）：平滑、三角形分布均勻 */
export function surfaceNets(f: F, lo: V3, hi: V3, h: number, iso = 0): Surf {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1; const v = new Float32Array(nx * ny * nz); const I = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[I(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h) - iso;
  const s: Surf = { p: [], n: [], t: [], tc: [] }; const id = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0; const c: number[] = []; for (let q = 0; q < 8; q++) { const val = v[I(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; c.push(val); if (val < 0) neg++; } if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const u = c[a], w = c[a | b]; if ((u < 0) !== (w < 0)) { const t = u / (u - w); x += (a & 1) + (b === 1 ? t : 0); y += ((a >> 1) & 1) + (b === 2 ? t : 0); z += (a >> 2) + (b === 4 ? t : 0); n++; } }
    let px = lo[0] + (i + x / n) * h, py = lo[1] + (j + y / n) * h, pz = lo[2] + (k + z / n) * h;
    for (let q = 0; q < 2; q++) { const d = f(px, py, pz) - iso, g = grad(f, px, py, pz, h * .2); const m = max(-h * .4, min(h * .4, d)); px -= g[0] * m; py -= g[1] * m; pz -= g[2] * m; }
    id[I(i, j, k)] = s.p.length / 3; s.p.push(px, py, pz); s.n.push(...grad(f, px, py, pz, h * .35));
  }
  const quad = (a: number, b: number, c: number, d: number, fl: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) s.t.push(a, c, b, a, d, c); else s.t.push(a, b, c, a, c, d); s.tc.push(0, 0); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = v[I(i, j, k)] < 0;
    if (a !== v[I(i + 1, j, k)] < 0) quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], !a);
    if (a !== v[I(i, j + 1, k)] < 0) quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], !a);
    if (a !== v[I(i, j, k + 1)] < 0) quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], !a);
  }
  return s;
}

/** 花色：在圖案邊界把三角形切開，顏色邊緣俐落平滑 */
export interface Paint { c: string; f: F }
export function paint(s: Surf, base: string, layers: Paint[]): { s: Surf; cols: string[] } {
  const cols = [base];
  for (const L of layers) {
    const ci = cols.length; cols.push(L.c); const val: number[] = []; for (let k = 0; k < s.p.length; k += 3) { let q = L.f(s.p[k], s.p[k + 1], s.p[k + 2]); if (abs(q) < .012) q = q < 0 ? -.012 : .012; val.push(q); }
    const t: number[] = [], tc: number[] = []; const cut = new Map<string, number>();
    const mid = (a: number, b: number) => { const k = a < b ? a + '_' + b : b + '_' + a; let v = cut.get(k); if (v === undefined) { const u = val[a] / (val[a] - val[b]); v = s.p.length / 3; cut.set(k, v); const n = [0, 1, 2].map(i => s.n[a * 3 + i] * (1 - u) + s.n[b * 3 + i] * u), l = hypot(n[0], n[1], n[2]) || 1; for (let i = 0; i < 3; i++) { s.p.push(s.p[a * 3 + i] * (1 - u) + s.p[b * 3 + i] * u); s.n.push(n[i] / l); } if (s.dp) { const m = [0, 1, 2].map(i => s.dn![a * 3 + i] * (1 - u) + s.dn![b * 3 + i] * u), q = hypot(m[0], m[1], m[2]) || 1; for (let i = 0; i < 3; i++) { s.dp.push(s.dp[a * 3 + i] * (1 - u) + s.dp[b * 3 + i] * u); s.dn!.push(m[i] / q); } } val.push(0); } return v; };
    for (let q = 0; q < s.t.length; q += 3) {
      const tri = [s.t[q], s.t[q + 1], s.t[q + 2]], c0 = s.tc[q / 3], inn = tri.map(v => val[v] < 0), n = +inn[0] + +inn[1] + +inn[2];
      if (n === 0) { t.push(...tri); tc.push(c0); continue; } if (n === 3) { t.push(...tri); tc.push(ci); continue; }
      const lone = n === 1 ? inn.indexOf(true) : inn.indexOf(false); const [a, b, c] = [tri[lone], tri[(lone + 1) % 3], tri[(lone + 2) % 3]], x = mid(a, b), y = mid(a, c); const inside = n === 1;
      t.push(a, x, y, x, b, c, x, c, y); tc.push(inside ? ci : c0, inside ? c0 : ci, inside ? c0 : ci);
    }
    s.t = t; s.tc = tc;
  }
  return { s, cols };
}

export interface Soft { c: string; a: F }
/** 上色後的表面轉成網格；soft 為柔和漸層（腮紅、重點色） */
export function toG(s: Surf, cols: string[], soft: Soft[] = [], keep?: (tri: number[]) => boolean): G {
  const g = emptyG(); const map = new Map<number, number>(); const lc = cols.map(c => lin(c)), sc = soft.map(q => lin(q.c));
  for (let q = 0; q < s.t.length; q += 3) {
    if (keep && !keep([s.t[q], s.t[q + 1], s.t[q + 2]])) continue; const ci = s.tc[q / 3];
    for (let k = 0; k < 3; k++) {
      const v = s.t[q + k], key = v * 64 + ci; let id = map.get(key);
      if (id === undefined) { id = g.p.length / 3; map.set(key, id); const x = s.p[v * 3], y = s.p[v * 3 + 1], z = s.p[v * 3 + 2]; const P = s.dp ?? s.p, N = s.dn ?? s.n; g.p.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); g.n.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); const c = [...lc[ci]]; soft.forEach((q2, i) => { const a = max(0, min(1, q2.a(x, y, z))); for (let u = 0; u < 3; u++) c[u] += (sc[i][u] - c[u]) * a; }); g.c.push(c[0], c[1], c[2]); }
      g.i.push(id);
    }
  }
  return g;
}

/** 依各骨頭形體的距離分配權重，關節處柔和過渡 */
export function skin(g: G, prims: Prim[], bones: string[], soft = .14) {
  g.j = []; g.w = []; const by = new Map<number, F[]>(); for (const p of prims) { const b = bones.indexOf(p.bone); if (b < 0) throw new Error('bone ' + p.bone); (by.get(b) ?? by.set(b, []).get(b)!).push(p.f); }
  for (let k = 0; k < g.p.length; k += 3) {
    const ds: [number, number][] = []; let dm = 1e9; for (const [b, fs] of by) { let d = 1e9; for (const f of fs) d = min(d, f(g.p[k], g.p[k + 1], g.p[k + 2])); ds.push([b, d]); dm = min(dm, d); }
    const w = ds.map(([b, d]) => [b, Math.exp(-(d - dm) / soft)] as [number, number]).sort((a, b) => b[1] - a[1]).slice(0, 4); while (w.length < 4) w.push([0, 0]); const sum = w.reduce((a, b) => a + b[1], 0); for (const [b, x] of w) { g.j.push(x / sum > .004 ? b : 0); g.w.push(x / sum > .004 ? x / sum : 0); }
  }
  return g;
}
export function rigid(g: G, bone: number) { g.j = []; g.w = []; for (let k = 0; k < g.p.length; k += 3) { g.j.push(bone, 0, 0, 0); g.w.push(1, 0, 0, 0); } return g; }
