// Made by Claude — 壯觀地景的建模：一層層台地、岩壁、會流動的瀑布、梯田、花丘、石垣、五重塔
import { SCENIC, Tier, depth, falling, flare, rim, wob } from '../../src/data/scenic';
import { G, Model, Part, V3, emptyG, lin, mixHex, smoothNormals } from './lib/geo';
import { C, rng, roof, sheet, vary } from './lib/kit';
import { TAU, leaves, torii } from './lib/props';
import { Look, boulder, pillar, rockGrid, soft, step } from './lib/rock';
import * as THREE from 'three';
type P2 = { x: number; z: number; nx: number; nz: number };
const GRASS = '#a9b87c', SNOW = ['#e6edf7', '#d3deee'];
/** 各種岩石的樣子：底色、平緩處的苔或雪、石縫 */
const ROCK: Record<string, Look> = {
  rock: { pal: ['#a58b84', '#c0a592', '#b1978f', '#cdb7a5', '#9c878e', '#bda79f'], cap: '#93a865', capAt: .5, dark: '#584653' },
  castle: { pal: ['#a29a98', '#bdb3a9', '#aea49e', '#c6bcb0', '#958f94'], dark: '#453d4a', tone: .4, crack: .85 },
  snow: { pal: ['#a3b0c8', '#bfcadc', '#b0bdd2', '#cdd6e4', '#96a4bf'], cap: '#f4f7fc', capAt: .34, dark: '#71809f' },
  star: { pal: ['#7d79ae', '#9a95c6', '#8a86b8', '#aaa5d2', '#706ca2'], cap: '#b4b3e0', capAt: .55, dark: '#474374' },
};
function outline(t: Tier): P2[] {
  const n = Math.max(26, Math.round((t.rx + t.rz) * Math.PI / .34)), q = Array.from({ length: n }, (_, i) => rim(t, i / n * TAU));
  return q.map((p, i) => { const a = q[(i + 1) % n], b = q[(i + n - 1) % n]; let nx = a[1] - b[1], nz = -(a[0] - b[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; return { x: p[0], z: p[1], nx, nz }; });
}
const hash = (v: number) => { const h = Math.sin(v) * 43758.5453; return h - Math.floor(h); };
const FLOWER = ['#e8a0b4', '#f3d06a', '#b79ad8', '#fbf0e4', '#e98a6a', '#93b1e2'];
function tier(m: Model, t: Tier, k: number, R: () => number, wet: [number, number, number][], under: Tier[]) {
  const P = outline(t), N = P.length, grass = (t.mat ?? 'grass') === 'grass', base = t.col ?? GRASS, LK = ROCK[t.wall ?? 'rock'], pal = LK.pal, sd = Math.round(t.s * 97) + k * 13;
  const ring = (part: Part, rows: ((i: number) => { p: V3; c: string | V3 })[], crease: number) => {
    const q = emptyG(); rows.forEach(f => { for (let i = 0; i < N; i++) { const v = f(i); q.p.push(...v.p); q.n.push(0, 1, 0); q.c.push(...lin(v.c)); } });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, e = b + N; q.i.push(a, b, c, b, e, c); } part.add(smoothNormals(q, crease), null);
  };
  // 頂面：微微隆起
  const K = Math.max(4, Math.ceil(Math.min(t.rx, t.rz) / (t.rows ? .4 : .55))), g: G = emptyG(), H = (e: number, _a = 0) => t.y + (t.peak ? .22 : t.dome ?? 0) * (1 - e * e);
  const put = (x: number, z: number, e: number) => { const a = Math.atan2(z - t.z, x - t.x); g.p.push(x, H(e, a), z); g.n.push(0, 1, 0); let c = mixHex(base, '#8fa268', grass ? .12 : 0); g.c.push(...lin(c)); };
  put(t.x, t.z, 0); for (let j = 1; j <= K; j++) for (let i = 0; i < N; i++) { const e = j / K; put(t.x + (P[i].x - t.x) * e, t.z + (P[i].z - t.z) * e, e); }
  for (let i = 0; i < N; i++) g.i.push(0, 1 + (i + 1) % N, 1 + i); for (let j = 1; j < K; j++) for (let i = 0; i < N; i++) { const a = 1 + (j - 1) * N + i, b = 1 + (j - 1) * N + (i + 1) % N, c = a + N, e = b + N; g.i.push(a, b, c, b, e, c); }
  if (t.peak) {
    const D = t.dome ?? 2, snow = t.wall === 'snow', c2 = m.part('cliff', 'rock'), w = Math.min(t.rx, t.rz), put2 = (x: number, z: number, r: number, h: number, q: number) => { const lean: [number, number] = [(R() - .5) * .14 * h, (R() - .5) * .14 * h]; pillar(c2, x, t.y - .2, z, r, h + .2, sd * 7 + q, LK, { d: .13, sharp: snow ? .86 : .56 + R() * .16, lean }); if (grass) { const n = Math.round(12 + r * 34); leaves(m.part('moss', 'foliage'), [x + lean[0], t.y + h - .04, z + lean[1]], [r * .5, .1 + r * .08, r * .46], n, .13, ['#8fa86f', '#a4bf7e', '#7d9a68'], 'pk' + sd + q); if (h > 1.4) leaves(m.part('moss', 'foliage'), [x + lean[0] * .3 + r * .55 * Math.cos(q * 2.1), t.y + h * .5, z + lean[1] * .3 + r * .55 * Math.sin(q * 2.1)], [r * .3, .1, r * .3], 14, .11, ['#8fa86f', '#a4bf7e'], 'pm' + sd + q); } };
    put2(t.x, t.z, w * .56, D, 0); const n = 6; for (let i = 0; i < n; i++) { const a = i / n * TAU + t.s + (R() - .5) * .5, e = .5 + R() * .16; put2(t.x + Math.cos(a) * t.rx * e, t.z + Math.sin(a) * t.rz * e, w * (.31 + R() * .11), D * (i % 2 ? .3 + R() * .16 : .5 + R() * .24), i + 1); }
  }
  const top = m.part('ground' + k, grass ? 'grass' : 'body'); top.add(smoothNormals(g, 80), null); (top as any).lodG = top.g; (top as any).lodK = true;
  const lip = m.part('turf' + k, grass ? 'grass' : 'body'), rag = P.map((_, i) => .5 + .5 * Math.sin(i * 1.9 + Math.sin(i * .7) * 2)), off = (i: number, o: number, y: number): V3 => [P[i].x + P[i].nx * o, t.y + y, P[i].z + P[i].nz * o], gd = grass ? mixHex(base, '#6f8a4c', .22) : mixHex(base, pal[1], .35);
  ring(lip, [i => ({ p: off(i, 0, 0), c: base }), i => ({ p: off(i, .06, -.02), c: mixHex(base, '#ffffff', .1) }), i => ({ p: off(i, .1, -.09), c: base }), i => ({ p: off(i, .1, -.17 - rag[i] * .1), c: gd }), i => ({ p: off(i, .06, -.24 - rag[i] * .2), c: gd }), i => ({ p: off(i, -.04, -.2 - rag[i] * .14), c: gd })], 70); (lip as any).lodG = lip.g; (lip as any).lodK = true;
  // 花田：沿著山坡一排一排，每朵花都是立體的
  if (t.rows) { const fl = m.part('flowers'), lf = m.part('leafrow', 'foliage'); for (let row = -20; row <= 20; row++) for (let x = t.x - t.rx * 1.2; x < t.x + t.rx * 1.2; x += .19) { const z = t.z + row * .4 + Math.sin(x * .7 + t.s) * .32, u = (x - t.x) / t.rx, v = (z - t.z) / t.rz, a = Math.atan2(v, u), e = Math.hypot(u, v) / wob(a, t.s); if (e > .9) continue; const X = x + (R() - .5) * .07, Z = z + (R() - .5) * .08, y = H(e), s = .07 + R() * .035, c = FLOWER[((row % 6) + 6) % 6]; if (R() < .4) lf.ico(.085, X, y + .04, Z, vary('#9db67c', R, .1), { det: 0 }); fl.ico(1, X, y + .1 + R() * .04, Z, vary(c, R, .08), { det: 0, sx: s, sy: s * .8, sz: s, ry: R() * 90 }); } }
  if (t.paddy) {
    const w = m.part('water', 'water'), wg = emptyG(); for (const e of [.35, .6, .8, .93]) for (let i = 0; i < N; i++) { wg.p.push(t.x + (P[i].x - t.x) * e, t.y + .05, t.z + (P[i].z - t.z) * e); wg.n.push(0, 1, 0); wg.c.push(...lin('#9cc7cf')); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; wg.i.push(a, b, a + N, b, b + N, a + N); } w.add(wg, null);
    const L: V3[] = P.filter((_, i) => i % 2 === 0).map(p => [t.x + (p.x - t.x) * .955, t.y + .03, t.z + (p.z - t.z) * .955]); m.part('bank').tube(L, .1, '#a9826a', { closed: true, rad: 6, seg: L.length * 2 });
    const rc = m.part('rice'); for (let i = 0; i < N; i++) for (const e of [.7, .8, .88]) { if (R() < .3) continue; const x = t.x + (P[i].x - t.x) * e, z = t.z + (P[i].z - t.z) * e; rc.cyl(.01, .06, .2 + R() * .06, x, t.y + .04, z, vary('#a9c070', R, .1), { seg: 4 }); rc.ico(.055, x, t.y + .25, z, vary('#e2c56c', R, .08), { det: 0 }); }
  }
  // 岩壁：直立的大塊岩面；懸空的底部往下收，垂著長短不一的岩錐
  const cl = m.part('cliff', 'rock'), hang = t.hang ?? 0, bot = hang ? t.y - hang : t.b!, h = t.y - bot, castle = t.wall === 'castle', per = P.reduce((a, p, i) => a + Math.hypot(p.x - P[(i + 1) % N].x, p.z - P[(i + 1) % N].z), 0), d = castle ? .1 : hang ? .23 : .17, M = Math.round(per / d / 2) * 2, E = Array.from({ length: M }, (_, i) => { const a = i / M * TAU, q = rim(t, a), b = rim(t, a + .02), c = rim(t, a - .02), nx = b[1] - c[1], nz = -(b[0] - c[0]), l = Math.hypot(nx, nz) || 1; return { x: q[0], z: q[1], nx: nx / l, nz: nz / l }; });
  const near = (p: V3) => wet.reduce((a, w) => Math.min(a, .12 + .88 * step(w[2] * .75, w[2] * 1.35, Math.hypot(p[0] - w[0], p[2] - w[1]))), 1), edge = (p: V3) => t.cut === undefined ? 1 : step(t.cut + .02, t.cut - .5, p[2]);
  const C2 = castle ? { size: .5, amp: .24, tall: .7, seed: sd, fine: .1, mask: (p: V3) => step(.05, .3, t.y - p[1]) } : { size: Math.max(.8, Math.min(1.35, h * .36)), amp: .82, tall: 2.1, seed: sd, fine: .3, mask: (p: V3) => step(.06, .75, t.y - p[1]) * near(p) * edge(p) };
  const soil: Look = { ...LK, tint: p => { const q = t.y - p[1], w = soft(p[0] * .9, 0, p[2] * .9, sd) * .16; if (!t.wall && q < .75) return ['#8a6552', (1 - step(.34 + w, .6 + w, q)) * .85]; return hang ? ['#5f5468', step(.6, hang, q) * .5] : null; } };
  if (!hang) { const rows = Math.max(5, Math.round(h / d / 2) * 2 + 1); rockGrid(cl, rows, M, true, (r, c) => { const v = r / (rows - 1), y = t.y - .1 - (h - .1) * v, e = E[c], o = flare(t, y) - (castle ? .02 : .16 * step(0, .3, v)); return [e.x + e.nx * o, y, e.z + e.nz * o]; }, C2, soil, { inside: [t.x, (t.y + bot) / 2, t.z] }); }
  else {
    const RR = (t.rx + t.rz) / 2, qv = (v: number) => Math.pow(Math.max(0, v - .14) / .86, 1.55), bowl = hang * .62, sp: [number, number, number, number][] = [[t.x + (R() - .5) * t.rx * .3, t.z + (R() - .5) * t.rz * .3 + (t.cut !== undefined ? -.4 : 0), RR * .42, hang * .5]]; const ns = Math.round(4 + RR); for (let i = 0; i < ns; i++) { const a = i * 2.4 + t.s, e = .34 + R() * .42; sp.push([t.x + Math.cos(a) * t.rx * e, t.z + Math.sin(a) * t.rz * e, RR * (.15 + R() * .13), hang * (.16 + R() * .26)]); }
    const drop = (x: number, z: number) => { let s = 0; for (const [a, b, r, l] of sp) { const u = 1 - Math.hypot(x - a, z - b) / r; if (u > 0) s += Math.pow(l * u * (.45 + .55 * u), 3); } return Math.cbrt(s); };
    /* 依實際長度平均分布橫排 */ const V: number[] = [0], S0: number[] = [0]; for (let i = 1; i <= 240; i++) { V.push(i / 240); S0.push(S0[i - 1] + Math.hypot((qv(V[i]) - qv(V[i - 1])) * RR, bowl / 240)); } const rows = Math.round(S0[240] / d / 2) * 2 + 1, vs = Array.from({ length: rows }, (_, r) => { const s = r / (rows - 1) * S0[240]; let i = S0.findIndex(x => x >= s - 1e-9); if (i < 1) i = 1; return V[i - 1] + (V[i] - V[i - 1]) * (s - S0[i - 1]) / (S0[i] - S0[i - 1]); });
    rockGrid(cl, rows, M, true, (r, c) => { const v = vs[r], q = Math.min(1, qv(v)), e = E[c], x0 = e.x - e.nx * .06, z0 = e.z - e.nz * .06, x = x0 + (t.x - x0) * q, z = z0 + (t.z - z0) * q; return [x, t.y - .1 - (bowl - .1) * v - drop(x, z) * step(0, .22, q), z]; }, C2, soil, { inside: [t.x, t.y - hang * .2, t.z] });
  }
  // 岩壁下的落石：大小成群，半埋在地裡
  if (!hang && !castle) { let q = R() * 2; while (q < per) { const i = Math.floor(q / per * M) % M, e = E[i]; q += .9 + R() * 2.6; if (t.cut !== undefined && e.z > t.cut - .5) continue; for (let j = 0; j < 1 + Math.floor(R() * 2.6); j++) { const s = (j ? .11 : .2) + R() * (j ? .12 : .3), o = flare(t, bot) + .06 + s * .5 + j * .16, w = (j - .5) * (.3 + R() * .2), x = e.x + e.nx * o - e.nz * w, z = e.z + e.nz * o + e.nx * w; if (wet.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] * .9) || /* 要有地面撐著 */ !under.some(u => Math.abs(u.y - bot) < .7 && depth(u, x, z) < .92)) continue; boulder(cl, x, bot + .2 + s * .22, z, [s * 1.2, s * (.7 + R() * .35), s], R() * 6, sd + i * 5 + j, LK, s > .26 ? 2 : 1); } } }
  if (grass && !t.wall && !t.peak) { const L = m.part('vine', 'foliage'); for (let i = 1; i < N; i += 4) { if (R() < .55) continue; const len = .3 + R() * R() * Math.min(2.4, h * .7), a = off(i, .15, -.1); for (let j = 0; j < len / .09; j++) { const y = a[1] - j * .09, o = (hang ? 0 : flare(t, y)) + .1 * step(0, .9, j * .09); L.ball(.05, .016, .034, a[0] + P[i].nx * o + Math.sin(j * 1.8) * .03, y, a[2] + P[i].nz * o, j % 2 ? '#8fa86f' : '#9db67c', { rx: 60, ry: j * 70, seg: 5 }); } } }
}
export function scenic(m: Model, id: string) {
  const S = SCENIC[id], R = rng('sc' + id); m.ground = false; m.aoDist = .9; m.lod = .4; const wet = S.falls.map(f => { const q = falling(S.tiers[f.t], f); return [q.x + q.nx * .4, q.z + q.nz * .4, f.w * .8 + .75] as [number, number, number]; }); S.tiers.forEach((t, k) => tier(m, t, k, R, wet, S.tiers.slice(0, k))); const p = m.part('details');
  const pool = (x: number, y: number, z: number, r: number, ice?: boolean) => { (ice ? m.part('ice') : m.part('water', 'water')).cyl(r, r, .03, x, y, z, ice ? '#cfe4f4' : '#9cc7cf', { seg: 24, r: .004 }); const n = Math.round(r * 13); for (let i = 0; i < n; i++) { const a = i / n * TAU, s = .07 + R() * .09; p.ico(1, x + Math.cos(a) * (r + .03), y + .01, z + Math.sin(a) * (r + .03), vary(C.stone, R, .16), { det: 1, sx: s * 1.2, sy: s * .75, sz: s, ry: R() * 180 }); } };
  S.falls.forEach((f, k) => {
    const t = S.tiers[f.t], q = falling(t, f), sx = -q.nz, sz = q.nx, h = t.y - f.to, sea = f.to < -5, out = (y: number) => (sea ? .14 + (t.y - y) * .035 : flare(t, y) + .3) + .12, w0 = f.w;
    pool(q.x - q.nx * (w0 * .75 + .15), t.y + .02 + (t.dome ?? 0) * .1, q.z - q.nz * (w0 * .75 + .15), w0 * .72, f.ice);
    const mat = f.ice ? m.part('ice') : m.part('water', 'water'), A = f.ice ? ['#dcecf8', '#c3daf0', '#eef7fd'] : ['#e8f6f6', '#c5e2e6', '#9cc7cf'];
    // 瀑布分成幾股，寬窄不同，比單片的布自然
    for (const [c, ww, dz] of [[0, 1, 0], [-.42, .34, .1], [.38, .42, .07]] as const) sheet(mat, (u, v) => {
      const e = Math.max(0, (v - .1) / .9), y = t.y + .035 - Math.pow(e, 1.18) * (h - .04), o = v < .1 ? -.35 + v * 3.5 : out(y) * Math.min(1, e * 7) + dz + Math.sin(u * 17 + c * 9) * .02, s = c * w0 * (1 + e * .18) + (u - .5) * w0 * ww * (1 + e * (sea ? .55 : .25)) + Math.sin(v * 8 + c * 5) * .02;
      return [q.x + q.nx * o + sx * s, y, q.z + q.nz * o + sz * s];
    }, ww === 1 ? 14 : 6, Math.max(14, Math.round(h * 3)), .02, (u, v) => Math.sin(u * 40 * ww + Math.sin(v * 6) * 1.6) > .5 ? A[0] : Math.sin(u * 23 * ww + 1) > .5 ? A[1] : A[2], 70);
    const F = out(f.to), bx = q.x + q.nx * F, bz = q.z + q.nz * F, foam = m.part('foam');
    if (!sea) {
      pool(q.x + q.nx * (F + w0 * .5), f.to + .02, q.z + q.nz * (F + w0 * .5), w0 * .95, f.ice);
      if (f.ice) for (let i = 0; i < 9; i++) p.cyl(.0, .06 + R() * .05, .5 + R() * .9, bx + sx * (i / 8 - .5) * w0 * 1.2, f.to + .3, bz + sz * (i / 8 - .5) * w0 * 1.2, '#dcecf8', { seg: 7 });
      const nx = S.falls[k + 1]; if (nx && S.tiers[nx.t].y === f.to) { const r = falling(S.tiers[nx.t], nx), a: V3 = [q.x + q.nx * (F + w0 * .8), f.to + .03, q.z + q.nz * (F + w0 * .8)], b: V3 = [r.x - r.nx * nx.w, f.to + .03, r.z - r.nz * nx.w], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; if (l > .1) sheet(mat, (u, v) => { const s = (u - .5) * w0 * .95, c = Math.sin(v * Math.PI) * .18; return [a[0] + dx * v - dz / l * (s + c), a[1], a[2] + dz * v + dx / l * (s + c)]; }, 4, Math.max(3, Math.round(l * 3)), .02, A[2]); }
    }
    if (!f.ice) for (let i = 0; i < 12 + w0 * 10; i++) { const s = (sea ? .16 : .06) + R() * (sea ? .24 : .1); foam.ball(s, s * .75, s, bx + sx * (R() - .5) * w0 * 1.35 + q.nx * R() * .3, f.to + (sea ? R() * .7 : .03 + R() * .08), bz + sz * (R() - .5) * w0 * 1.35 + q.nz * R() * .3, '#f3fbfd', { seg: 8 }); }
  });
  if (S.extra === 'pagoda') pagoda(m, S.tiers[1].x, S.tiers[1].y, S.tiers[1].z);
  if (S.extra === 'gate') torii(m, 0, 0, { s: 4.8 });
  if (S.extra === 'arch') {
    const pts: V3[] = [[-4.3, .6, -10.7], [-3.6, 2.8, -10.8], [-2.6, 5, -11], [-.6, 6.6, -11.2], [1.6, 6.2, -11.3], [3.3, 4.5, -11.3], [4.2, 3, -11.3]], cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), nr = 67, fr = cv.computeFrenetFrames(nr - 1), nc = 28; rockGrid(m.part('cliff', 'rock'), nr, nc, true, (r, c) => { const u = r / (nr - 1), b = c / nc * TAU, q = cv.getPointAt(u), w = 1.02 - Math.sin(u * Math.PI) * .36, v = q.clone().addScaledVector(fr.normals[r], Math.cos(b) * w).addScaledVector(fr.binormals[r], Math.sin(b) * w); return [v.x, v.y, v.z]; }, { size: .95, amp: .42, seed: 77, fine: .3 }, ROCK.star, { inside: [0, 1.5, -11] });
    for (let i = 0; i < 16; i++) { const s = i / 15 * 5.2 - 2.6; m.part('spark', 'glow').ico(.05 + R() * .05, s, 6.2 - Math.abs(s) * .55 + R() * .5, -10.5, '#fff2b8', { det: 0 }); }
  }
  if (S.extra === 'stairs') for (const [k, y0] of [[1, -.2], [2, 1.6]] as const) {
    const t = S.tiers[k], z1 = rim(t, Math.PI / 2)[1], n = Math.round((t.y - y0) / .15), st = (t.y - y0) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p.box(.56, .3, .27, -.57 + j * .57, y0 + (i + 1) * st - .3, z1 + .1 + (n - 1 - i) * .17, vary(C.stoneL, R, .1), { r: .02 });
    for (const s of [1, -1]) for (let i = 0; i < n; i += 2) p.box(.14, .5, .36, s * .94, y0 + (i + 1) * st - .22, z1 + .1 + (n - 1 - i) * .17, vary(C.stone, R, .1), { r: .03 });
    p.at({ y: t.y }, () => { }); m.parts.push(...toriiAt(z1 - .5, t.y, k === 1 ? 1.5 : 1.25, k));
  }
}
/** 把鳥居放到台地上 */
function toriiAt(z: number, y: number, s: number, k: number): Part[] { const t = new Model('t' + k); torii(t, 0, 0, { s }); for (const p of t.parts) { p.name = p.name + '_g' + k; for (let i = 0; i < p.g.p.length; i += 3) { p.g.p[i + 1] += y; p.g.p[i + 2] += z; } } return t.parts; }
/** 五重塔：每層屋頂逐漸縮小，頂端是金色相輪 */
export function pagoda(m: Model, x: number, y: number, z: number) {
  const p = m.part('details'), l = m.part('light_a', 'light'); p.box(2.3, .16, 2.3, x, y - .04, z, C.stone, { r: .03 }); p.box(1.95, .12, 1.95, x, y + .12, z, C.stoneL, { r: .03 }); let Y = y + .24;
  for (let i = 0; i < 5; i++) {
    const w = 1.25 - i * .13, h = i ? .44 : .6; m.part('wall').box(w - .06, h, w - .06, x, Y, z, '#f4ead9', { r: .01 }); for (const a of [-1, 1]) for (const b of [-1, 1]) p.cyl(.045, .045, h, x + a * (w / 2 - .02), Y, z + b * (w / 2 - .02), C.red, { seg: 10 });
    for (let s = 0; s < 4; s++) p.at({ x, z, y: Y, ry: s * 90 }, q => { for (const e of [-1, 1]) q.cyl(.03, .03, h, e * w * .17, 0, w / 2 - .02, C.red, { seg: 8 }); q.box(w, .045, .05, 0, h - .05, w / 2 - .02, C.red, { r: .008 }); q.box(w, .045, .05, 0, 0, w / 2 - .02, C.red, { r: .008 }); q.box(w + .34, .03, .2, 0, -.03, w / 2 + .08, C.woodD, { r: .008 }); q.box(w + .36, .03, .025, 0, .13, w / 2 + .17, C.red, { r: .006 }); for (let e = 0; e < 6; e++) q.box(.022, .14, .022, (e / 5 - .5) * (w + .3), 0, w / 2 + .17, C.red, { r: .004 }); for (const e of [-1, 1]) q.box(w * .2, .07, .1, e * w * .3, h - .12, w / 2 + .03, C.gold, { r: .01 }); });
    for (let s = 0; s < 4; s++) l.at({ x, z, y: Y, ry: s * 90 }, q => q.box(w * .28, h * .56, .02, 0, h * .2, w / 2 - .015, '#fbe3a8', { r: .004 }));
    Y += h; const rw = w + 1.05 - i * .04; roof(m, { w: rw, d: rw, y: Y - .02, x, z, rise: i === 4 ? .5 : .3, kind: 'hip', ridge: i === 4 ? .06 : w * .36, col: C.roof, tw: .26, tl: .26, up: .13, oni: false }, 'roof' + i); Y += i === 4 ? .44 : .2;
  }
  p.cyl(.07, .1, .1, x, Y, z, C.gold, { seg: 14 }); p.cyl(.018, .024, 1.15, x, Y + .08, z, C.gold, { seg: 8 }); for (let i = 0; i < 8; i++) p.torus(.1 - i * .006, .016, x, Y + .24 + i * .085, z, C.gold, { rx: 90, seg: 16, rad: 5 }); p.ball(.05, .07, .05, x, Y + 1.24, z, C.gold, { seg: 10 });
}
