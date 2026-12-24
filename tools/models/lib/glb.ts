// Made by Claude — 建模工具：輸出獨立 GLB
import { Document, NodeIO, Node, Accessor } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import * as THREE from 'three';
import fs from 'node:fs'; import path from 'node:path';
import { G, Model, V3, bakeAO, emptyG, tessellate } from './geo';

await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
export const OUT = path.resolve(import.meta.dirname, '../../../public/models');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
export interface Entry { id: string; file: string; label: string; kind: string; parts: string[]; clips: string[]; tris: number; kb: number; extras?: Record<string, unknown> }

export interface MatDef { rough?: number; metal?: number; emis?: V3; alpha?: number }
export const MATS: Record<string, MatDef> = { body: { rough: .85 }, foliage: { rough: .9 }, grass: { rough: .95 }, water: { rough: .15, alpha: .82 }, light: { rough: .6, emis: [1, .72, .36] }, window: { rough: .5, emis: [1, .78, .45] }, noren: { rough: .95 }, gold: { rough: .28, metal: .75 }, glass: { rough: .08, alpha: .45 }, glow: { rough: .6, emis: [1, 1, 1] }, cat: { rough: .82 }, fine: { rough: .9 }, skin: { rough: .85 }, skinb: { rough: .85 }, skinf: { rough: .85 }, feat: { rough: .6 }, hair: { rough: .7 }, eye: { rough: .18 } };

function material(doc: Document, name: string) {
  const f = doc.getRoot().listMaterials().find(m => m.getName() === name); if (f) return f; const d = MATS[name] ?? MATS.body; const m = doc.createMaterial(name).setRoughnessFactor(d.rough ?? .85).setMetallicFactor(d.metal ?? 0);
  if (d.emis) m.setEmissiveFactor(name === 'glow' ? [.35, .35, .35] : [0, 0, 0]); if (d.alpha) m.setAlphaMode('BLEND').setBaseColorFactor([1, 1, 1, d.alpha]); return m;
}

/** 去掉用不到的浮點尾數，讓檔案更小（誤差小於 1 公釐） */
function trimBits(a: Float32Array, bits: number) { const u = new Uint32Array(a.buffer), h = 1 << (bits - 1), m = ~((1 << bits) - 1); for (let i = 0; i < u.length; i++) u[i] = (u[i] + h) & m; return a; }
export const Q = 2048;
function prim(doc: Document, g: G, mat: string, pivot: V3 = [0, 0, 0], quant = false) {
  const buf = doc.getRoot().listBuffers()[0] ?? doc.createBuffer(); const n = g.p.length / 3; const skinned = !!g.j; const pos = new Float32Array(n * 3); for (let k = 0; k < n * 3; k++) pos[k] = g.p[k] - pivot[k % 3]; trimBits(pos, skinned ? 10 : 11);
  const nor = new Int8Array(n * 4), col = new Uint8Array(n * 4); for (let k = 0; k < n; k++) { for (let a = 0; a < 3; a++) { nor[k * 4 + a] = Math.round(Math.max(-1, Math.min(1, g.n[k * 3 + a])) * 127); col[k * 4 + a] = Math.round(Math.max(0, Math.min(1, g.c[k * 3 + a])) * 255); } col[k * 4 + 3] = g.ln && !g.ln[k] ? 0 : 255; }
  const nor3 = new Int8Array(n * 3); for (let k = 0; k < n; k++) for (let a = 0; a < 3; a++) nor3[k * 3 + a] = nor[k * 4 + a];
  const p = doc.createPrimitive().setMaterial(material(doc, mat)).setIndices(doc.createAccessor().setType('SCALAR').setArray(n > 65535 ? new Uint32Array(g.i) : new Uint16Array(g.i)).setBuffer(buf)).setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(quant ? new Int16Array(Array.from(pos, v => Math.round(v * Q))) : pos).setBuffer(buf)).setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(nor3).setNormalized(true).setBuffer(buf)).setAttribute('COLOR_0', doc.createAccessor().setType('VEC4').setArray(col).setNormalized(true).setBuffer(buf));
  if (skinned) { const w = new Uint8Array(n * 4); for (let k = 0; k < n; k++) { let s = 0; for (let a = 1; a < 4; a++) { w[k * 4 + a] = Math.round(g.w![k * 4 + a] * 255); s += w[k * 4 + a]; } w[k * 4] = 255 - s; } p.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(new Uint8Array(g.j!)).setBuffer(buf)).setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(w).setNormalized(true).setBuffer(buf)); }
  if (g.uv) p.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(new Uint16Array(g.uv.map(v => Math.round(Math.max(0, Math.min(1, v)) * 65535)))).setNormalized(true).setBuffer(buf));
  if (g.m) { for (const t of g.m) p.addTarget(doc.createPrimitiveTarget(t.name).setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(trimBits(new Float32Array(t.d), 10) as any).setBuffer(buf))); p.setExtras({ morphs: g.m.map(t => t.name) }); }
  return p;
}

/** 遠景簡化模型 */
export function simplify(g: G, ratio: number, err = .04): G {
  const target = Math.max(36, Math.floor(g.i.length * ratio / 3) * 3); if (g.i.length <= target) return g; const pos = new Float32Array(g.p), att = new Float32Array(g.p.length * 2); for (let k = 0; k < g.p.length / 3; k++) for (let a = 0; a < 3; a++) { att[k * 6 + a] = g.c[k * 3 + a]; att[k * 6 + 3 + a] = g.n[k * 3 + a]; }
  let [idx] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(g.i), pos, 3, att, 6, [.6, .6, .6, .15, .15, .15], null, target, err, ['Permissive' as any]); if (idx.length > target * 1.7 && !g.j) { const r = MeshoptSimplifier.simplifySloppy(new Uint32Array(g.i), pos, 3, null, target, err * 2.5); if (r[0].length > 30) idx = r[0]; }
  const o = emptyG(); if (g.j) { o.j = []; o.w = []; } const map = new Map<number, number>(); for (const v of idx) { let id = map.get(v); if (id === undefined) { id = o.p.length / 3; map.set(v, id); for (let a = 0; a < 3; a++) { o.p.push(g.p[v * 3 + a]); o.n.push(g.n[v * 3 + a]); o.c.push(g.c[v * 3 + a]); } if (g.j) for (let a = 0; a < 4; a++) { o.j!.push(g.j[v * 4 + a]); o.w!.push(g.w![v * 4 + a]); } } o.i.push(id); } return o;
}
/** 保留顏色交界與輪廓的減面：先做細、再把平坦處合併 */
export function slim(g: G, ratio: number, err: number): G {
  const n = g.p.length / 3, at = new Float32Array(n * 6); for (let k = 0; k < n; k++) for (let a = 0; a < 3; a++) { at[k * 6 + a] = g.c[k * 3 + a]; at[k * 6 + 3 + a] = g.n[k * 3 + a]; } const [ix] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(g.i), new Float32Array(g.p), 3, at, 6, [1.2, 1.2, 1.2, .22, .22, .22], null, Math.floor(g.i.length * ratio / 3) * 3, err, ['ErrorAbsolute']);
  const o: G = { ...emptyG(), j: g.j && [], w: g.w && [] }, map = new Map<number, number>(); for (const v of ix) { let d = map.get(v); if (d === undefined) { d = o.p.length / 3; map.set(v, d); for (let a = 0; a < 3; a++) { o.p.push(g.p[v * 3 + a]); o.n.push(g.n[v * 3 + a]); o.c.push(g.c[v * 3 + a]); } if (g.j) for (let a = 0; a < 4; a++) { o.j!.push(g.j[v * 4 + a]); o.w!.push(g.w![v * 4 + a]); } } o.i.push(d); } return o;
}
/** 樹葉的遠景：不壓成球，而是留下部分葉片並放大，內層團塊另外簡化 */
export function thinLeaves(g: G, ratio: number, single = false): G {
  const n = g.p.length / 3, up = new Int32Array(n).map((_, i) => i), find = (a: number) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (let k = 0; k < g.i.length; k += 3) { const a = find(g.i[k]); up[find(g.i[k + 1])] = a; up[find(g.i[k + 2])] = a; } const cs = new Map<number, number[]>(); for (let k = 0; k < g.i.length; k += 3) { const a = find(g.i[k]); let l = cs.get(a); if (!l) cs.set(a, l = []); l.push(g.i[k], g.i[k + 1], g.i[k + 2]); }
  const small: number[][] = [], big = emptyG(); for (const l of cs.values()) { if (l.length <= 72) small.push(l); else { const mp = new Map<number, number>(); for (const v of l) { let id = mp.get(v); if (id === undefined) { id = big.p.length / 3; mp.set(v, id); for (let a = 0; a < 3; a++) { big.p.push(g.p[v * 3 + a]); big.n.push(g.n[v * 3 + a]); big.c.push(g.c[v * 3 + a]); } } big.i.push(id); } } } if (small.length < 24) return simplify(g, ratio);
  const o = big.i.length ? simplify(big, Math.max(ratio * .8, .08), .12) : emptyG(), own = small[0].length <= 24 && !single, want = Math.min(small.length, Math.max(40, Math.round(g.i.length / 3 * ratio * (own ? 1.5 / (small[0].length / 3) : single ? 1.15 : .5)))), step = small.length / want, sc = Math.min(single ? 1.22 : 2.2, Math.sqrt(step) * (single ? .86 : .92));
  for (let k = 0; k < want; k++) { const l = small[Math.floor(k * step)], vs = [...new Set(l)], c = [0, 0, 0], nn = [0, 0, 0]; /* 針葉與竹葉面數本來就少：保留原形，從葉基放大 */ if (own) { const at = new Map<number, number>(), q = [0, 1, 2].map(a => g.p[vs[0] * 3 + a]), z = Math.min(1.7, sc); for (const v of vs) { at.set(v, o.p.length / 3); for (let a = 0; a < 3; a++) { o.p.push(q[a] + (g.p[v * 3 + a] - q[a]) * z); o.n.push(g.n[v * 3 + a]); o.c.push(g.c[v * 3 + a]); } } for (const v of l) o.i.push(at.get(v)!); continue; } for (const v of vs) for (let a = 0; a < 3; a++) { c[a] += g.p[v * 3 + a] / vs.length; nn[a] += g.n[v * 3 + a]; } let A = vs[0], fa = -1; for (const v of vs) { const q = Math.hypot(...[0, 1, 2].map(a => g.p[v * 3 + a] - c[a])); if (q > fa) { fa = q; A = v; } } const u = [0, 1, 2].map(a => g.p[A * 3 + a] - c[a]), lu = Math.hypot(...u) || 1, ln = Math.hypot(...nn) || 1, w = [(nn[1] * u[2] - nn[2] * u[1]) / ln / lu, (nn[2] * u[0] - nn[0] * u[2]) / ln / lu, (nn[0] * u[1] - nn[1] * u[0]) / ln / lu]; let lo = 0, hi = 0, bk = 0; for (const v of vs) { const q = [0, 1, 2].reduce((s, a) => s + (g.p[v * 3 + a] - c[a]) * w[a], 0), z = [0, 1, 2].reduce((s, a) => s + (g.p[v * 3 + a] - c[a]) * u[a] / lu, 0); lo = Math.min(lo, q); hi = Math.max(hi, q); bk = Math.min(bk, z); } const b = o.p.length / 3; for (const [e, f] of [[1, 0], [.25, hi], [bk / lu, hi * .45], [bk / lu * .9, lo * .6], [.1, lo]]) { for (let a = 0; a < 3; a++) { o.p.push(c[a] + (u[a] * e + w[a] * f) * sc); o.n.push(nn[a] / ln); o.c.push(g.c[A * 3 + a]); } } for (const t of [1, 2, 3]) { const [p, q, r] = [b, b + t, b + t + 1].map(i => [0, 1, 2].map(a => o.p[i * 3 + a])), e = q.map((x, a) => x - p[a]), f = r.map((x, a) => x - p[a]), up = (e[1] * f[2] - e[2] * f[1]) * nn[0] + (e[2] * f[0] - e[0] * f[2]) * nn[1] + (e[0] * f[1] - e[1] * f[0]) * nn[2] > 0; if (!single || up) o.i.push(b, b + t, b + t + 1); if (!single || !up) o.i.push(b, b + t + 1, b + t); } }
  return o;
}
export function mergeG(gs: G[]): G { const o = emptyG(); const sk = gs.some(g => g.j); if (sk) { o.j = []; o.w = []; } for (const g of gs) { const b = o.p.length / 3; for (const v of g.p) o.p.push(v); for (const v of g.n) o.n.push(v); for (const v of g.c) o.c.push(v); for (const v of g.i) o.i.push(v + b); if (sk) { for (const v of g.j!) o.j!.push(v); for (const v of g.w!) o.w!.push(v); } } return o; }

async function save(doc: Document, file: string) {
  doc.getRoot().getAsset().generator = 'cat-town model tools — Made by Claude'; doc.createExtension(KHRMeshQuantization).setRequired(true); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE }); const bin = await io.writeBinary(doc); fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true }); fs.writeFileSync(path.join(OUT, file), bin); return bin.length / 1024;
}

/** 靜態或部件式物件（建築、裝飾、道具） */
export async function writeModel(m: Model, kind: string, dir = kind): Promise<Entry> {
  const parts = m.parts.filter(p => !p.empty); for (const p of parts) { if (p.tess) tessellate(p.g, p.tess, (p as any).tessN ?? 3); if ((p as any).aoK) (p.g as any).aoK = (p as any).aoK; if (['foliage', 'grass', 'sakura', 'maple', 'ginkgo'].includes(p.mat)) (p.g as any).aoK = .34; if (p.mat === 'water') (p.g as any).aoK = .3; } if (!m.aoOff) bakeAO(parts.filter(p => p.mat !== 'glow' && p.mat !== 'light' && p.mat !== 'window').map(p => p.g), { dist: m.aoDist, power: m.aoPower, ground: m.ground });
  const doc = new Document(); doc.createBuffer(); const root = doc.createNode(m.id); const sc = doc.createScene(m.id).addChild(root); doc.getRoot().setDefaultScene(sc); let tris = 0; if (Object.keys(m.extras).length) root.setExtras(m.extras);
  for (const p of parts) { const n = doc.createNode(p.name).setTranslation(p.pivot).setScale([1 / Q, 1 / Q, 1 / Q]).setMesh(doc.createMesh(p.name).addPrimitive(prim(doc, p.g, p.mat, p.pivot, true))); if (Object.keys(p.extras).length) n.setExtras(p.extras); root.addChild(n); tris += p.g.i.length / 3; }
  if (m.lod && tris > 160) { const all = mergeG(parts.map(p => p.g)); for (const [k, ratio] of [[1, m.lod], [2, m.lod * .3]] as const) { if (k === 2 && tris < 1500) break; for (const [suffix, sel] of [['', (q: string) => !['light', 'window', 'water', 'foliage', 'grass', 'sakura', 'maple', 'ginkgo', 'noren'].includes(q)], ['_light', (q: string) => q === 'light' || q === 'window'], ['_water', (q: string) => q === 'water'], ['_foliage', (q: string) => q === 'foliage'], ['_grass', (q: string) => q === 'grass'], ['_sakura', (q: string) => q === 'sakura'], ['_maple', (q: string) => q === 'maple'], ['_ginkgo', (q: string) => q === 'ginkgo'], ['_noren', (q: string) => q === 'noren']] as [string, (q: string) => boolean][]) { const sel2 = parts.filter(p => sel(p.mat)); if (!sel2.length) continue; const own = sel2.filter(p => !(p as any).lodG), far = sel2.filter(p => (p as any).lodG).map(p => (p as any).lodG as G); let l = own.length ? /foliage|sakura|maple|ginkgo/.test(suffix) ? thinLeaves(mergeG(own.map(p => p.g)), ratio, suffix !== '_foliage') : simplify(mergeG(own.map(p => p.g)), suffix === '_light' || suffix === '_water' ? Math.max(ratio, .3) : ratio) : emptyG(); if (far.length) l = mergeG([l, ...far.map((f, j) => k === 1 || (sel2.filter(p => (p as any).lodG)[j] as any).lodK ? f : simplify(f, .3))]); if (l.i.length) root.addChild(doc.createNode('LOD' + k + suffix).setScale([1 / Q, 1 / Q, 1 / Q]).setMesh(doc.createMesh('LOD' + k + suffix).addPrimitive(prim(doc, l, suffix ? suffix.slice(1) : 'body', [0, 0, 0], true)))); } } void all; }
  const file = `${dir}/${m.id}-Claude.glb`; const kb = await save(doc, file); return { id: m.id, file, label: m.label, kind, parts: parts.map(p => p.name), clips: [], tris, kb: Math.round(kb * 10) / 10, extras: m.extras };
}

export interface Bone { name: string; parent: string | null; pos: V3; scale?: number }
export interface SkinPart { name: string; mat: string; g: G }
export interface ClipDef { name: string; dur: number; tracks: Record<string, { t: number[]; q?: number[]; p?: number[]; s?: number[] }> }

export function addSkeleton(doc: Document, bones: Bone[], scale: number) {
  const nodes = new Map<string, Node>(); const rootBone = bones[0]; for (const b of bones) { const par = b.parent ? bones.find(x => x.name === b.parent)! : null; const l: V3 = par ? [b.pos[0] - par.pos[0], b.pos[1] - par.pos[1], b.pos[2] - par.pos[2]] : b.pos; const n = doc.createNode(b.name).setTranslation([l[0] * scale, l[1] * scale, l[2] * scale]); if (b.scale !== undefined) n.setScale([b.scale, b.scale, b.scale]); nodes.set(b.name, n); if (par) nodes.get(par.name)!.addChild(n); }
  return { nodes, root: nodes.get(rootBone.name)! };
}
export function addClips(doc: Document, nodes: Map<string, Node>, clips: ClipDef[], scale: number, rest?: Bone[]) {
  const buf = doc.getRoot().listBuffers()[0]; const times = new Map<string, Accessor>(); for (const c of clips) {
    const an = doc.createAnimation(c.name); for (const [bone, tr] of Object.entries(c.tracks)) {
      const node = nodes.get(bone); if (!node) continue; const mk = (path2: 'rotation' | 'translation' | 'scale', arr: Float32Array | Int16Array, type: 'VEC3' | 'VEC4', norm = false) => { const cnt = arr.length / (type === 'VEC4' ? 4 : 3), tk = cnt === 1 ? '1' : tr.t.length + ':' + tr.t[tr.t.length - 1]; let T = times.get(tk); if (!T) { T = doc.createAccessor().setType('SCALAR').setArray(new Float32Array(cnt === 1 ? [0] : tr.t)).setBuffer(buf); times.set(tk, T); } const s = doc.createAnimationSampler().setInput(T).setOutput(doc.createAccessor().setType(type).setArray(arr as any).setNormalized(norm).setBuffer(buf)).setInterpolation('LINEAR'); an.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath(path2).setSampler(s)); };
      if (tr.q) mk('rotation', new Int16Array(tr.q.map(v => Math.max(-32767, Math.min(32767, Math.round(v * 4095) * 8)))), 'VEC4', true); if (tr.p) mk('translation', new Float32Array(tr.p.map(v => v * scale)), 'VEC3'); if (tr.s) mk('scale', new Float32Array(tr.s), 'VEC3');
    }
  }
}
/** 有骨架的角色或合身配件 */
export async function writeSkinned(id: string, label: string, kind: string, dir: string, bones: Bone[], parts: SkinPart[], o: { scale: number; clips?: ClipDef[]; extras?: Record<string, unknown>; lod?: number; /** 逐部件的遠景模型（換裝時才能分開組合） */ lodParts?: number; ao?: number; aoDist?: number; ground?: boolean; /** 遠景改用頂點顏色：把貼圖顏色抄到頂點上 */ bake?: (p: SkinPart) => { g: G; mat: string } }): Promise<Entry> {
  const live = parts.filter(p => p.g.i.length); bakeAO(live.filter(p => p.mat !== 'glow' && p.name !== 'skin-head' && p.name !== 'face').map(p => p.g), { dist: o.aoDist ?? 1.6, power: o.ao ?? .5, ground: o.ground ?? false, tint: [.62, .5, .56] }); const doc = new Document(); const buf = doc.createBuffer(); const top = doc.createNode(id); const sc = doc.createScene(id).addChild(top); doc.getRoot().setDefaultScene(sc); if (o.extras) top.setExtras(o.extras);
  const { nodes, root } = addSkeleton(doc, bones, o.scale); top.addChild(root); const ibm = new Float32Array(bones.length * 16); bones.forEach((b, i) => { new THREE.Matrix4().makeTranslation(-b.pos[0] * o.scale, -b.pos[1] * o.scale, -b.pos[2] * o.scale).toArray(ibm, i * 16); });
  const skinN = doc.createSkin(id).setSkeleton(root).setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(ibm).setBuffer(buf)); for (const b of bones) skinN.addJoint(nodes.get(b.name)!); let tris = 0; const sg = (g: G): G => ({ ...g, p: g.p.map(v => v * o.scale), m: g.m?.map(t => ({ name: t.name, d: t.d.map(v => v * o.scale) })) });
  for (const p of live) { const me = doc.createMesh(p.name).addPrimitive(prim(doc, sg(p.g), p.mat)); if (p.g.m) me.setExtras({ targetNames: p.g.m.map(t => t.name) }).setWeights(p.g.m.map(() => 0)); top.addChild(doc.createNode(p.name).setMesh(me).setSkin(skinN)); tris += p.g.i.length / 3; }
  if (o.lod) { const opaque = live.filter(p => p.mat !== 'glass'); if (opaque.length) { const l = simplify(mergeG(opaque.map(p => sg(p.g))), o.lod, .06); top.addChild(doc.createNode('LOD1').setMesh(doc.createMesh('LOD1').addPrimitive(prim(doc, l, 'cat'))).setSkin(skinN)); } }
  if (o.lodParts) for (const q of live) { const p = o.bake ? { ...q, ...o.bake(q) } : q; if (!p.g.i.length) continue; const n = p.g.i.length / 3, l = n < 90 ? sg(p.g) : simplify(sg(p.g), Math.max(o.lodParts, 70 / n), .05); top.addChild(doc.createNode('LOD~' + p.name).setMesh(doc.createMesh('LOD~' + p.name).addPrimitive(prim(doc, l, p.mat))).setSkin(skinN)); }
  if (o.clips) addClips(doc, nodes, o.clips, o.scale); const file = `${dir}/${id}-Claude.glb`; const kb = await save(doc, file); return { id, file, label, kind, parts: live.map(p => p.name), clips: (o.clips ?? []).map(c => c.name), tris, kb: Math.round(kb * 10) / 10, extras: o.extras };
}
/** 只有骨架與動作的檔案（共用動作庫） */
export async function writeClips(id: string, label: string, dir: string, bones: Bone[], clips: ClipDef[], scale: number): Promise<Entry> {
  const doc = new Document(); doc.createBuffer(); const top = doc.createNode(id); doc.getRoot().setDefaultScene(doc.createScene(id).addChild(top)); const { nodes, root } = addSkeleton(doc, bones, scale); top.addChild(root); addClips(doc, nodes, clips, scale); const file = `${dir}/${id}-Claude.glb`; const kb = await save(doc, file); return { id, file, label, kind: 'animation', parts: [], clips: clips.map(c => c.name), tris: 0, kb: Math.round(kb * 10) / 10 };
}
export function saveManifest(name: string, entries: Entry[]) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `manifest-${name}.json`), JSON.stringify(entries)); const t = entries.reduce((a, e) => a + e.kb, 0); console.log(`${name}: ${entries.length} 個模型，${Math.round(t)} KB`); }
