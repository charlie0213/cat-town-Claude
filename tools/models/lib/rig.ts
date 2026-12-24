// Made by Claude — 動作工具：正向／反向運動學與動作取樣
import * as THREE from 'three';
import { Bone, ClipDef } from './glb';
import { V3 } from './geo';
const D = Math.PI / 180;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ss = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
/** 緩入緩出關鍵格 */
export function key(t: number, ks: [number, number][]): number { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], ss((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0] || 1))); return ks[ks.length - 1][1]; }
/** 在時間區間內的淡入淡出 */
export const win = (t: number, a: number, b: number, f = .25) => ss((t - a) / f) * ss((b - t) / f);

export class Rig {
  idx = new Map<string, number>(); local: THREE.Vector3[] = []; q: THREE.Quaternion[]; p: THREE.Vector3[]; s: THREE.Vector3[]; W: THREE.Matrix4[]; touched = new Set<string>();
  constructor(public bones: Bone[]) { bones.forEach((b, i) => this.idx.set(b.name, i)); for (const b of bones) { const P = b.parent ? bones[this.idx.get(b.parent)!].pos : [0, 0, 0]; this.local.push(new THREE.Vector3(b.pos[0] - P[0], b.pos[1] - P[1], b.pos[2] - P[2])); } this.q = bones.map(() => new THREE.Quaternion()); this.p = this.local.map(v => v.clone()); this.s = bones.map(b => new THREE.Vector3().setScalar(b.scale ?? 1)); this.W = bones.map(() => new THREE.Matrix4()); }
  reset() { this.bones.forEach((b, i) => { this.q[i].identity(); this.p[i].copy(this.local[i]); this.s[i].setScalar(b.scale ?? 1); }); }
  i(n: string) { const v = this.idx.get(n); if (v === undefined) throw new Error('骨頭 ' + n); return v; }
  has(n: string) { return this.idx.has(n); }
  rot(n: string, x = 0, y = 0, z = 0) { this.q[this.i(n)].multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x * D, y * D, z * D, 'YXZ'))); return this; }
  move(n: string, x = 0, y = 0, z = 0) { this.p[this.i(n)].add(new THREE.Vector3(x, y, z)); return this; }
  scl(n: string, x: number, y = x, z = x) { this.s[this.i(n)].set(x, y, z); return this; }
  solve() { const m = new THREE.Matrix4(); this.bones.forEach((b, i) => { m.compose(this.p[i], this.q[i], this.s[i]); if (b.parent) this.W[i].multiplyMatrices(this.W[this.i(b.parent)], m); else this.W[i].copy(m); }); return this; }
  pos(n: string) { return new THREE.Vector3().setFromMatrixPosition(this.W[this.i(n)]); }
  wq(n: string) { const q = new THREE.Quaternion(); this.W[this.i(n)].decompose(new THREE.Vector3(), q, new THREE.Vector3()); return q; }
  restDir(a: string, b: string) { const A = this.bones[this.i(a)].pos, B = this.bones[this.i(b)].pos; return new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]); }
  /** 讓骨頭在世界空間朝指定方向（由靜止方向最小旋轉） */
  aim(n: string, child: string, dir: THREE.Vector3, twist = 0) { const par = this.bones[this.i(n)].parent!; const rest = this.restDir(n, child).normalize(); const q = new THREE.Quaternion().setFromUnitVectors(rest, dir.clone().normalize()); if (twist) q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir.clone().normalize(), twist * D)); this.q[this.i(n)].copy(this.wq(par).invert().multiply(q)); this.solve(); }
  /** 設定骨頭的世界旋轉 */
  setWorld(n: string, x: number, y = 0, z = 0) { const par = this.bones[this.i(n)].parent!; this.q[this.i(n)].copy(this.wq(par).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x * D, y * D, z * D, 'YXZ')))); this.solve(); }
  /** 兩段式反向運動學：a→b→c，讓 c 到達 target，pole 為關節彎曲方向 */
  ik(a: string, b: string, c: string, target: THREE.Vector3, pole: THREE.Vector3) {
    this.solve(); const A = this.pos(a), l1 = this.restDir(a, b).length(), l2 = this.restDir(b, c).length(); const v = target.clone().sub(A); const d = cl(v.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .998); v.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = pole.clone().addScaledVector(v, -pole.dot(v)).normalize(); const K = A.clone().addScaledVector(v, x).addScaledVector(p, h); this.aim(a, b, K.clone().sub(A)); this.aim(b, c, A.clone().addScaledVector(v, d).sub(K)); return this;
  }
}

/** 逐格取樣姿勢函式並移除沒有變化的軌道 */
export function sample(rig: Rig, name: string, dur: number, fn: (t: number, u: number) => void, fps = 12): ClipDef {
  const n = Math.max(2, Math.round(dur * fps)); const qs = rig.bones.map(() => [] as number[]), ps = rig.bones.map(() => [] as number[]), sc = rig.bones.map(() => [] as number[]), T: number[] = [];
  for (let k = 0; k <= n; k++) { const t = k / n * dur; T.push(t); rig.reset(); fn(t, k / n); rig.solve(); rig.bones.forEach((_, i) => { const q = rig.q[i].clone().normalize(); const a = qs[i]; if (k) { const j = a.length - 4; if (a[j] * q.x + a[j + 1] * q.y + a[j + 2] * q.z + a[j + 3] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); } a.push(q.x, q.y, q.z, q.w); ps[i].push(rig.p[i].x, rig.p[i].y, rig.p[i].z); sc[i].push(rig.s[i].x, rig.s[i].y, rig.s[i].z); }); }
  const tracks: ClipDef['tracks'] = {}; const flat = (a: number[], w: number, e: number) => { for (let i = w; i < a.length; i++) if (Math.abs(a[i] - a[i % w]) > e) return false; return true; };
  rig.bones.forEach((b, i) => {
    if (b.name.startsWith('at_') && !b.name.startsWith('at_hand') || b.name === 'root') return; const tr: { t: number[]; q?: number[]; p?: number[]; s?: number[] } = { t: T }; const rest = b.scale ?? 1; const L = rig.local[i];
    const fq = flat(qs[i], 4, .0015), isId = Math.abs(qs[i][3]) > .99999; if (!(fq && isId)) tr.q = fq ? qs[i].slice(0, 4) : qs[i]; else tr.q = [0, 0, 0, 1];
    const fp = flat(ps[i], 3, .002); if (!(fp && Math.abs(ps[i][0] - L.x) + Math.abs(ps[i][1] - L.y) + Math.abs(ps[i][2] - L.z) < .002) || b.name === 'body') tr.p = fp ? ps[i].slice(0, 3) : ps[i]; const fs = flat(sc[i], 3, .002); if (!fs || Math.abs(sc[i][0] - rest) > .002 || Math.abs(sc[i][1] - rest) > .002 || b.scale !== undefined || /^eye|^body$/.test(b.name)) tr.s = fs ? sc[i].slice(0, 3) : sc[i];
    tracks[b.name] = tr;
  }); return { name, dur, tracks };
}
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type { V3 };
