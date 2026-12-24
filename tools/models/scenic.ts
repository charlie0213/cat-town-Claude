// Made by Claude — 壯觀地景的建模：一層層台地、岩壁、會流動的瀑布、梯田、花丘、石垣、五重塔
import { SCENIC, Tier, falling, flare, rim, wob } from '../../src/data/scenic';
import { G, Model, Part, V3, emptyG, lin, mixHex, smoothNormals } from './lib/geo';
import { C, rng, roof, sheet, vary } from './lib/kit';
import { TAU, torii } from './lib/props';
type P2 = { x: number; z: number; nx: number; nz: number };
const GRASS = '#a9b87c', SNOW = ['#e6edf7', '#d3deee'];
const ROCK: Record<string, string[]> = { rock: ['#c0a48c', '#cbb8ac', '#b5a8aa', '#c2b6b6', '#a99da8', '#b4a8b0'], castle: ['#b4aaa2', '#a89e9a', '#bcb2a8', '#a39a99'], snow: ['#c3cddd', '#a9b5cb', '#b7c3d6', '#98a5be'], star: ['#8a86b8', '#7772a8', '#9a95c6', '#6c6aa0'] };
function outline(t: Tier): P2[] {
  const n = Math.max(26, Math.round((t.rx + t.rz) * Math.PI / .34)), q = Array.from({ length: n }, (_, i) => rim(t, i / n * TAU));
  return q.map((p, i) => { const a = q[(i + 1) % n], b = q[(i + n - 1) % n]; let nx = a[1] - b[1], nz = -(a[0] - b[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; return { x: p[0], z: p[1], nx, nz }; });
}
const hash = (v: number) => { const h = Math.sin(v) * 43758.5453; return h - Math.floor(h); };
const FLOWER = ['#e8a0b4', '#f3d06a', '#b79ad8', '#fbf0e4', '#e98a6a', '#93b1e2'];
function tier(m: Model, t: Tier, k: number, R: () => number, wet: [number, number, number][]) {
  const P = outline(t), N = P.length, grass = (t.mat ?? 'grass') === 'grass', base = t.col ?? GRASS, pal = ROCK[t.wall ?? 'rock'];
  const ring = (part: Part, rows: ((i: number) => { p: V3; c: string | V3 })[], crease: number) => {
    const q = emptyG(); rows.forEach(f => { for (let i = 0; i < N; i++) { const v = f(i); q.p.push(...v.p); q.n.push(0, 1, 0); q.c.push(...lin(v.c)); } });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, e = b + N; q.i.push(a, b, c, b, e, c); } part.add(smoothNormals(q, crease), null);
  };
  // 頂面：微微隆起
  const K = Math.max(4, Math.ceil(Math.min(t.rx, t.rz) / (t.rows ? .4 : .55))), g: G = emptyG(), H = (e: number, a = 0) => t.y + (t.peak ? .35 : t.dome ?? 0) * (t.peak ? Math.pow(1 - e, 1.15) * (1 + (e > .02 ? .34 : 0) * Math.abs(Math.sin(a * 2.5 + t.s)) * e) : 1 - e * e);
  const put = (x: number, z: number, e: number) => { const a = Math.atan2(z - t.z, x - t.x); g.p.push(x, H(e, a), z); g.n.push(0, 1, 0); let c = mixHex(base, '#8fa268', grass ? .12 : 0); if (t.peak) c = mixHex(pal[Math.floor(e * 6 + Math.sin(a * 3)) % pal.length < 0 ? 0 : Math.floor(e * 6 + Math.abs(Math.sin(a * 3))) % pal.length], '#6a5f70', .08); g.c.push(...lin(c)); };
  put(t.x, t.z, 0); for (let j = 1; j <= K; j++) for (let i = 0; i < N; i++) { const e = j / K; put(t.x + (P[i].x - t.x) * e, t.z + (P[i].z - t.z) * e, e); }
  for (let i = 0; i < N; i++) g.i.push(0, 1 + (i + 1) % N, 1 + i); for (let j = 1; j < K; j++) for (let i = 0; i < N; i++) { const a = 1 + (j - 1) * N + i, b = 1 + (j - 1) * N + (i + 1) % N, c = a + N, e = b + N; g.i.push(a, b, c, b, e, c); }
  if (t.peak) { const D = t.dome ?? 2, snow = t.wall === 'snow', c2 = m.part('cliff'), nn = 15; for (let i = 0; i < nn; i++) { const e = i ? Math.sqrt(i / nn) * .8 : 0, a = i * 2.4 + t.s, x = t.x + Math.cos(a) * t.rx * e, z = t.z + Math.sin(a) * t.rz * e, hh = D * (1 - e * .86) * (i ? .72 + R() * .34 : 1), r = Math.min(t.rx, t.rz) * (.36 - e * .1) * (.85 + R() * .35), lean: [number, number] = [(R() - .5) * .12 * hh, (R() - .5) * .12 * hh]; let y = t.y - .15, q = r * 1.25; const n = Math.max(3, Math.round(hh / .55)); for (let j = 0; j < n; j++) { const v = (j + 1) / n, r2 = r * (1.25 - .95 * Math.pow(v, 1.3)) * (.92 + R() * .16), l = hh / n; c2.cyl(r2, q * 1.02, l + .04, x + lean[0] * v, y, z + lean[1] * v, vary(snow && j > n * .3 ? SNOW[j % 2] : pal[(j + i) % pal.length], R, .09), { seg: 7, r: Math.min(.05, r2 * .2), ry: i * 40 + j * 13, crease: 22 } as any); if (grass && j < n - 1 && R() < .5) m.part('moss', 'foliage').ball(q * .62, .09, q * .5, x + lean[0] * v + (R() - .5) * q * .5, y + l + .02, z + lean[1] * v + q * .45, vary('#9db67c', R, .1), { seg: 9 }); y += l; q = r2 * .86; } c2.ico(1, x + lean[0], y + .02, z + lean[1], snow ? '#f3f7fc' : vary(pal[1], R, .08), { det: 1, sx: q * .95, sy: q * 1.1, sz: q * .95, ry: R() * 90 }); } }
  const top = t.peak ? m.part('cliff') : m.part('ground' + k, grass ? 'grass' : 'body'); top.add(smoothNormals(g, t.peak ? 24 : 80), null); if (!t.peak) { (top as any).lodG = top.g; (top as any).lodK = true; }
  const lip = m.part('turf' + k, grass ? 'grass' : 'body'), rag = P.map((_, i) => .5 + .5 * Math.sin(i * 1.9 + Math.sin(i * .7) * 2)), off = (i: number, o: number, y: number): V3 => [P[i].x + P[i].nx * o, t.y + y, P[i].z + P[i].nz * o], gd = grass ? mixHex(base, '#6f8a4c', .22) : mixHex(base, pal[1], .35);
  if (!t.peak) ring(lip, [i => ({ p: off(i, 0, 0), c: base }), i => ({ p: off(i, .06, -.02), c: mixHex(base, '#ffffff', .1) }), i => ({ p: off(i, .1, -.09), c: base }), i => ({ p: off(i, .1, -.17 - rag[i] * .1), c: gd }), i => ({ p: off(i, .06, -.24 - rag[i] * .2), c: gd }), i => ({ p: off(i, -.04, -.2 - rag[i] * .14), c: gd })], 70);
  // 花田：沿著山坡一排一排，每朵花都是立體的
  if (t.rows) { const fl = m.part('flowers'), lf = m.part('leafrow', 'foliage'); for (let row = -20; row <= 20; row++) for (let x = t.x - t.rx * 1.2; x < t.x + t.rx * 1.2; x += .19) { const z = t.z + row * .4 + Math.sin(x * .7 + t.s) * .32, u = (x - t.x) / t.rx, v = (z - t.z) / t.rz, a = Math.atan2(v, u), e = Math.hypot(u, v) / wob(a, t.s); if (e > .9) continue; const X = x + (R() - .5) * .07, Z = z + (R() - .5) * .08, y = H(e), s = .07 + R() * .035, c = FLOWER[((row % 6) + 6) % 6]; if (R() < .4) lf.ico(.085, X, y + .04, Z, vary('#9db67c', R, .1), { det: 0 }); fl.ico(1, X, y + .1 + R() * .04, Z, vary(c, R, .08), { det: 0, sx: s, sy: s * .8, sz: s, ry: R() * 90 }); } }
  if (t.paddy) {
    const w = m.part('water', 'water'), wg = emptyG(); for (const e of [.35, .6, .8, .93]) for (let i = 0; i < N; i++) { wg.p.push(t.x + (P[i].x - t.x) * e, t.y + .05, t.z + (P[i].z - t.z) * e); wg.n.push(0, 1, 0); wg.c.push(...lin('#9cc7cf')); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; wg.i.push(a, b, a + N, b, b + N, a + N); } w.add(wg, null);
    const L: V3[] = P.filter((_, i) => i % 2 === 0).map(p => [t.x + (p.x - t.x) * .955, t.y + .03, t.z + (p.z - t.z) * .955]); m.part('bank').tube(L, .1, '#a9826a', { closed: true, rad: 6, seg: L.length * 2 });
    const rc = m.part('rice'); for (let i = 0; i < N; i++) for (const e of [.7, .8, .88]) { if (R() < .3) continue; const x = t.x + (P[i].x - t.x) * e, z = t.z + (P[i].z - t.z) * e; rc.cyl(.01, .06, .2 + R() * .06, x, t.y + .04, z, vary('#a9c070', R, .1), { seg: 4 }); rc.ico(.055, x, t.y + .25, z, vary('#e2c56c', R, .08), { det: 0 }); }
  }
  // 岩壁：直立岩塊與一層層的紋理
  const cl = m.part('cliff'), hang = t.hang ?? 0, bot = hang ? t.y - hang : t.b!, h = t.y - bot, rows: ((i: number) => { p: V3; c: string | V3 })[] = [], bk = t.wall === 'castle' ? .46 : .8;
  const block = (i: number, s: number) => { const p = P[i], u = Math.atan2(p.z - t.z, p.x - t.x) * (t.rx + t.rz) * .5 / bk + s * (t.wall === 'castle' ? .5 : .23); return hash(Math.floor(u) * 91.7 + s * 37.1 + k * 11.3); };
  const n = Math.max(2, Math.round(h / (t.wall === 'castle' ? .3 : .62)));
  const shrink = (v: number) => Math.pow(Math.max(0, v - .12) / .88, 1.7) * .9;
  for (let s = 0; s < n; s++) for (const e of [0, 1]) rows.push(i => {
    const v = (s + e) / n, y0 = t.y - .1 - (h - .1) * v, big = block(i, Math.floor(s / 2)), small = block(i, s + 50), o = (t.wall === 'castle' ? .02 + small * .05 : -.05 + big * .3 + small * .1) + (hang ? -.04 : flare(t, y0)), wv = (s === 0 && !e) || (s === n - 1 && e) ? 0 : Math.sin(P[i].x * 1.7 + s) * .05 + Math.sin(P[i].z * 2.1 + s * 2) * .05;
    let x = P[i].x + P[i].nx * o, z = P[i].z + P[i].nz * o; if (hang) { const q = Math.min(.97, shrink(v) * (.85 + hash(i * 3.3 + s) * .3)); x += (t.x - x) * q; z += (t.z - z) * q; }
    return { p: [x, y0 + wv, z], c: vary(mixHex(s === 0 && t.wall === undefined ? '#8a6552' : pal[(s + (big > .6 ? 1 : 0)) % pal.length], '#6a5f70', hang ? v * .5 : .06), () => hash(Math.floor(i / 2) * 7.7 + s * 13.1), .08) };
  });
  if (hang) rows.push(() => ({ p: [t.x, bot - .5, t.z], c: '#6d6473' })); ring(cl, rows, t.wall === 'castle' ? 20 : 28);
  if (!hang) for (let i = 0; i < N; i += 2) { if (R() < .35 || (t.cut !== undefined && P[i].z > t.cut - .1)) continue; const s = .12 + R() * R() * .42, o = flare(t, bot) + s * .4; cl.ico(1, P[i].x + P[i].nx * o, bot + .22 + s * .2, P[i].z + P[i].nz * o, vary(pal[Math.floor(R() * pal.length)], R, .1), { det: 1, sx: s * 1.15, sy: s * .85, sz: s, ry: R() * 180, rz: (R() - .5) * 30 }); }
  else for (let i = 0; i < N; i += 3) { if (R() < .45) continue; const v = R() * .6, y = t.y - .6 - v * h, q = shrink((t.y - y) / h), s = .16 + R() * .34; cl.ico(1, P[i].x + (t.x - P[i].x) * q, y, P[i].z + (t.z - P[i].z) * q, vary(pal[Math.floor(R() * pal.length)], R, .12), { det: 1, sx: s * 1.2, sy: s * .9, sz: s, ry: R() * 180 }); }
  // 直立的岩柱：打破一層一層的整齊感
  if (t.wall !== 'castle' && !hang && h > 1.2) for (let i = Math.floor(R() * 3); i < N; i += 3 + Math.floor(R() * 4)) { if (t.cut !== undefined && P[i].z > t.cut - .1) continue; const hh = h * (.42 + R() * .62), s = .22 + R() * .3 + h * .035, o = flare(t, bot + hh * .5) * .8 - s * .3; if (wet.some(w => Math.hypot(P[i].x - w[0], P[i].z - w[1]) < w[2])) continue; /* 兩三根高低不同的六角柱擠在一起 */ for (let j = 0; j < 3; j++) { const q = (j - 1) * s * 1.05, l = Math.min(h * .97, hh * (j === 1 ? 1 : .55 + R() * .35)), r = s * (.62 + R() * .2); cl.cyl(r * .86, r * 1.08, l, P[i].x + P[i].nx * o - P[i].nz * q, bot - .05, P[i].z + P[i].nz * o + P[i].nx * q, vary(pal[Math.floor(R() * pal.length)], R, .08), { seg: 6, r: r * .16, ry: R() * 60, crease: 20 } as any); } }
  if (grass && !t.wall && !t.peak) { const L = m.part('vine', 'foliage'); for (let i = 1; i < N; i += 4) { if (R() < .55) continue; const len = .3 + R() * R() * Math.min(2.4, h * .7), a = off(i, .16, -.1); for (let j = 0; j < len / .09; j++) { const y = a[1] - j * .09, o = hang ? 0 : flare(t, y); L.ball(.05, .016, .034, a[0] + P[i].nx * o + Math.sin(j * 1.8) * .03, y, a[2] + P[i].nz * o, j % 2 ? '#8fa86f' : '#9db67c', { rx: 60, ry: j * 70, seg: 5 }); } } }
}
export function scenic(m: Model, id: string) {
  const S = SCENIC[id], R = rng('sc' + id); m.ground = false; m.aoDist = .9; m.lod = .4; const wet = S.falls.map(f => { const q = falling(S.tiers[f.t], f); return [q.x + q.nx * .4, q.z + q.nz * .4, f.w * .8 + .75] as [number, number, number]; }); S.tiers.forEach((t, k) => tier(m, t, k, R, wet)); const p = m.part('details');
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
    const a = m.part('cliff'), pts: V3[] = [[-3.6, 2.4, -10.8], [-2.7, 5, -11], [-.6, 6.7, -11.2], [1.6, 6.2, -11.3], [3.2, 4.6, -11.3]]; a.tube(pts, t => .85 - Math.sin(t * Math.PI) * .32 + Math.sin(t * 23) * .06, '#807cb0', { seg: 30, rad: 10 });
    for (let i = 0; i < 26; i++) { const t = i / 26, j = Math.min(3, Math.floor(t * 4)), e = t * 4 - j, A = pts[j], B = pts[j + 1], s = .25 + R() * .3; a.ico(1, A[0] + (B[0] - A[0]) * e + (R() - .5) * .7, A[1] + (B[1] - A[1]) * e + (R() - .5) * .7, A[2] + (R() - .5) * .8, vary('#8a86b8', R, .12), { det: 1, sx: s, sy: s, sz: s, ry: R() * 180 }); }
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
