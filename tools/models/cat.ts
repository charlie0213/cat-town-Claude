// Made by Claude — 貓咪造型產生器：共用骨架，各自的體型、花色、臉部與服裝
import * as THREE from 'three';
import { G, Part, V3, emptyG, lin, mixHex, smoothNormals } from './lib/geo';
import { F, Paint, Prim, Soft, Surf, cone, ell, grad, paint, rigid, rotF, skin, smax, smin, surfaceNets, toG } from './lib/sdf';
import { Bone, SkinPart, mergeG } from './lib/glb';

export const CAT_SCALE = .034; // 1 格 = 2 公尺；貓咪比真實略大一點，保留可愛感
export interface Shape { fat: number; leg: number; head: number; len: number; ear: 'normal' | 'big' | 'fold' | 'round' | 'tuft' | 'leaf'; earS: number; tail: 'normal' | 'fluffy' | 'stub' | 'nine' | 'whale' | 'cloud' | 'long' | 'leaf' | 'curl'; fluff: number; curly: number; cloudy: number; cheek: number }
export interface Look { base: string; toe?: string; ear?: string; eye: [string, string]; nose?: string; pad?: string; mouth?: string; lash?: boolean; sleepy?: boolean; brow?: string; whisk?: string; layers: (b: Cat) => Paint[]; soft?: (b: Cat) => Soft[]; blush?: number; extra?: (b: Cat) => void; mat?: string; fang?: boolean }
export const DEF: Shape = { fat: 1, leg: 1, head: .88, len: 1, ear: 'normal', earS: 1, tail: 'normal', fluff: 0, curly: 0, cloudy: 0, cheek: 1 };

export const uni = (...f: F[]): F => (x, y, z) => { let d = 1e9; for (const g of f) d = Math.min(d, g(x, y, z)); return d; };
export const sub = (a: F, b: F): F => (x, y, z) => Math.max(a(x, y, z), -b(x, y, z));
export const and = (a: F, b: F): F => (x, y, z) => Math.max(a(x, y, z), b(x, y, z));
export const mirror = (f: F): F => (x, y, z) => f(Math.abs(x), y, z);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const wob = (f: F, a = .08, k = 3): F => (x, y, z) => f(x, y, z) + a * (Math.sin(x * k + 1.3) * Math.cos(z * k * 1.1) + Math.sin(y * k * 1.2 + z));

export class Cat {
  s: Shape; bones: Bone[] = []; prims: Prim[] = []; f!: F; fMain!: F; fEar!: F; fBody!: F; P: Record<string, number>; parts: SkinPart[] = []; names: string[] = []; tailPts: V3[] = []; cell = .225;
  constructor(public id: string, shape: Partial<Shape>, public look: Look) {
    const s = this.s = { ...DEF, ...shape }; const len = s.len, fy = .6 + .4 * s.fat, ry = 1.3 * fy, by = 2.45 * s.leg + ry, bx = 1.22 * s.fat, front = 1.5 * len, rear = -2.35 * len;
    this.P = { by, bx, ry, fy, len, leg: s.leg, front, rear, hy: by + 1.5 + .62 * s.head, hz: front + 1.42, lx: .66 * (.55 + .45 * s.fat) };
    this.skeleton(); this.shape();
  }
  skeleton() {
    const { by, hy, hz, leg, front, rear, lx, ry, bx } = this.P, s = this.s, hd = s.head; const B = (name: string, parent: string | null, x: number, y: number, z: number, scale?: number) => this.bones.push({ name, parent, pos: [x, y, z], scale });
    B('root', null, 0, 0, 0); B('body', 'root', 0, 0, 0); B('hips', 'body', 0, by + .25, rear); B('spine', 'hips', 0, by + .3, rear * .3); B('chest', 'spine', 0, by + .25, front * .55); B('neck', 'chest', 0, by + .55, front + .25); B('head', 'neck', 0, hy - .45, hz - .5);
    B('earL', 'head', .85 * hd, hy + 1.0 * hd, hz - .15); B('earR', 'head', -.85 * hd, hy + 1.0 * hd, hz - .15);
    this.P.ex = .7 * hd; this.P.ey = hy + .06 * hd; const ez = hz + 1.2 * hd; for (const [n, x] of [['eyeL', 1], ['eyeR', -1]] as const) { B(n, 'head', x * this.P.ex, this.P.ey, ez); B(n.replace('eye', 'eyeH'), 'head', x * this.P.ex, this.P.ey, ez, .001); } B('mouth', 'head', 0, hy - .66 * hd, hz + 1.5 * hd, .001);
    const sh = by - .15, wr = .62 * Math.min(1, leg), el = wr + (sh - wr) * .5; const hp = by - .05, hk = 1.3 * leg, kn = hk + (hp - hk) * .42;
    for (const [a, q] of [['L', 1], ['R', -1]] as const) { B('arm' + a, 'chest', q * lx, sh, front); B('fore' + a, 'arm' + a, q * lx, el, front - .36); B('paw' + a, 'fore' + a, q * lx, wr, front + .02); B('leg' + a, 'hips', q * lx * 1.08, hp, rear + .1); B('shin' + a, 'leg' + a, q * lx * 1.15, kn, rear + .72); B('foot' + a, 'shin' + a, q * lx * 1.1, hk, rear - .5); B('toe' + a, 'foot' + a, q * lx * 1.1, .4, rear - .22); }
    const ty = by + .62 * s.fat * .9, tz = rear - 1.22 * (.55 + .45 * s.fat); const L = s.tail === 'stub' ? .26 : s.tail === 'long' ? 1.12 : s.tail === 'whale' ? .8 : .95; const T = this.tailPts = ([[0, 0], [.1, -.95], [.62, -1.72], [1.5, -2.05], [2.4, -1.85]] as const).map(([y, z]) => [0, ty + y * L, tz + z * L] as V3); T.forEach((p, i) => B('tail' + (i + 1), i ? 'tail' + i : 'hips', ...p));
    B('at_head', 'head', 0, hy + 1.38 * hd, hz - .1); B('at_face', 'head', 0, this.P.ey, hz + 1.35 * hd); B('at_neck', 'neck', 0, by + .95, front + .62); B('at_back', 'chest', 0, by + ry * .98, front * .1); B('at_waist', 'spine', bx, by, -.4); B('at_tail', 'tail4', ...T[3]); B('at_mouth', 'head', 0, hy - .62 * hd, hz + 1.7 * hd);
    B('at_pawFL', 'pawL', lx, .5, front + .1); B('at_pawFR', 'pawR', -lx, .5, front + .1); B('at_pawBL', 'toeL', lx * 1.1, .5, rear - .14); B('at_pawBR', 'toeR', -lx * 1.1, .5, rear - .14);
    this.names = this.bones.map(b => b.name);
  }
  bone(n: string) { return this.bones.find(b => b.name === n)!.pos; }
  shape() {
    const { by, hy, hz, bx, ry, fy, leg, front, rear, lx, len } = this.P, s = this.s; const A = (bone: string, f: F, k: number) => this.prims.push({ bone, f, k }); const hd = s.head; const B = (n: string) => this.bone(n);
    // 軀幹：胸腔、腰腹、臀部，背線平順
    A('hips', ell(0, by + .02, rear + .25, bx * 1.0, ry * 1.0, 1.6), .3); A('spine', ell(0, by - .04, rear * .28, bx * .98, ry * .97, 1.9 * len), .8); A('chest', ell(0, by + .02, front * .62, bx * .95, ry * 1.02, 1.62), .8);
    A('neck', cone([0, by + .45, front + .1], [0, hy - .55, hz - .45], 1.02 * fy, .92 * hd), .7);
    // 頭：圓顱、臉頰、短吻
    A('head', ell(0, hy + .1, hz - .12, 1.58 * hd, 1.34 * hd, 1.44 * hd), .45); A('head', mirror(ell(.66 * hd, hy - .42 * hd, hz + .4 * hd, .86 * s.cheek * hd, .7 * hd, .82 * hd)), .5); A('head', cone([0, hy + .1 * hd, hz + .95 * hd], [0, hy - .34 * hd, hz + 1.4 * hd], .52 * hd, .27 * hd), .35); A('head', mirror(ell(.25 * hd, hy - .52 * hd, hz + 1.3 * hd, .37 * hd, .3 * hd, .4 * hd)), .16); A('head', ell(0, hy - .78 * hd, hz + 1.05 * hd, .42 * hd, .26 * hd, .42 * hd), .25);
    const ex = .86 * hd, eyy = hy + .92 * hd, e = s.earS * hd, ez = hz - .1; const ear = (sx: number): F => {
      const X = sx * ex; if (s.ear === 'fold') return rotF(ell(X, eyy + .28 * e, ez + .4 * e, .55 * e, .17 * e, .5 * e), [X, eyy, ez], 30, 0, -sx * 26);
      if (s.ear === 'round') return ell(X * 1.05, eyy + .34 * e, ez, .6 * e, .66 * e, .27 * e);
      const tip = s.ear === 'big' ? 1.75 : 1.38; const f = cone([X, eyy - .15, ez], [X + sx * .34 * e, eyy + tip * e, ez - .1], .7 * e, .1 * e, .42); return s.ear === 'leaf' ? (x, y, z) => f(x, y, z) + .05 * Math.sin(y * 11) : f;
    }; A('earL', ear(1), .2); A('earR', ear(-1), .2);
    if (s.ear === 'tuft') for (const q of [1, -1]) A(q > 0 ? 'earL' : 'earR', cone([q * (ex + .3 * e), eyy + 1.3 * e, ez - .08], [q * (ex + .46 * e), eyy + 1.8 * e, ez - .15], .13, .06), .1);
    // 四肢：肩肘腕、髖膝踝，腳掌渾圓
    const pr = .43 * (.8 + .2 * s.fat); for (const [a, q] of [['L', 1], ['R', -1]] as const) {
      const S = B('arm' + a), E = B('fore' + a), W = B('paw' + a), H = B('leg' + a), K = B('shin' + a), F2 = B('foot' + a);
      A('arm' + a, ell(S[0] * 1.02, S[1] - .1, S[2] - .1, .5 * fy, .95, .72), .4); A('arm' + a, cone([S[0], S[1] - .5, S[2] - .1], E, .5 * fy, .4), .35); A('fore' + a, cone(E, W, .4, .32), .22); A('paw' + a, uni(cone(W, [W[0], .38, W[2] + .1], .32, .33), ell(W[0], .37, W[2] + .34, pr, .34, pr * 1.28)), .18);
      A('leg' + a, ell(H[0] * 1.12, H[1] - .35, H[2] + .3, .56 * fy, 1.15 * fy, 1.05), .45); A('leg' + a, cone([H[0] * 1.06, H[1] - .7, H[2] + .35], K, .62 * fy, .46), .35); A('shin' + a, cone(K, F2, .44, .28), .25); A('foot' + a, cone(F2, [F2[0], .42, F2[2] + .28], .28, .3), .2); A('toe' + a, ell(F2[0], .37, F2[2] + .55, pr, .34, pr * 1.35), .18);
    }
    // 尾巴
    const T = this.tailPts; const r = s.tail === 'whale' ? [.7, .55, .42, .3, .24] : s.tail === 'fluffy' ? [.38, .58, .78, .76, .24] : s.tail === 'cloud' ? [.45, .6, .72, .74, .55] : s.tail === 'stub' ? [.45, .5, .5, .48, .4] : [.36, .32, .3, .28, .22];
    if (s.tail === 'nine') { for (let k = 0; k < 9; k++) { const an = (k - 4) * 15 * Math.PI / 180, o = (i: number, m: number): V3 => { const dy = (T[i][1] - T[0][1]) * 1.25 + i * .42; return [Math.sin(an) * dy * 1.35 * m, T[0][1] + Math.cos(an) * dy, T[i][2] + Math.abs(k - 4) * .12]; }; const q = [T[0], o(1, .8), o(2, 1), o(3, 1), o(4, 1.02)] as V3[]; for (let i = 0; i < 4; i++) A('tail' + (i + 1), cone(q[i], q[i + 1], [.2, .3, .46, .5][i], [.3, .46, .5, .12][i]), .12); } }
    else { for (let i = 0; i < 4; i++) A('tail' + (i + 1), cone(T[i], T[i + 1], r[i], r[i + 1]), .28); if (s.tail === 'whale') for (const q of [1, -1]) A('tail5', rotF(ell(T[4][0] + q * .85, T[4][1] + .1, T[4][2] - .12, 1.0, .2, .5), T[4], 35, q * 22, q * 14), .25); if (s.tail === 'leaf') A('tail5', rotF(ell(T[4][0], T[4][1] + .4, T[4][2], .85, 1.0, .19), T[4], -14, 0, 0), .15); if (s.tail === 'curl') A('tail5', cone(T[4], [0, T[4][1] + .05, T[4][2] + .7], .3, .22), .2); }
    // 蓬毛
    const fl = Math.max(s.fluff, .22); for (const q of [1, -1]) for (const [yy, l] of [[-.38, .3], [-.72, .24]]) A('head', cone([q * 1.18 * s.cheek * hd, hy + yy * hd, hz + .15], [q * (1.36 * s.cheek + l * fl * 1.5) * hd, hy + (yy - .22) * hd, hz - .05], .32, .1), .22);
    if (s.fluff > 0) { A('neck', ell(0, by + .55, front + .72, bx * (.86 + .18 * s.fluff), 1.15, .82 + .2 * s.fluff), .5); for (const [x, y] of [[0, -.75], [.45, -.45], [-.45, -.45], [.82, -.02], [-.82, -.02]]) A('neck', cone([x * .8, by + .5 + y * .5, front + 1.05], [x, by + .15 + y, front + 1.35 - Math.abs(x) * .3], .5 * s.fluff, .2), .42); A('hips', ell(0, by + .05, rear + .1, bx * 1.08, ry * 1.08, 1.5), .4); A('spine', ell(0, by - .55, rear * .2, bx * .85, ry * .85, 2.0 * len), .4); }
    if (s.cloudy > 0) for (let i = 0; i < 40; i++) { const u = (i + .5) / 40 * 2 - 1, a = i * 2.4, q = Math.sqrt(1 - u * u); const z = -.45 + u * 3.0; A(z < -1.4 ? 'hips' : z > .8 ? 'chest' : 'spine', ell(Math.cos(a) * bx * (.55 + .4 * q), by + .1 + Math.sin(a) * ry * (.55 + .4 * q), z, .58, .55, .58), .16); }
    const curl = s.curly; const all = (ps: Prim[]): F => (x, y, z) => { let d = 1e9; for (const p of ps) d = smin(d, p.f(x, y, z), p.k); if (curl && d < .4) { const face = Math.hypot(x / 1.2, (y - hy + .2) / 1.0, (z - hz - 1.35) / .9) - 1; d -= .085 * curl * clamp(face * 3) * (Math.sin(x * 5) * Math.sin(y * 5 + .6) + Math.sin(z * 5 + y * 2.4)); } return d; };
    this.f = all(this.prims); this.fMain = all(this.prims.filter(p => !p.bone.startsWith('ear'))); this.fEar = all(this.prims.filter(p => p.bone.startsWith('ear'))); this.fBody = all(this.prims.filter(p => ['hips', 'spine', 'chest', 'neck'].includes(p.bone)));
  }
  bounds(): [V3, V3] { const { hy, hz, bx } = this.P; const big = this.s.tail === 'nine' ? 5.4 : this.s.tail === 'whale' ? 2.4 : 0, hd = this.s.head; const X = Math.max(1.9 * hd * Math.max(1, this.s.cheek * .95), bx * 1.2) + .7; return [[-Math.max(X, big), -.12, this.tailPts[3][2] - 1.5], [Math.max(X, big), Math.max(hy + (1.3 + 1.75 * this.s.earS) * hd, this.s.tail === 'nine' ? this.tailPts[4][1] + 3 : this.tailPts[4][1] + 1.6) + .3, hz + 2.1 * hd]]; }
  /** 沿 -z 投射到臉部表面 */
  face(x: number, y: number, f = this.f): V3 { let z = 6; for (let i = 0; i < 90; i++) { const d = f(x, y, z); if (d < .004) break; z -= Math.max(d * .8, .004); } return [x, y, z]; }
  /** 沿 -y 投射到頂部表面 */
  top(x: number, z: number, f = this.f): V3 { let y = 9; for (let i = 0; i < 90; i++) { const d = f(x, y, z); if (d < .004) break; y -= Math.max(d * .8, .004); } return [x, y, z]; }
  /** 由外往內沿方向投射 */
  hit(o: V3, dir: V3, f = this.f): V3 { let t = 0; const l = Math.hypot(...dir); for (let i = 0; i < 90; i++) { const d = f(o[0] + dir[0] / l * t, o[1] + dir[1] / l * t, o[2] + dir[2] / l * t); if (d < .004) break; t += Math.max(d * .8, .004); } return [o[0] + dir[0] / l * t, o[1] + dir[1] / l * t, o[2] + dir[2] / l * t]; }
  /** 貼在表面上的座標系：z 朝外 */
  frame(p: V3, blend = 1, f = this.f, up: V3 = [0, 1, 0]): THREE.Matrix4 { const g = grad(f, ...p, .06), n = new THREE.Vector3(g[0], g[1], g[2]).lerp(new THREE.Vector3(0, 0, 1), 1 - blend).normalize(), u = new THREE.Vector3(...up), x = u.clone().cross(n).normalize(), y = n.clone().cross(x); return new THREE.Matrix4().makeBasis(x, y, n).setPosition(...p); }
  add(name: string, g: G, mat = 'cat') { if (g.i.length) { const e = this.parts.find(p => p.name === name && p.mat === mat); if (e) e.g = mergeG([e.g, g]); else this.parts.push({ name, mat, g }); } return this; }
  /** 固定在單一骨頭上的硬表面零件 */
  hard(name: string, bone: string, fn: (p: Part) => void, mat = 'cat') { const p = new Part(name, mat); fn(p); return this.add(name, rigid(p.g, this.names.indexOf(bone)), mat); }
  /** 在表面座標系內製作零件 */
  on(m: THREE.Matrix4, p: Part, fn: (p: Part) => void) { p.stack.push(p.stack[p.stack.length - 1].clone().multiply(m)); fn(p); p.stack.pop(); }
  /** 依貓咪體型向外偏移的合身布料 */
  shell(name: string, col: string, t: number, mask: F, o: { k?: number; body?: boolean; layers?: Paint[]; h?: number; mat?: string; soft?: Soft[] } = {}) {
    const f0 = o.body ? this.fBody : this.f, inn = Math.max(.12, (o.h ?? .15) * 1.75 - t); const f: F = (x, y, z) => { const b = f0(x, y, z); return Math.max(smax(b - t, mask(x, y, z), o.k ?? .12), -b - inn); }; const [lo, hi] = this.bounds(); const s = surfaceNets(f, [lo[0] - .3, lo[1], lo[2]], [hi[0] + .3, hi[1], hi[2] + .3], o.h ?? .15); const pt = paint(s, col, o.layers ?? []); const S = pt.s;
    const g = toG(S, pt.cols, o.soft ?? []); if (g.i.length) skin(g, this.prims, this.names); return this.add(name, g, o.mat ?? 'cat');
  }
  build(): SkinPart[] {
    const L = this.look; const [lo, hi] = this.bounds(); const s = surfaceNets(this.fMain, lo, hi, this.cell); const { hy, hz } = this.P, hd = this.s.head; const layers = L.layers(this); const pt = paint(s, L.base, layers);
    const blush: Soft[] = (L.blush ?? .5) > 0 ? [{ c: '#f58f86', a: (x, y, z) => (L.blush ?? .5) * clamp(1.15 - Math.hypot((Math.abs(x) - 1.02 * hd) / (.36 * hd), (y - hy + .46 * hd) / (.24 * hd))) * (z > hz + .5 ? 1 : 0) }] : [];
    const g = skin(toG(pt.s, pt.cols, [...(L.soft?.(this) ?? []), ...blush]), this.prims, this.names); this.add('body', g, L.mat ?? 'cat'); for (const q of [1, -1]) this.earLoft(q, layers); this.faceParts(); this.pads(); L.extra?.(this); return this.parts;
  }
  /** 耳朵：前面微凹的放樣曲面，邊緣乾淨 */
  earLoft(q: number, layers: Paint[]) {
    const s = this.s, L = this.look, hd = s.head, e = s.earS * hd, { hy, hz } = this.P; const round = s.ear === 'round', fold = s.ear === 'fold'; const H = (s.ear === 'big' ? 1.95 : round ? 1.05 : fold ? 1.35 : 1.55) * e, W = (round ? .62 : s.ear === 'big' ? .74 : .68) * e; const base: V3 = [q * .84 * hd, hy + .86 * hd, hz - .12]; const lean = q * (round ? .2 : fold ? .3 : .27); const n = 9, m = 7;
    const S: Surf = { p: [], n: [], t: [], tc: [] }; const front: number[] = []; const V = (u: number, v: number, side: number) => { const w = W * (round ? Math.sqrt(Math.max(0, 1 - u * u * .98)) : Math.pow(1 - u, .8) * (1 + .42 * u) + .045); let x = v * w * (s.ear === 'leaf' ? 1 + .14 * Math.sin(u * 15) : 1) + lean * u * H * .9, y = u * H, z = side > 0 ? -.3 * W * (1 - v * v) * (1 - u) * 1.0 + .06 : -.12 - .42 * W * (1 - v * v) * (1 - u * .7); z -= .1 * Math.abs(v) * W * 0; if (fold && u > .3) { const k = (u - .3) / .7, an = Math.min(k * 3.2, 1) * 2.1, r = (u - .3) * H; y = .3 * H + Math.sin(Math.PI / 2 - an) * r * .55 + .1; z += Math.sin(an) * r * .95 + .12; } const tw = -q * .3; return [base[0] + x * Math.cos(tw) + z * Math.sin(tw), base[1] + y - Math.abs(x) * .0 - (1 - u) * .22 * Math.abs(v) , base[2] - x * Math.sin(tw) + z * Math.cos(tw)] as V3; };
    const id: number[][][] = [[], []]; for (const [k, side] of [[0, 1], [1, -1]] as const) for (let i = 0; i <= n; i++) { id[k][i] = []; for (let j = 0; j <= m; j++) { const edge = j === 0 || j === m || i === n; if (k === 1 && edge) { id[1][i][j] = id[0][i][j]; continue; } const v = j / m * 2 - 1; id[k][i][j] = S.p.length / 3; S.p.push(...V(i / n * (round ? 1 : .985), v, side)); } }
    const inner: boolean[] = []; for (const k of [0, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = id[k][i][j], B = id[k][i][j + 1], C = id[k][i + 1][j + 1], D = id[k][i + 1][j]; if (k === 0) S.t.push(A, B, C, A, C, D); else S.t.push(A, C, B, A, D, C); S.tc.push(0, 0); const inn = k === 0 && j > 0 && j < m - 1 && i < n - 2; inner.push(inn, inn); }
    const g0 = smoothNormals({ p: S.p, n: S.p.map(() => 0), c: [], i: S.t.slice() }, 180); void g0; const nn = new Float64Array(S.p.length); for (let t = 0; t < S.t.length; t += 3) { const [A, B, C] = [S.t[t] * 3, S.t[t + 1] * 3, S.t[t + 2] * 3]; const P = (k: number) => new THREE.Vector3(S.p[k], S.p[k + 1], S.p[k + 2]); const c = P(B).sub(P(A)).cross(P(C).sub(P(A))); for (const k of [A, B, C]) { nn[k] += c.x; nn[k + 1] += c.y; nn[k + 2] += c.z; } } for (let k = 0; k < nn.length; k += 3) { const l = Math.hypot(nn[k], nn[k + 1], nn[k + 2]) || 1; S.n.push(nn[k] / l, nn[k + 1] / l, nn[k + 2] / l); }
    const split = (want: boolean): Surf => { const t: number[] = [], tc: number[] = []; inner.forEach((v, i) => { if (v === want) { t.push(S.t[i * 3], S.t[i * 3 + 1], S.t[i * 3 + 2]); tc.push(0); } }); return { p: S.p.slice(), n: S.n.slice(), t, tc }; }; const o = paint(split(false), L.base, layers); const bone = this.names.indexOf(q > 0 ? 'earL' : 'earR'), hb = this.names.indexOf('head'); const sk = (g: G) => { g.j = []; g.w = []; for (let k = 0; k < g.p.length; k += 3) { const w = Math.max(0, Math.min(1, (g.p[k + 1] - base[1]) / (.35 * e))); g.j.push(bone, hb, 0, 0); g.w.push(w, 1 - w, 0, 0); } return g; };
    const mat = L.mat ?? 'cat'; this.add('body', sk(toG(o.s, o.cols, L.soft?.(this) ?? [])), mat); this.add('body', sk(toG(split(true), [L.ear ?? '#efb3ab'])), mat); if (s.ear === 'tuft') this.hard('body', q > 0 ? 'earL' : 'earR', P => { const t = V(.97, 0, 1); P.tube([[t[0], t[1] - .1, t[2]], [t[0] + q * .06, t[1] + .2, t[2]], [t[0] + q * .16, t[1] + .5, t[2] - .06]], u => .1 * (1.05 - u), L.base, { rad: 4, seg: 4 }); }, mat);
  }
  /** 眼睛：同心色環組成的圓頂，瞳孔與虹膜邊緣俐落 */
  eyeDome(P: Part, ax: number, by: number, iris: string, q: number) {
    const N = 20, dark = '#33221f'; const ring = (rx: number, ry: number, cy: number, al: number) => Array.from({ length: N }, (_, i) => { const t = i / N * Math.PI * 2, c = Math.cos(t), s2 = Math.sin(t); const x = rx * c, y = cy + ry * s2 * (1 - al * c * c); return [x, y, .13 * (1 - (x / ax / 1.06) ** 2 - (y / by / 1.06) ** 2)] as V3; });
    const rs = [ring(ax * .02, by * .02, -.02 * by, 0), ring(ax * .47, by * .62, -.02 * by, 0), ring(ax * .84, by * .85, -.05 * by, .16), ring(ax, by, 0, .2)]; const cols: (string | null)[] = ['#2a1a18', null, dark]; const irisD = mixHex(iris, '#4a5a34', .42);
    for (let k = 0; k < 3; k++) { const g = emptyG(); for (const r of [rs[k], rs[k + 1]]) for (const v of r) { g.p.push(...v); g.n.push(v[0] * .5, v[1] * .5, 1); const c = lin(cols[k] ?? mixHex(iris, irisD, Math.max(0, Math.min(1, (v[1] / by + .1) * 1.1)))); g.c.push(...c); } for (let i = 0; i < N; i++) { const a = i, b = (i + 1) % N; g.i.push(a, N + a, N + b, a, N + b, b); } P.add(g, null); }
    P.ball(ax * .23, by * .27, .03, ax * .26, by * .38, .125, '#ffffff', { seg: 8 }); P.ball(ax * .11, by * .12, .025, -ax * .3, -by * .4, .1, '#ffffff', { seg: 6 });
  }
  faceParts() {
    const L = this.look, { ex, ey, hy, hz } = this.P, hd = this.s.head; const eyeR = [.37 * hd, (L.sleepy ? .27 : .335) * hd]; const line = L.mouth ?? '#5a3a3a';
    for (const q of [1, -1]) {
      const p = this.face(q * ex, ey), M = this.frame(p, .6).multiply(new THREE.Matrix4().makeRotationZ(q * .13)), a = q > 0 ? 'L' : 'R', iris = L.eye[q > 0 ? 0 : 1];
      this.hard('face', 'eye' + a, P => this.on(M, P, () => { this.eyeDome(P, eyeR[0], eyeR[1], iris, q); if (L.lash) P.tube([[q * .3 * hd, .17 * hd, .05], [q * .4 * hd, .14 * hd, .03], [q * .52 * hd, .19 * hd, 0]], t => .04 * (1.1 - t), '#3d2a2e', { rad: 4, seg: 5 }); if (L.sleepy) P.ball(eyeR[0] * 1.08, eyeR[1] * .5, .13, 0, eyeR[1] * .72, .035, L.base, { seg: 10 }); }), 'eye');
      // 開心／睡覺時的彎彎眼
      this.hard('face', 'eyeH' + a, P => this.on(M, P, () => { const pts: V3[] = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * 2 - 1; pts.push([t * .37 * hd, (.16 - t * t * .28) * hd, .07]); } P.tube(pts, .046 * hd, '#33221f', { seg: 10, rad: 5 }); }), 'eye');
      if (L.brow) this.hard('face', 'head', P => { const m = this.face(q * ex * .92, ey + .62 * hd); this.on(this.frame(m, .8), P, () => P.ball(.17, .1, .05, 0, 0, 0, L.brow!, { seg: 8 })); });
    }
    const nz = this.face(0, hy - .33 * hd), nM = this.frame(nz, .6); this.hard('face', 'head', P => this.on(nM, P, () => { P.ball(.15 * hd, .1 * hd, .09, 0, .02, .02, L.nose ?? '#e8837f', { seg: 10 }); P.ball(.04, .03, .03, -.05, .055, .105, '#ffffff', { seg: 6 }); }), 'eye');
    this.hard('face', 'head', P => { for (const q of [1, -1]) { const pts: V3[] = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI; const x = q * (.17 - .17 * Math.cos(a)) * hd, y = hy - (.53 + .11 * Math.sin(a)) * hd; const v = this.face(x, y); pts.push([v[0], v[1], v[2] + .012]); } P.tube(pts, .025 * hd, line, { seg: 9, rad: 5 }); if (L.fang && q > 0) { const v = this.face(.2 * hd, hy - .7 * hd); P.cyl(.01, .06, .13, v[0], v[1] + .06, v[2] + .02, '#ffffff', { rz: 180, seg: 6 }); }
      } });
    this.hard('fine', 'head', P => { for (const q of [1, -1]) { for (const [dy, r] of [[.0, 5], [-.14, -7]] as const) { const v = this.face(q * .48 * hd, hy + (dy - .5) * hd); P.tube([[v[0], v[1], v[2] - .02], [v[0] + q * .65, v[1] + r * .012, v[2] - .1], [v[0] + q * 1.25, v[1] + r * .015, v[2] - .4]], t => .016 * (1.15 - t), L.whisk ?? '#fffaf2', { seg: 4, rad: 3 }); } } }, 'fine');
    const mp = this.face(0, hy - .7 * hd); this.hard('face', 'mouth', P => { P.ball(.2 * hd, .19 * hd, .1, mp[0], mp[1], mp[2] + .0, '#8c3f46', { seg: 10 }); P.ball(.13 * hd, .1 * hd, .07, mp[0], mp[1] - .07 * hd, mp[2] + .055, '#f08d8d', { seg: 10 }); });
  }
  pads() {
    const c = this.look.pad ?? '#f3a0a0', { lx, front, rear } = this.P; for (const [bone, x, z] of [['pawL', lx, front + .36], ['pawR', -lx, front + .36], ['toeL', lx * 1.1, rear + .05], ['toeR', -lx * 1.1, rear + .05]] as [string, number, number][]) this.hard('pads', bone, P => { P.ball(.21, .06, .17, x, .035, z - .12, c, { seg: 8 }); for (const [dx, dz] of [[-.2, .1], [-.075, .2], [.075, .2], [.2, .1]]) P.ball(.075, .05, .085, x + dx, .055, z + dz, c, { seg: 6 }); }); for (const [bone, x, z] of [['pawL', lx, front + .36], ['pawR', -lx, front + .36], ['toeL', lx * 1.1, rear + .05], ['toeR', -lx * 1.1, rear + .05]] as [string, number, number][]) this.hard('fine', bone, P => { for (const dx of [-.13, .13]) { const pt = (y: number): V3 => { const o = this.hit([x + dx, y, z + 2], [0, 0, -1]); return [o[0], o[1], o[2] + .006]; }; P.tube([pt(.46), pt(.32), pt(.2)], .017, this.lineCol, { seg: 3, rad: 3 }); } }, 'fine');
  }
  get lineCol() { const l = this.look; return l.toe ?? '#9a7468'; }
  /** 供一般配件縮放的尺寸 */
  fit() { const { by, bx, ry, hy, hz, front, rear, len } = this.P; const c: V3 = [0, by + .95, front + .62]; const rx = Math.abs(this.hit([5, c[1], c[2]], [-1, 0, 0], this.fMain)[0]); const rz = this.hit([0, c[1] - .3, c[2] + 6], [0, 0, -1], this.fBody)[2] - c[2]; const r = (v: number) => Math.round(v * 1000) / 1000; return { by: r(by), bx: r(bx), ry: r(ry), hy: r(hy), hz: r(hz), front: r(front), rear: r(rear), len: r(len), hd: r(this.s.head), nr: r((rx + rz) / 2), tail: this.tailPts[2].map(r), lx: r(this.P.lx), leg: this.s.leg, cheek: this.s.cheek }; }
}
export { emptyG };
