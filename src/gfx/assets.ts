// Made by Claude — 模型載入：把 GLB 依材質合併成少數幾層，供大量重複物件共用
import * as THREE from 'three';
import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CLASS_OF, SURF, lineMat, townMat } from './toon';
import { ver } from './ver';

export const BASE = (import.meta as any).env?.BASE_URL ?? '/';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder as any);
const files = new Map<string, Promise<GLTF>>();
export const progress = { total: 0, done: 0, on: () => { } };
/** 載入 GLB；失敗會自動重試，並保留快取 */
export function gltf(path: string): Promise<GLTF> {
  let p = files.get(path); if (p) return p; progress.total++; const url = BASE + ver(`models/${path}-Claude.glb`);
  const go = (n: number): Promise<GLTF> => loader.loadAsync(url).catch(e => n > 0 ? new Promise<void>(r => setTimeout(r, 700 * (4 - n))).then(() => go(n - 1)) : Promise.reject(e));
  p = go(3).then(g => { progress.done++; progress.on(); return g; }, e => { files.delete(path); progress.done++; progress.on(); throw e; }); files.set(path, p); return p;
}

export interface Geo { g: THREE.BufferGeometry; l: THREE.BufferGeometry | null }
export interface Lod { solid: Geo | null; water: Geo | null; glass: Geo | null; tris: number }
export interface MovePart { name: string; pivot: THREE.Vector3; geo: Geo }
export interface TownModel { id: string; lods: Lod[]; parts: MovePart[]; box: THREE.Box3; size: number; lamps: [number, number, number, number][]; doors: number }
const NOLINE = new Set(['fine', 'eye', 'glow', 'glass', 'water']); const MOVE = new Set(['wheel', 'propeller', 'arm', 'lid', 'feather']);
interface Src { m: THREE.Mesh; mat: string; name: string; tf: THREE.Matrix4; /** 家具的灰色：石頭、金屬，其餘是光滑面 */ grey?: number; /** 房子：遠景的淺色面當作灰泥牆 */ house?: boolean }
const METAL = /^in-(ramen-pot|sink|washer|fan|stove|flower-buckets|buckets|lens|hook|tin-shelf|gate|cut-table)$/, STONY = /^in-(millstone|fountain|komaneko|pond|kamado|bean-stove|pestles|ofuro|irori)$/; const greyOf = (id: string) => !id.startsWith('in-') ? undefined : METAL.test(id) ? SURF.metal : STONY.test(id) ? SURF.stone : 255;

/** 依部件名稱與顏色判斷表面種類，讓木頭有木紋、石頭有斑點、瓦片有光澤 */
function surf(s: Src, r: number, g: number, b: number, ny: number): number {
  const m = s.mat; if (m === 'light' || m === 'window' || m === 'glass' || m === 'water' || CLASS_OF[m]) return 255; if (m === 'noren') return SURF.cloth; if (m === 'gold') return SURF.gold; const n = s.name, hi = Math.max(r, g, b), lo = Math.min(r, g, b), sat = (hi - lo) / Math.max(hi, .004);
  if (n.startsWith('matx')) return SURF.matx; if (n.startsWith('matz')) return SURF.matz; if (n === 'cliff') return SURF.stone; if (n === 'ground' || n === 'turf') return SURF.ground; if (/^roof/.test(n) && !/eaves|gable/.test(n) && b > r * .8) return SURF.roof; if (hi === r && r > .25 && g > r * .55 && b < g * .38 && sat > .72) return SURF.gold; if (n.startsWith('LOD') && b > r * 1.04 && sat > .16 && hi < .5 && ny > .2) return SURF.roof;
  if (hi === r && g >= b && sat > .42 && sat < .88 && g > r * .3 && g < r * .82) return SURF.wood; if (sat < .2 && hi < .62) return s.grey === undefined ? SURF.stone : s.grey === SURF.metal && hi < .06 ? 255 : s.grey; if (hi > .62 && sat < .36 && /wall|gable|LOD/.test(n) && !(n.startsWith('LOD') && (!s.house || b > r * 1.05))) return SURF.plaster; return 255;
}
function build(list: Src[], line = true): Geo | null {
  if (!list.length) return null; list = [...list].sort((a, b) => +NOLINE.has(a.mat) - +NOLINE.has(b.mat)); let nv = 0, ni = 0, nl = 0; for (const s of list) { nv += s.m.geometry.attributes.position.count; const c = s.m.geometry.index!.count; ni += c; if (!NOLINE.has(s.mat)) nl += c; }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), F = new Int8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0; const p = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const s of list) {
    const g = s.m.geometry, a = g.attributes, ct = a.position.count, col = a.color; nm.getNormalMatrix(s.tf); const em = s.mat === 'light' || s.mat === 'window' ? 127 : 0, sway = s.mat === 'noren' ? 1 : s.mat === 'foliage' || s.mat === 'sakura' || s.mat === 'maple' || s.mat === 'ginkgo' ? .22 : 0, cls = (CLASS_OF[s.mat] ?? 0) * 10; const u = s.m.userData.slide !== undefined ? s.m.userData : s.m.parent?.userData ?? {}, slide = s.name.startsWith('door') ? (u.slide ?? -.3) * Math.cos(u.ry ?? 0) : 0;
    let y0 = 1e9, y1 = -1e9; for (let k = 0; k < ct; k++) { p.fromBufferAttribute(a.position as any, k).applyMatrix4(s.tf); P[(v + k) * 3] = p.x; P[(v + k) * 3 + 1] = p.y; P[(v + k) * 3 + 2] = p.z; y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); n.fromBufferAttribute(a.normal as any, k).applyMatrix3(nm).normalize(); if (!(n.lengthSq() > .1)) n.set(0, 1, 0); N[(v + k) * 4] = n.x * 127; N[(v + k) * 4 + 1] = n.y * 127; N[(v + k) * 4 + 2] = n.z * 127; if (col) { C[(v + k) * 4] = col.getX(k) * 255; C[(v + k) * 4 + 1] = col.getY(k) * 255; C[(v + k) * 4 + 2] = col.getZ(k) * 255; } else C.fill(255, (v + k) * 4, (v + k) * 4 + 3); C[(v + k) * 4 + 3] = surf(s, C[(v + k) * 4] / 255, C[(v + k) * 4 + 1] / 255, C[(v + k) * 4 + 2] / 255, n.y); }
    const h = Math.max(.01, y1 - y0); for (let k = 0; k < ct; k++) { const t = (P[(v + k) * 3 + 1] - y0) / h, w = s.mat === 'noren' ? 1 - t : sway ? t : 0; F[(v + k) * 4] = em; F[(v + k) * 4 + 1] = (sway ? sway * (s.mat === 'noren' ? w : w * w) : 0) * 127; F[(v + k) * 4 + 2] = slide * 127; F[(v + k) * 4 + 3] = cls; } const ix = g.index!; for (let k = 0; k < ix.count; k++) I[i + k] = ix.getX(k) + v; v += ct; i += ix.count;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aFx', new THREE.BufferAttribute(F, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
  let l: THREE.BufferGeometry | null = null; if (line && nl) { l = new THREE.BufferGeometry(); for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(I.slice(0, nl), 1)); l.boundingSphere = g.boundingSphere; } return { g, l };
}
const lodOf = (g: Src[], line: boolean): Lod => { const f = (k: string) => g.filter(s => (s.mat === 'water' || s.mat === 'glass' ? s.mat : 'solid') === k); const o = { solid: build(f('solid'), line), water: build(f('water'), false), glass: build(f('glass'), false), tris: 0 }; o.tris = [o.solid, o.water, o.glass].reduce((a, x) => a + (x ? x.g.index!.count / 3 : 0), 0); return o; };
const models = new Map<string, Promise<TownModel>>(); export const ready = new Map<string, TownModel>();
export const dirOf = (id: string) => /^(in|room)-/.test(id) ? 'rooms/' : /-[ls]\d$/.test(id) ? 'buildings/' : 'town/';
export function townModel(id: string): Promise<TownModel> {
  let p = models.get(id); if (p) return p; p = gltf(dirOf(id) + id).then(g => {
    g.scene.updateMatrixWorld(true); const all: Src[][] = [[], [], []], parts = new Map<string, Src[]>(); const box = new THREE.Box3(), lamps: TownModel['lamps'] = []; const line = !id.startsWith('cloud'); let doors = 0;
    g.scene.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; const mat = (m.material as THREE.Material).name, name = m.name || m.parent!.name; const L = name.startsWith('LOD') ? +name[3] : 0; const s: Src = { m, mat, name, tf: m.matrixWorld.clone(), grey: greyOf(id), house: /-[ls]\d$/.test(id) }; if (L) { all[L].push(s); return; } if (name.startsWith('door')) doors++; const b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position as any).applyMatrix4(m.matrixWorld); if (name !== 'smoke') box.union(b); if (mat === 'light') { const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); lamps.push([c.x, c.y, c.z, Math.max(z.x, z.y, z.z) * .5]); } const mv = name.replace(/\d+$/, ''); if (MOVE.has(mv)) { const pv = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld); s.tf.premultiply(new THREE.Matrix4().makeTranslation(-pv.x, -pv.y, -pv.z)); (parts.get(name) ?? parts.set(name, []).get(name)!).push(s); s.m.userData.pv = pv; } else all[0].push(s); });
    if (!all[1].length) all[1] = parts.size ? all[0].concat([...parts.values()].flat().map(s => ({ ...s, tf: s.m.matrixWorld.clone() }))) : all[0]; if (!all[2].length) all[2] = all[1]; const lods = [lodOf(all[0], line)]; lods.push(all[1] === all[0] ? lods[0] : lodOf(all[1], line)); lods.push(all[2] === all[1] ? lods[1] : lodOf(all[2], line)); lamps.sort((a, b) => b[3] - a[3]);
    const M: TownModel = { id, lods, box, size: box.getSize(new THREE.Vector3()).length(), lamps: lamps.slice(0, 8), doors, parts: [...parts].map(([name, l]) => ({ name, pivot: l[0].m.userData.pv, geo: build(l)! })) }; ready.set(id, M); files.delete(dirOf(id) + id); return M;
  }); p.catch(() => models.delete(id)); models.set(id, p); return p;
}
/** 室內外殼：一個檔案裡有地板、四面牆、天花板與庭院，依名稱 ~ 後面的代號拆成可各自淡出的幾塊 */
const rooms = new Map<string, Promise<string[]>>(); const YARD = new Set(['cliff', 'ground', 'turf', 'tuft', 'rock']);
export function roomModel(id: string): Promise<string[]> {
  let p = rooms.get(id); if (p) return p; p = gltf('rooms/room-' + id).then(g => {
    g.scene.updateMatrixWorld(true); const by = new Map<string, Src[]>(); g.scene.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; const full = (m.name || m.parent!.name).includes('~') ? m.name || m.parent!.name : m.parent!.name, k = full.indexOf('~'), name = k < 0 ? full : full.slice(0, k); let gr = k < 0 ? 'F' : /^[A-Z]\d*p?/.exec(full.slice(k + 1))?.[0] ?? 'F'; if (gr === 'F' && (YARD.has(name) || /^(cliff|ground|turf|tuft|rock)/.test(name))) gr = 'Y'; (by.get(gr) ?? by.set(gr, []).get(gr)!).push({ m, mat: (m.material as THREE.Material).name, name, tf: m.matrixWorld.clone() }); });
    for (const [k, l] of by) { const key = `room-${id}~${k}`, box = new THREE.Box3(), lamps: TownModel['lamps'] = []; for (const s of l) { const b = new THREE.Box3().setFromBufferAttribute(s.m.geometry.attributes.position as any).applyMatrix4(s.tf); box.union(b); } const L = lodOf(l, true); /* 牆和門離中心很遠，用最遠的距離算大小，才不會被當成在畫面外 */ const M: TownModel = { id: key, lods: [L, L, L], box, size: 2 * Math.hypot(Math.max(-box.min.x, box.max.x), Math.max(-box.min.z, box.max.z)), lamps, doors: 0, parts: [] }; ready.set(key, M); models.set(key, Promise.resolve(M)); }
    files.delete('rooms/room-' + id); return [...by.keys()];
  }); p.catch(() => rooms.delete(id)); rooms.set(id, p); return p;
}
const share = (geo: Geo, mat: THREE.Material, line: boolean, cast: boolean) => { const g = new THREE.Group(); const m = new THREE.Mesh(geo.g, mat); m.castShadow = cast; m.receiveShadow = true; g.add(m); if (line && geo.l) g.add(new THREE.Mesh(geo.l, lineMat(true))); return g; };
/** 單獨使用的小道具（手持、小任務、扭蛋特寫） */
export function propOf(m: TownModel, o: { lod?: number; cast?: boolean; line?: boolean; tint?: string } = {}): THREE.Group & { parts: Record<string, THREE.Object3D> } {
  const r = new THREE.Group() as any, L = m.lods[o.lod ?? 0]; r.parts = {}; let solid = townMat('solid'); if (o.tint) solid = tinted(o.tint); if (L.solid) r.add(share(L.solid, solid, o.line !== false, o.cast !== false)); if (L.water) r.add(share(L.water, townMat('water'), false, false)); if (L.glass) r.add(share(L.glass, townMat('glass'), false, false)); if (!o.lod) for (const p of m.parts) { const g = share(p.geo, solid, true, true); g.position.copy(p.pivot); r.add(g); r.parts[p.name] = g; } return r;
}
const tints = new Map<string, THREE.Material>(); function tinted(c: string) { let m = tints.get(c); if (!m) { const b = townMat('solid') as THREE.MeshToonMaterial; const t = b.clone(); t.defines = { ...(b as any).defines }; t.onBeforeCompile = b.onBeforeCompile; t.customProgramCacheKey = b.customProgramCacheKey; t.color.set(c); m = t; tints.set(c, m); } return m; }
export const prop = async (id: string, o?: Parameters<typeof propOf>[1]) => propOf(await townModel(id), o);
