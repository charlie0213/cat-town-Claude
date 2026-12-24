// Made by Claude — 小鎮物件合批：相同模型共用一次繪製，依畫面大小自動切換精細度
import * as THREE from 'three';
import { Lod, TownModel, ready, townModel } from './assets';
import { lineMat, townMat } from './toon';

export interface Thing { id: string; p: THREE.Vector3; ry: number; s: number; /** 擠壓回彈 */ sq: number; lit: number; open: number; fade: number; hide: boolean; far?: boolean; tag?: any; spin?: number; tilt?: number; sway?: number; m?: TownModel; lod: number; v: number; /** 最低精細度 */ lodMax?: number; /** 在室內：不積雪、不淋濕，紙窗透進日光 */ indoor?: number }
const LAY = ['solid', 'line', 'water', 'glass'] as const;
class Batch {
  cap = 0; n = 0; mat!: THREE.InstancedBufferAttribute; fx!: THREE.InstancedBufferAttribute; meshes: THREE.InstancedMesh[] = [];
  constructor(private root: THREE.Object3D, private L: { solid: Lod['solid']; water?: Lod['water']; glass?: Lod['glass'] }, private cast: boolean) { this.grow(4); }
  grow(n: number) {
    const om = this.mat?.array, of = this.fx?.array; this.cap = Math.max(4, n); this.mat = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 16), 16).setUsage(THREE.DynamicDrawUsage); this.fx = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 4), 4).setUsage(THREE.DynamicDrawUsage); if (om) (this.mat.array as Float32Array).set(om as Float32Array); if (of) (this.fx.array as Float32Array).set(of as Float32Array); for (const m of this.meshes) { m.removeFromParent(); m.dispose(); m.geometry.dispose(); } this.meshes = [];
    for (const k of LAY) { const src = k === 'line' ? this.L.solid?.l : (this.L as any)[k]?.g as THREE.BufferGeometry | undefined; if (!src) continue; const g = new THREE.BufferGeometry(); for (const a in src.attributes) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index); g.boundingSphere = src.boundingSphere; g.setAttribute('iFx', this.fx); const m = new THREE.InstancedMesh(g, k === 'line' ? lineMat(true) : townMat(k === 'solid' ? 'solid' : k), 0); m.instanceMatrix = this.mat; m.frustumCulled = false; m.castShadow = this.cast && k === 'solid'; m.receiveShadow = k !== 'line'; m.userData.line = k === 'line'; if (k === 'water') m.renderOrder = 1; if (k === 'glass') m.renderOrder = 2; this.root.add(m); this.meshes.push(m); }
  }
  begin() { this.n = 0; } push(M: THREE.Matrix4, t: Thing) { if (this.n >= this.cap) this.grow(this.cap * 2); M.toArray(this.mat.array as any, this.n * 16); const i = this.n * 4, a = this.fx.array as Float32Array; a[i] = t.lit; a[i + 1] = t.open; a[i + 2] = t.fade; a[i + 3] = t.indoor ?? 0; this.n++; }
  end(lines: boolean) { if (this.n) { this.mat.clearUpdateRanges(); this.mat.addUpdateRange(0, this.n * 16); this.mat.needsUpdate = true; this.fx.clearUpdateRanges(); this.fx.addUpdateRange(0, this.n * 4); this.fx.needsUpdate = true; } for (const m of this.meshes) { m.count = this.n; m.visible = this.n > 0 && (lines || !m.userData.line); } }
}
interface Set3 { m: TownModel; lod: (Batch | null)[]; parts: Batch[] }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _f = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere(), _a = new THREE.Matrix4(), _b = new THREE.Matrix4();
export class Town {
  root = new THREE.Group(); things: Thing[] = []; private sets = new Map<string, Set3>(); /** 每個三角形至少多少像素才使用精細模型 */ detail = 55; lines = true; tris = 0; t = 0;
  add(id: string, x: number, y: number, z: number, o: Partial<Thing> = {}): Thing { const t: Thing = { id, p: new THREE.Vector3(x, y, z), ry: 0, s: 1, sq: 0, lit: 0, open: 0, fade: 0, hide: false, lod: 1, v: Math.random() * 10, ...o }; this.things.push(t); this.want(t); return t; }
  /** 換模型（例如施工階段）；新模型就緒前保留舊外觀 */
  swap(t: Thing, id: string, done?: () => void) { if (t.id === id) return; t.id = id; if (ready.has(id)) { t.m = ready.get(id); done?.(); } else townModel(id).then(m => { if (t.id === id) { t.m = m; done?.(); } }).catch(() => { }); }
  private want(t: Thing) { const m = ready.get(t.id); if (m) t.m = m; else { const id = t.id; townModel(id).then(m => { if (t.id === id) t.m = m; }).catch(e => console.warn('模型載入失敗', id, e)); } }
  remove(t: Thing) { const i = this.things.indexOf(t); if (i >= 0) this.things.splice(i, 1); } clear() { this.things.length = 0; }
  private setOf(m: TownModel): Set3 { let s = this.sets.get(m.id); if (!s) { s = { m, lod: [null, null, null], parts: [] }; this.sets.set(m.id, s); } return s; }
  static matrix(t: Thing, out: THREE.Matrix4, time = 0) { _e.set(t.tilt ?? 0, t.ry, t.sway ? Math.sin(time * 1.1 + t.v) * t.sway : 0); _q.setFromEuler(_e); _s.set(t.s * (1 + t.sq * .5), t.s * (1 - t.sq), t.s * (1 + t.sq * .5)); return out.compose(t.p, _q, _s); }
  update(cam: THREE.PerspectiveCamera, px: number, dt: number) {
    this.t += dt; for (const s of this.sets.values()) { for (const b of s.lod) b?.begin(); for (const b of s.parts) b.begin(); } _f.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const h = 2 * Math.tan(cam.fov * Math.PI / 360); let tris = 0;
    for (const t of this.things) {
      const m = t.m; if (!m || t.hide || t.s <= .001) continue; const r = m.size * .5 * t.s; _sp.center.set(t.p.x, t.p.y + (m.box.max.y + m.box.min.y) * .5 * t.s, t.p.z); _sp.radius = r + 1.6; if (!_f.intersectsSphere(_sp)) continue; const d = Math.max(.2, cam.position.distanceTo(_sp.center) - r * .4), sz = m.size * t.s / (d * h) * px, k = sz * sz; const hy = (l: number) => t.lod === l ? .82 : 1.12; let lod = 2; if (!t.far) { if (k / m.lods[1].tris > this.detail * hy(0) || m.lods[0].tris < 700) lod = 0; else if (k / m.lods[2].tris > this.detail * hy(1)) lod = 1; } if (t.lodMax !== undefined && lod > t.lodMax) lod = t.lodMax; t.lod = lod; const S = this.setOf(m); let bi = lod; if (m.lods[2] === m.lods[1] && lod === 2) bi = 1; if (m.lods[1] === m.lods[0] && bi === 1) bi = 0; const b = S.lod[bi] ??= new Batch(this.root, m.lods[bi], !m.id.startsWith('grass-') && !/~\w+p$/.test(m.id)); Town.matrix(t, _m, this.t); b.push(_m, t); tris += m.lods[bi].tris;
      if (bi === 0 && m.parts.length) m.parts.forEach((p, i) => { const pb = S.parts[i] ??= new Batch(this.root, { solid: p.geo }, true); let a = 0, ax = 0; const v = this.t + t.v; if (p.name.startsWith('wheel')) a = v * .55; else if (p.name === 'propeller') { a = v * 9; ax = 2; } else if (p.name === 'arm') { if (m.id === 'shishi') { const c = v % 5; a = c < 4 ? 0 : c < 4.3 ? (c - 4) / .3 * .7 : Math.max(0, .7 - (c - 4.3) * 1.2); } else a = Math.sin(v * 2.6) * .5 * Math.max(0, Math.sin(v * .5)) - .1; } else if (p.name === 'lid') a = -(t.spin ?? 0); else if (p.name === 'feather') a = Math.sin(v * 5) * .3; ax === 2 ? _a.makeRotationZ(a) : _a.makeRotationX(a); _a.setPosition(p.pivot); _b.multiplyMatrices(_m, _a); pb.push(_b, t); });
    }
    this.tris = tris; for (const s of this.sets.values()) { for (const b of s.lod) b?.end(this.lines); for (const b of s.parts) b.end(this.lines); }
  }
}
