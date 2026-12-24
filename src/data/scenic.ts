// Made by Claude — 壯觀的地景：岩山、瀑布、梯田、花丘與漂浮小島的配置（建模工具與遊戲共用同一份，樹才會剛好長在地面上）
import { THEME_SIZE, ThemeId } from './land';
/** 一層台地：中心、半徑、頂面高度 y、底部高度 b；cut 為不能超過的 z（貼著主題島北緣）；hang 為懸空底部的厚度 */
export interface Tier { x: number; z: number; rx: number; rz: number; y: number; b?: number; s: number; cut?: number; hang?: number; dome?: number; col?: string; mat?: 'grass' | 'body'; paddy?: boolean; rows?: boolean; /** 尖的岩石山頂 */ peak?: boolean; wall?: 'castle' | 'snow' | 'star' }
/** 瀑布：從第 t 層的 a 度方向流下，落到高度 to */
export interface Fall { t: number; a: number; to: number; w: number; ice?: boolean }
export interface Scenic { label: string; tiers: Tier[]; falls: Fall[]; /** 樹種、第幾層、幾棵、最小與最大倍率 */ trees: [string, number, number, number, number][]; extra?: 'pagoda' | 'gate' | 'arch' | 'stairs' }
const CUT = -5.95, SN = '#eef2f8', ST = '#a3a4d6';
export const SCENIC: Record<string, Scenic> = {
  falls: { label: '雲上靈峰', tiers: [{ x: 0, z: 0, rx: 8, rz: 6.2, y: 0, s: 1, hang: 7 }, { x: -1.3, z: -1.7, rx: 5.3, rz: 3.7, y: 2.7, b: -.2, s: 2.3 }, { x: -2.3, z: -2.2, rx: 3.5, rz: 2.7, y: 6.1, b: 2.5, s: 4.1 }, { x: -1.7, z: -2.9, rx: 2.3, rz: 1.75, y: 9.6, b: 5.9, s: 5.2 }, { x: -2.3, z: -3.5, rx: 1.75, rz: 1.35, y: 9.9, b: 9.2, s: 6.6, dome: 4.4, peak: true }, { x: 3.3, z: -2.7, rx: 2.3, rz: 1.8, y: 4.9, b: -.2, s: 3.4, dome: 2.6, peak: true }, { x: -5.6, z: -2.5, rx: 1.7, rz: 1.5, y: 4.2, b: -.2, s: 1.9, dome: 2.2, peak: true }], falls: [{ t: 3, a: 66, to: 6.1, w: .9 }, { t: 2, a: 64, to: 2.7, w: 1.2 }, { t: 1, a: 72, to: 0, w: 1.4 }, { t: 0, a: 84, to: -10, w: 1.7 }], trees: [['sakura', 0, 6, 1.1, 1.7], ['maple', 0, 5, 1, 1.5], ['tree-shidare', 0, 2, 1.2, 1.5], ['pine', 1, 4, 1.1, 1.5], ['tree-maple-b', 1, 4, 1, 1.4], ['tree-sakura-b', 2, 4, .9, 1.3], ['pine', 3, 3, .8, 1.2]] },
  pagoda: { label: '五重塔之島', tiers: [{ x: 0, z: 0, rx: 4.8, rz: 4, y: 0, s: 3, hang: 6 }, { x: -.5, z: -.7, rx: 2.9, rz: 2.4, y: 1.7, b: -.2, s: 1.4 }], falls: [{ t: 1, a: 35, to: 0, w: .7 }, { t: 0, a: 38, to: -9, w: 1 }], trees: [['tree-maple-b', 0, 4, 1, 1.4], ['maple', 0, 3, 1, 1.4], ['tree-ginkgo', 0, 2, 1.1, 1.4], ['sakura', 0, 3, 1, 1.3], ['pine', 1, 3, .8, 1.1]], extra: 'pagoda' },
  gate: { label: '雲海大鳥居', tiers: [{ x: 0, z: 0, rx: 5.4, rz: 2.1, y: 0, s: 5, hang: 4.5 }], falls: [{ t: 0, a: 90, to: -8, w: .8 }], trees: [['pine', 0, 2, .9, 1.2], ['sakura', 0, 2, .9, 1.2]], extra: 'gate' },
  'grove-a': { label: '櫻之浮島', tiers: [{ x: 0, z: 0, rx: 3.5, rz: 2.9, y: 0, s: 2.1, hang: 4.4, dome: .25 }, { x: -1.2, z: -.9, rx: 1.5, rz: 1.2, y: 1.2, b: -.1, s: 1.7 }], falls: [{ t: 0, a: 60, to: -8, w: .7 }], trees: [['sakura', 0, 4, 1, 1.6], ['tree-sakura-b', 0, 2, 1, 1.4], ['tree-shidare', 1, 1, 1.3, 1.5]] },
  'grove-b': { label: '紅葉浮島', tiers: [{ x: 0, z: 0, rx: 3.8, rz: 3, y: 0, s: 4.4, hang: 4.8 }, { x: .9, z: -.9, rx: 2, rz: 1.5, y: 1.9, b: -.1, s: 3.6 }], falls: [{ t: 1, a: 100, to: 0, w: .6 }, { t: 0, a: 104, to: -8.5, w: .8 }], trees: [['maple', 0, 4, 1, 1.5], ['tree-ginkgo', 0, 2, 1.1, 1.5], ['tree-maple-b', 1, 3, .9, 1.3]] },
  bamboo: { label: '竹林瀑布', tiers: [{ x: 0, z: -9.6, rx: 8.4, rz: 4.6, y: -.2, s: 1.6, cut: CUT, hang: 5.4 }, { x: -2.4, z: -10.3, rx: 4.7, rz: 2.9, y: 1.8, b: -.4, s: 2.8 }, { x: -3.4, z: -10.9, rx: 2.8, rz: 1.8, y: 4, b: 1.6, s: 3.9 }, { x: 3.6, z: -11.6, rx: 1.8, rz: 1.4, y: 1.4, b: -.4, s: 2.1, dome: 2.6, peak: true }], falls: [{ t: 2, a: 62, to: 1.8, w: .7 }, { t: 1, a: 60, to: -.2, w: .9 }], trees: [['bamboo-grove', 0, 5, .9, 1.15], ['bamboo-grove', 1, 4, .85, 1.1], ['bamboo-grove', 2, 2, .8, 1], ['maple', 0, 2, 1, 1.3]] },
  rice: { label: '山坡梯田', tiers: [{ x: 0, z: -9.8, rx: 8.8, rz: 5, y: -.2, s: 2.2, cut: CUT, hang: 5.4 }, { x: -.6, z: -10.2, rx: 7, rz: 3.9, y: .5, b: -.4, s: 2.4, cut: -7.1, paddy: true }, { x: -1, z: -10.6, rx: 5.6, rz: 3.1, y: 1.25, b: .3, s: 2.7, paddy: true }, { x: -1.5, z: -11, rx: 4.2, rz: 2.3, y: 2.05, b: 1, s: 3, paddy: true }, { x: -2, z: -11.3, rx: 2.8, rz: 1.6, y: 2.9, b: 1.8, s: 3.4 }], falls: [], trees: [['maple', 0, 3, 1, 1.4], ['sakura', 0, 3, 1, 1.4], ['tree-ginkgo', 4, 1, 1.3, 1.5], ['pine', 4, 2, .9, 1.2]] },
  valley: { label: '溪谷大瀑布', tiers: [{ x: 0, z: -10, rx: 9, rz: 5.2, y: -.2, s: 3.1, cut: CUT, hang: 5.6 }, { x: -5.6, z: -10.6, rx: 3.3, rz: 3, y: 2.7, b: -.4, s: 1.9 }, { x: 5.2, z: -10.9, rx: 3.5, rz: 2.9, y: 3.5, b: -.4, s: 4.5 }, { x: 0, z: -12, rx: 4, rz: 2.5, y: 5.6, b: -.4, s: 2.6 }, { x: -1.7, z: -13, rx: 1.8, rz: 1.2, y: 5.8, b: 5.2, s: 1.3, dome: 2.8, peak: true }, { x: 1.9, z: -13.1, rx: 1.4, rz: 1.1, y: 5.8, b: 5.2, s: 4.3, dome: 1.9, peak: true }], falls: [{ t: 3, a: 90, to: -.2, w: 2 }, { t: 2, a: 150, to: -.2, w: .6 }], trees: [['maple', 0, 4, 1, 1.4], ['pine', 1, 3, 1, 1.4], ['tree-maple-b', 2, 4, 1, 1.4], ['maple', 3, 3, 1, 1.3], ['sakura', 1, 2, 1, 1.3]] },
  market: { label: '城山石垣', tiers: [{ x: 0, z: -9.6, rx: 8.2, rz: 4.5, y: -.2, s: 4.2, cut: CUT, hang: 5.4 }, { x: 0, z: -10.3, rx: 5.2, rz: 2.9, y: 1.6, b: -.4, s: .4, wall: 'castle' }, { x: 0, z: -10.9, rx: 3.1, rz: 1.9, y: 3.2, b: 1.4, s: .9, wall: 'castle' }], falls: [], trees: [['sakura', 0, 5, 1, 1.5], ['tree-sakura-b', 1, 4, .9, 1.2], ['pine', 1, 2, .9, 1.2], ['tree-shidare', 0, 1, 1.3, 1.5]], extra: 'stairs' },
  snow: { label: '雪嶺冰瀑', tiers: [{ x: 0, z: -10, rx: 8.6, rz: 5, y: -.2, s: 1.2, cut: CUT, hang: 5.4, mat: 'body', col: SN, wall: 'snow' }, { x: -2.8, z: -10.7, rx: 4.6, rz: 3.1, y: 2.7, b: -.4, s: 2.6, mat: 'body', col: SN, wall: 'snow' }, { x: -3.2, z: -11.2, rx: 3, rz: 2.1, y: 5.7, b: 2.5, s: 3.7, mat: 'body', col: SN, wall: 'snow' }, { x: -3.5, z: -11.5, rx: 1.5, rz: 1.15, y: 6.6, b: 5.3, s: 4.9, dome: 4.6, peak: true, mat: 'body', col: SN, wall: 'snow' }, { x: 4.7, z: -10.9, rx: 3, rz: 2.4, y: 1.4, b: -.4, s: 5.5, dome: 3.2, peak: true, mat: 'body', col: SN, wall: 'snow' }], falls: [{ t: 2, a: 66, to: 2.7, w: .9, ice: true }, { t: 1, a: 64, to: -.2, w: 1.2, ice: true }], trees: [['pine', 0, 5, 1, 1.6], ['pine', 1, 4, 1, 1.4], ['pine', 0, 3, 1, 1.3]] },
  flower: { label: '花之丘', tiers: [{ x: 0, z: -9.9, rx: 9, rz: 5, y: -.2, s: 2.9, cut: CUT, hang: 5.4 }, { x: -3.7, z: -10.2, rx: 4.6, rz: 3.1, y: .5, b: -.4, s: 1.1, dome: 1.1, rows: true }, { x: 4.4, z: -10.1, rx: 3.9, rz: 2.8, y: .35, b: -.4, s: 3.3, dome: .9, rows: true }, { x: .8, z: -12.2, rx: 3.9, rz: 2.4, y: 1.5, b: -.4, s: 2, dome: 1.2, rows: true }], falls: [], trees: [['sakura', 0, 4, 1, 1.5], ['tree-shidare', 0, 2, 1.3, 1.7], ['tree-sakura-b', 0, 2, 1, 1.4]] },
  star: { label: '星見之岩', tiers: [{ x: 0, z: -9.8, rx: 8.5, rz: 4.7, y: -.2, s: 3.7, cut: CUT, hang: 5.4, mat: 'body', col: ST, wall: 'star' }, { x: -4.6, z: -10.6, rx: 2.9, rz: 2.3, y: 3, b: -.4, s: 1.2, mat: 'body', col: ST, wall: 'star' }, { x: 4, z: -10.8, rx: 3.4, rz: 2.5, y: 2.2, b: -.4, s: 2.4, mat: 'body', col: ST, wall: 'star' }, { x: 4.3, z: -11.2, rx: 1.9, rz: 1.5, y: 5.6, b: 2, s: 4.7, mat: 'body', col: ST, wall: 'star' }], falls: [{ t: 3, a: 110, to: 2.2, w: .6 }, { t: 2, a: 100, to: -.2, w: .8 }], trees: [['star-stone', 0, 5, 1, 1.7], ['star-stone', 1, 2, 1, 1.5], ['star-stone', 3, 1, 1.4, 1.6], ['pine', 0, 3, 1, 1.3]], extra: 'arch' },
};
export const wob = (a: number, s: number) => 1 + .09 * Math.sin(2 * a + s) + .065 * Math.sin(3 * a + s * 2.3) + .035 * Math.sin(5 * a + s * 3.7);
/** 台地邊緣的點 */
export function rim(t: Tier, a: number): [number, number] { const r = wob(a, t.s); return [t.x + Math.cos(a) * t.rx * r, Math.min(t.cut ?? 1e9, t.z + Math.sin(a) * t.rz * r)]; }
/** 0 為中心、1 為邊緣 */
export function depth(t: Tier, x: number, z: number) { const u = (x - t.x) / t.rx, v = (z - t.z) / t.rz; return Math.hypot(u, v) / wob(Math.atan2(v, u), t.s); }
/** 岩壁越往下越外擴 */
export const flare = (t: Tier, y: number) => { const h = t.y - (t.b ?? t.y); return h > 0 ? Math.min(.75, h * .16) * Math.pow(Math.max(0, Math.min(1, (t.y - y) / h)), 1.4) : 0; };
export const falling = (t: Tier, f: Fall) => { const a = f.a * Math.PI / 180, e = .02, p = rim(t, a), q = rim(t, a + e), r = rim(t, a - e); let nx = q[1] - r[1], nz = -(q[0] - r[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; return { x: p[0], z: p[1], nx, nz }; };
export interface Spot { id: string; x: number; y: number; z: number; s: number; ry: number }
export const mul = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/** 樹的位置：避開上一層岩壁、瀑布、水池與彼此 */
export function spotsOf(id: string): Spot[] {
  const S = SCENIC[id], R = mul([...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), out: (Spot & { r: number })[] = [];
  const wet = S.falls.flatMap(f => { const q = falling(S.tiers[f.t], f), w = f.w, F = flare(S.tiers[f.t], f.to); return [[q.x - q.nx * w * .8, q.z - q.nz * w * .8, w + .35], [q.x + q.nx * (F + .5 + w * .4), q.z + q.nz * (F + .5 + w * .4), w * 1.2 + .4], [q.x + q.nx * (F + 1.4 + w), q.z + q.nz * (F + 1.4 + w), w * .8 + .3]]; });
  for (const [kind, k, n, a, b] of S.trees) for (let i = 0, g = 0; i < n && g < 400; g++) {
    const T = S.tiers[k]; const an = R() * Math.PI * 2, q = Math.sqrt(R()) * .84, w = wob(an, T.s), x = T.x + Math.cos(an) * T.rx * w * q, z = T.z + Math.sin(an) * T.rz * w * q, s = a + (b - a) * R(), r = (/grove/.test(kind) ? .95 : kind === 'star-stone' ? .4 : .62) * s;
    if (T.cut !== undefined && z > T.cut - .5) continue;
    if (S.extra === 'pagoda' && k === 1 && Math.hypot(x - T.x, z - T.z) < 1.7) continue;
    if (S.extra === 'stairs' && Math.abs(x) < 1.15 && z > S.tiers[2].z) continue;
    if (S.extra === 'gate' && Math.abs(Math.abs(x) - 3.4) < .7) continue;
    if (S.extra === 'arch' && k === 0 && Math.abs(x) < 1.6) continue;
    if (S.tiers.some((U, j) => j > k && U.y > T.y && depth(U, x, z) < 1 + (.35 + flare(U, T.y) + r * .45) / Math.min(U.rx, U.rz))) continue;
    if (wet.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] + r * .35) || out.some(o => Math.hypot(o.x - x, o.z - z) < (o.r + r) * .78)) continue;
    const e = depth(T, x, z); out.push({ id: kind, x, y: T.y + (T.dome ?? 0) * (1 - e * e) - .02, z, s, ry: R() * 6.28, r }); i++;
  }
  return out.map(({ r: _r, ...o }) => o);
}
/** 周圍漂浮的景：id、x、y、z、倍率、轉向 */
export type Put = [string, number, number, number, number, number];
export const AROUND: Put[] = [['falls', 9, -1.4, -27, 1.15, 0], ['pagoda', -15, -1.8, -8, 1, .75], ['gate', 15, -3.4, 34, 1.1, Math.PI], ['grove-a', 29.5, -2.4, 5, 1, -.8], ['grove-b', 31, -1.2, -13, 1.1, -.6], ['grove-b', -10.5, -3.4, 14, .9, 1.2], ['grove-a', -10, -2.2, -25, 1.05, .5], ['grove-a', 2, -4.4, 27, .8, 2.6]];
export const AROUND_ISLE: Put[] = [['grove-a', -9, -2.6, 3, .9, 1], ['grove-b', 21, -2, 9, 1, -1], ['grove-a', 19, -3.4, -9, .85, -.6], ['grove-b', -10, -3.2, -12, 1, .6], ['gate', 6, -4.2, 27, .8, Math.PI]];
/** 主題島北側的地形，座標以島中央為原點 */
export const backdrop = (t: ThemeId): Put => [t, THEME_SIZE / 2, 0, THEME_SIZE / 2, 1, 0];
