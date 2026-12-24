// Made by Claude — 建模工具：基本形體、部件與環境光遮蔽
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type V3 = [number, number, number];
export interface G { p: number[]; n: number[]; c: number[]; i: number[]; j?: number[]; w?: number[]; /** 貼圖座標 */ uv?: number[]; /** 表情變形 */ m?: { name: string; d: number[] }[]; /** 這個頂點要不要描線 */ ln?: number[] }
export interface Xf { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; sx?: number; sy?: number; sz?: number }

const D = Math.PI / 180;
export const emptyG = (): G => ({ p: [], n: [], c: [], i: [] });

const colCache = new Map<string, V3>();
/** sRGB 色碼轉線性色 */
export function lin(hex: string | V3): V3 {
  if (typeof hex !== 'string') return hex;
  let v = colCache.get(hex);
  if (!v) { const c = new THREE.Color(hex); v = [c.r, c.g, c.b]; colCache.set(hex, v); }
  return v;
}
export function mixHex(a: string, b: string, t: number): string {
  const x = new THREE.Color(a), y = new THREE.Color(b);
  const f = (u: number, v: number) => u + (v - u) * t;
  const s = new THREE.Color(); const xs = x.getHex(), ys = y.getHex();
  s.setRGB(f((xs >> 16) & 255, (ys >> 16) & 255) / 255, f((xs >> 8) & 255, (ys >> 8) & 255) / 255, f(xs & 255, ys & 255) / 255, THREE.SRGBColorSpace);
  return '#' + s.getHexString();
}

export function mat4(o: Xf = {}): THREE.Matrix4 {
  const s = o.s ?? 1;
  return new THREE.Matrix4().compose(
    new THREE.Vector3(o.x ?? 0, o.y ?? 0, o.z ?? 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler((o.rx ?? 0) * D, (o.ry ?? 0) * D, (o.rz ?? 0) * D, 'YXZ')),
    new THREE.Vector3(s * (o.sx ?? 1), s * (o.sy ?? 1), s * (o.sz ?? 1)));
}

/** 倒角方塊：24 個頂點、44 個三角形，法線在倒角處平滑過渡，看起來是圓角 */
function chamferBox(w: number, h: number, d: number, r: number): G {
  const g = emptyG(); const H = [w / 2, h / 2, d / 2]; r = Math.min(r, H[0] * .95, H[1] * .95, H[2] * .95);
  const id: Record<string, number> = {};
  for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const u = (axis + 1) % 3, v = (axis + 2) % 3; const p = [0, 0, 0], n = [0, 0, 0];
    p[axis] = s * H[axis]; p[u] = a * (H[u] - r); p[v] = b * (H[v] - r); n[axis] = s;
    const sg = [0, 0, 0]; sg[axis] = s; sg[u] = a; sg[v] = b;
    id[axis + ':' + sg.join()] = g.p.length / 3; g.p.push(...p); g.n.push(...n);
  }
  const tri = (a: number, b: number, c: number) => {
    const P = (k: number) => new THREE.Vector3(g.p[k * 3], g.p[k * 3 + 1], g.p[k * 3 + 2]);
    const A = P(a), B = P(b), C = P(c); const nn = B.clone().sub(A).cross(C.clone().sub(A));
    const m = A.clone().add(B).add(C); if (nn.dot(m) < 0) g.i.push(a, c, b); else g.i.push(a, b, c);
  };
  const quad = (a: number, b: number, c: number, d2: number) => { tri(a, b, c); tri(a, c, d2); };
  const k = (axis: number, x: number, y: number, z: number) => id[axis + ':' + [x, y, z].join()];
  for (const s of [-1, 1]) {
    quad(k(0, s, -1, -1), k(0, s, 1, -1), k(0, s, 1, 1), k(0, s, -1, 1));
    quad(k(1, -1, s, -1), k(1, 1, s, -1), k(1, 1, s, 1), k(1, -1, s, 1));
    quad(k(2, -1, -1, s), k(2, 1, -1, s), k(2, 1, 1, s), k(2, -1, 1, s));
    for (const t of [-1, 1]) {
      quad(k(0, s, t, -1), k(0, s, t, 1), k(1, s, t, 1), k(1, s, t, -1));
      quad(k(1, -1, s, t), k(1, 1, s, t), k(2, 1, s, t), k(2, -1, s, t));
      quad(k(0, s, -1, t), k(0, s, 1, t), k(2, s, 1, t), k(2, s, -1, t));
      for (const q of [-1, 1]) tri(k(0, s, t, q), k(1, s, t, q), k(2, s, t, q));
    }
  }
  return g;
}

export function fromThree(b: THREE.BufferGeometry): G {
  if (!b.index) b = mergeVertices(b);
  const g = emptyG(); g.p = Array.from(b.attributes.position.array); g.n = b.attributes.normal ? Array.from(b.attributes.normal.array) : new Array(g.p.length).fill(0); g.i = Array.from(b.index!.array);
  return g;
}

export function smoothNormals(g: G, creaseDeg = 40): G {
  // 依夾角重算法線（非索引展開後依位置群組）
  const cos = Math.cos(creaseDeg * D); const out = emptyG(); const fn: THREE.Vector3[] = []; const map = new Map<string, number[]>();
  const P = (k: number) => new THREE.Vector3(g.p[k * 3], g.p[k * 3 + 1], g.p[k * 3 + 2]);
  const key = (k: number) => [0, 1, 2].map(a => Math.round(g.p[k * 3 + a] * 1e4)).join();
  for (let t = 0; t < g.i.length; t += 3) {
    const A = P(g.i[t]), B = P(g.i[t + 1]), C = P(g.i[t + 2]); const n = B.sub(A).cross(C.sub(A)); fn.push(n);
    for (let k = 0; k < 3; k++) { const s = key(g.i[t + k]); (map.get(s) ?? map.set(s, []).get(s)!).push(t / 3); }
  }
  const uniq = new Map<string, number>();
  for (let t = 0; t < g.i.length; t += 3) for (let k = 0; k < 3; k++) {
    const v = g.i[t + k], s = key(v), me = fn[t / 3].clone().normalize(), n = new THREE.Vector3();
    for (const f of map.get(s)!) if (fn[f].clone().normalize().dot(me) > cos) n.add(fn[f]);
    n.normalize(); const c = g.c.length ? g.c.slice(v * 3, v * 3 + 3) : []; const kk = s + '|' + n.toArray().map(x => Math.round(x * 100)).join() + '|' + c.map(x => x.toFixed(3)).join();
    let id = uniq.get(kk);
    if (id === undefined) { id = out.p.length / 3; uniq.set(kk, id); out.p.push(g.p[v * 3], g.p[v * 3 + 1], g.p[v * 3 + 2]); out.n.push(n.x, n.y, n.z); if (c.length) out.c.push(...c); }
    out.i.push(id);
  }
  return out;
}

export interface BoxO extends Xf { r?: number; c?: boolean }
/** 一個可獨立命名、可做動畫的部件 */
export class Part {
  g: G = emptyG(); pivot: V3 = [0, 0, 0]; stack: THREE.Matrix4[] = [new THREE.Matrix4()]; tess = 0; extras: Record<string, unknown> = {};
  constructor(public name: string, public mat = 'body') { }
  get empty() { return this.g.i.length === 0; }
  at(o: Xf, fn: (p: Part) => void) { this.stack.push(this.stack[this.stack.length - 1].clone().multiply(mat4(o))); fn(this); this.stack.pop(); return this; }
  add(src: G, col: string | V3 | null, m: THREE.Matrix4 = new THREE.Matrix4()) {
    const M = this.stack[this.stack.length - 1].clone().multiply(m), N = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(); const base = this.g.p.length / 3; const flip = M.determinant() < 0;
    const c = col ? lin(col) : null;
    for (let k = 0; k < src.p.length; k += 3) {
      v.set(src.p[k], src.p[k + 1], src.p[k + 2]).applyMatrix4(M); this.g.p.push(v.x, v.y, v.z);
      v.set(src.n[k], src.n[k + 1], src.n[k + 2]).applyMatrix3(N).normalize(); this.g.n.push(v.x, v.y, v.z);
      if (c) this.g.c.push(...c); else this.g.c.push(src.c[k], src.c[k + 1], src.c[k + 2]);
    }
    for (let k = 0; k < src.i.length; k += 3) this.g.i.push(base + src.i[k], base + src.i[k + (flip ? 2 : 1)], base + src.i[k + (flip ? 1 : 2)]);
    return this;
  }
  /** y 為底部高度（c:true 則為中心） */
  box(w: number, h: number, d: number, x: number, y: number, z: number, col: string, o: BoxO = {}) {
    return this.add(chamferBox(w, h, d, o.r ?? Math.min(.02, Math.min(w, h, d) * .3)), col, mat4({ ...o, x, y: o.c ? y : y + h / 2, z }));
  }
  cyl(rt: number, rb: number, h: number, x: number, y: number, z: number, col: string, o: BoxO & { seg?: number } = {}) {
    const r = Math.min(o.r ?? Math.min(rt || rb, h) * .18, h * .45); const pts: [number, number][] = [[0, -h / 2], [Math.max(rb - r, 0), -h / 2], [rb, -h / 2 + r], [rt, h / 2 - r], [Math.max(rt - r, 0), h / 2], [0, h / 2]];
    return this.lathe(pts, x, o.c ? y : y + h / 2, z, col, o);
  }
  lathe(pts: [number, number][], x: number, y: number, z: number, col: string, o: Xf & { seg?: number; crease?: number } = {}) {
    const g = fromThree(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(Math.max(q[0], 1e-5), q[1])), o.seg ?? 12));
    const clean = emptyG(); clean.p = g.p; clean.n = g.n; clean.i = [];
    for (let t = 0; t < g.i.length; t += 3) { const a = g.i[t] * 3, b = g.i[t + 1] * 3, c = g.i[t + 2] * 3; const A = new THREE.Vector3(g.p[a], g.p[a + 1], g.p[a + 2]), B = new THREE.Vector3(g.p[b], g.p[b + 1], g.p[b + 2]), C = new THREE.Vector3(g.p[c], g.p[c + 1], g.p[c + 2]); if (B.sub(A).cross(C.sub(A)).length() > 1e-9) clean.i.push(g.i[t], g.i[t + 1], g.i[t + 2]); }
    return this.add(smoothNormals(clean, o.crease ?? 62), col, mat4({ ...o, x, y, z }));
  }
  ball(rx: number, ry: number, rz: number, x: number, y: number, z: number, col: string, o: Xf & { seg?: number } = {}) {
    const s = o.seg ?? 10; return this.add(fromThree(new THREE.SphereGeometry(1, s, Math.max(4, Math.round(s * .7)))), col, mat4({ ...o, x, y, z, sx: rx, sy: ry, sz: rz }));
  }
  ico(r: number, x: number, y: number, z: number, col: string, o: Xf & { det?: number } = {}) {
    const b = new THREE.IcosahedronGeometry(1, o.det ?? 1); b.deleteAttribute('uv'); b.deleteAttribute('normal'); return this.add(smoothNormals(fromThree(mergeVertices(b)), 180), col, mat4({ ...o, x, y, z, s: r }));
  }
  tube(pts: V3[], r: number | ((t: number) => number), col: string, o: { seg?: number; rad?: number; closed?: boolean; cap?: boolean; flat?: number } = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), o.closed ?? false, 'catmullrom', .5); const seg = o.seg ?? Math.max(4, pts.length * 3), rad = o.rad ?? 6;
    const fr = curve.computeFrenetFrames(seg, o.closed ?? false); const g = emptyG(); const R = (t: number) => typeof r === 'number' ? r : r(t);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, c = curve.getPointAt(t), rr = R(t);
      for (let j = 0; j < rad; j++) { const a = j / rad * Math.PI * 2; const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a) * (o.flat ?? 1))); const q = c.clone().addScaledVector(n, rr); g.p.push(q.x, q.y, q.z); n.normalize(); g.n.push(n.x, n.y, n.z); }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad; g.i.push(a, b, d, a, d, c); }
    if (!o.closed && o.cap !== false) for (const e of [0, seg]) {
      const t = curve.getTangentAt(e / seg).multiplyScalar(e ? 1 : -1), c = curve.getPointAt(e / seg).addScaledVector(t, R(e / seg) * .7), k = g.p.length / 3; g.p.push(c.x, c.y, c.z); g.n.push(t.x, t.y, t.z);
      for (let j = 0; j < rad; j++) { const a = e * rad + j, b = e * rad + (j + 1) % rad; if (e) g.i.push(a, b, k); else g.i.push(b, a, k); }
    }
    return this.add(g, col);
  }
  torus(R: number, r: number, x: number, y: number, z: number, col: string, o: Xf & { seg?: number; rad?: number; arc?: number } = {}) {
    return this.add(fromThree(mergeVertices(new THREE.TorusGeometry(R, r, o.rad ?? 6, o.seg ?? 16, (o.arc ?? 360) * D).deleteAttribute('uv'))), col, mat4({ ...o, x, y, z }));
  }
  /** 平面輪廓擠出，中心在原點，厚度沿 z */
  ext(shape: [number, number][] | THREE.Shape, depth: number, x: number, y: number, z: number, col: string, o: Xf & { bev?: number; curve?: number; crease?: number } = {}) {
    const s = Array.isArray(shape) ? new THREE.Shape(shape.map(q => new THREE.Vector2(q[0], q[1]))) : shape; const b = o.bev ?? Math.min(.012, depth * .3);
    const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(depth - 2 * b, 1e-4), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 1, curveSegments: o.curve ?? 6 }); geo.translate(0, 0, -(depth - 2 * b) / 2); geo.deleteAttribute('uv');
    geo.deleteAttribute('normal'); const g = fromThree(mergeVertices(geo)); return this.add(smoothNormals(g, o.crease ?? 50), col, mat4({ ...o, x, y, z }));
  }
}

export class Model {
  parts: Part[] = []; extras: Record<string, unknown> = {}; ground = true; aoDist = .55; aoPower = .85; lod = .22; aoOff = false;
  constructor(public id: string, public label = id) { }
  part(name: string, mat = 'body', pivot?: V3): Part { let p = this.parts.find(q => q.name === name); if (!p) { p = new Part(name, mat); this.parts.push(p); } if (pivot) p.pivot = pivot; return p; }
}

/** 將長邊細分，讓頂點明暗過渡更柔和（同一條邊的判斷一致，不會產生裂縫） */
export function tessellate(g: G, maxLen: number, passes = 3): G {
  for (let q = 0; q < passes; q++) {
    const mid = new Map<string, number>(); const out: number[] = []; let changed = false; const L2 = maxLen * maxLen;
    const len = (a: number, b: number) => (g.p[a * 3] - g.p[b * 3]) ** 2 + (g.p[a * 3 + 1] - g.p[b * 3 + 1]) ** 2 + (g.p[a * 3 + 2] - g.p[b * 3 + 2]) ** 2;
    const m = (a: number, b: number) => { const k = a < b ? a + '_' + b : b + '_' + a; let v = mid.get(k); if (v === undefined) { v = g.p.length / 3; mid.set(k, v); for (const [arr, nrm] of [[g.p, 0], [g.n, 1], [g.c, 0]] as [number[], number][]) { const x = [0, 1, 2].map(i => (arr[a * 3 + i] + arr[b * 3 + i]) / 2); if (nrm) { const l = Math.hypot(...x) || 1; arr.push(x[0] / l, x[1] / l, x[2] / l); } else arr.push(...x); } } return v; };
    for (let t = 0; t < g.i.length; t += 3) {
      const [a, b, c] = [g.i[t], g.i[t + 1], g.i[t + 2]]; const e = [len(a, b) > L2, len(b, c) > L2, len(c, a) > L2]; const n = +e[0] + +e[1] + +e[2];
      if (!n) { out.push(a, b, c); continue; } changed = true;
      const rot = (k: number): [number, number, number] => k === 0 ? [a, b, c] : k === 1 ? [b, c, a] : [c, a, b];
      if (n === 3) { const x = m(a, b), y = m(b, c), z = m(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); }
      else if (n === 1) { const [p, r, s] = rot(e.indexOf(true)); const x = m(p, r); out.push(p, x, s, x, r, s); }
      else { const [p, r, s] = rot((e.indexOf(false) + 1) % 3); const x = m(p, r), y = m(r, s); out.push(p, x, y, x, r, y, p, y, s); }
    }
    g.i = out; if (!changed) break;
  }
  return g;
}

const RAYS: THREE.Vector3[] = []; { const n = 28; for (let i = 0; i < n; i++) { const u = (i + .5) / n, a = i * 2.399963; const r = Math.sqrt(u); RAYS.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u))); } }
/** 頂點環境光遮蔽：陰影帶一點暖紫色，像玩具模型 */
export function bakeAO(gs: G[], o: { dist: number; power: number; ground: boolean; tint?: V3 }) {
  const pos: number[] = [], idx: number[] = []; for (const g of gs) { const b = pos.length / 3; for (const v of g.p) pos.push(v); for (const i of g.i) idx.push(i + b); }
  if (!idx.length) return;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); const bvh = new MeshBVH(geo); const tint = o.tint ?? [.58, .44, .52];
  const ray = new THREE.Ray(), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), n = new THREE.Vector3(), d = new THREE.Vector3(); const cache = new Map<string, number>();
  for (const g of gs) for (let k = 0; k < g.p.length; k += 3) {
    const aoK = (g as any).aoK ?? 1; const key = aoK + '|' + [g.p[k], g.p[k + 1], g.p[k + 2]].map(v => Math.round(v * 500)).join() + '|' + [g.n[k], g.n[k + 1], g.n[k + 2]].map(v => Math.round(v * 6)).join(); let ao = cache.get(key);
    if (ao === undefined) {
      n.set(g.n[k], g.n[k + 1], g.n[k + 2]).normalize(); q.setFromUnitVectors(Z, n); let occ = 0;
      for (const r of RAYS) {
        d.copy(r).applyQuaternion(q); ray.direction.copy(d); ray.origin.set(g.p[k], g.p[k + 1], g.p[k + 2]).addScaledVector(n, .008); const hit = bvh.raycastFirst(ray, THREE.DoubleSide, 0, o.dist); let t = hit ? hit.distance : o.dist;
        if (o.ground && d.y < 0) { const tg = Math.max(ray.origin.y, 0) / -d.y; if (tg < t) t = tg; }
        occ += 1 - Math.min(1, t / o.dist);
      }
      ao = Math.max(0, 1 - occ / RAYS.length * o.power * 1.35 * aoK); cache.set(key, ao);
    }
    for (let a = 0; a < 3; a++) g.c[k + a] *= tint[a] + (1 - tint[a]) * ao;
  }
}
