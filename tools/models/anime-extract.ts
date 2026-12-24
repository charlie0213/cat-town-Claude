// Made by Claude — 素材整理：從 pixiv「VRoid Studio」官方 CC0 範例模型取出臉、身體、髮束與貼圖，換成本專案的格式
// 只在本機執行一次：npx tsx tools/models/anime-extract.ts <放 .glb 的資料夾>；輸出 tools/models/base/anime-*.gz 與 public/models/humans/tex-*.webp
import { NodeIO, Primitive } from '@gltf-transform/core';
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import sharp from 'sharp';

const DIR = process.argv[2] ?? 'public/models/dev/vroid', BASE = path.resolve(import.meta.dirname, 'base'), TEX = path.resolve(import.meta.dirname, '../../public/models/humans');
interface Img { key: string; data: Uint8Array; w: number; h: number }
export interface Raw { mesh: string; mat: string; img: Img | null; col: number[]; p: Float32Array; n: Float32Array; uv: Float32Array; j: string[]; ji: Uint16Array; w: Float32Array; i: Uint32Array; morph: Map<string, Float32Array> }
const io = new NodeIO(); (io as any).setLogger?.({ debug() { }, info() { }, warn() { }, error: console.error });
const imgs = new Map<string, Img>();
async function read(id: string) {
  const doc = await io.readBinary(fs.readFileSync(path.join(DIR, id + '.glb'))), R = doc.getRoot(), out: Raw[] = [], joints: Record<string, number[]> = {};
  for (const n of R.listNodes()) { const t = n.getWorldTranslation(); joints[n.getName()] = [-t[0] * 10, t[1] * 10, -t[2] * 10]; }
  const skins = new Map(R.listNodes().filter(n => n.getMesh() && n.getSkin()).map(n => [n.getMesh()!, n.getSkin()!.listJoints().map(j => j.getName())]));
  for (const m of R.listMeshes()) for (const p of m.listPrimitives()) {
    const A = (s: string) => p.getAttribute(s)!.getArray()!, P = p.getAttribute('POSITION')!, n = P.getCount(), mt = p.getMaterial()!, tx = mt.getBaseColorTexture(); let img: Img | null = null;
    if (tx) { const key = id + ':' + tx.getName(); img = imgs.get(key) ?? null; if (!img) { const md = await sharp(tx.getImage()!).metadata(); img = { key, data: tx.getImage()!, w: md.width!, h: md.height! }; imgs.set(key, img); } }
    const flip = (a: ArrayLike<number>, k: number) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { o[i] = -a[i] * k; o[i + 1] = a[i + 1] * k; o[i + 2] = -a[i + 2] * k; } return o; };
    const W = p.getAttribute('WEIGHTS_0')!, w = new Float32Array(n * 4), el: number[] = []; for (let k = 0; k < n; k++) { W.getElement(k, el); for (let a = 0; a < 4; a++) w[k * 4 + a] = el[a]; }
    const names: string[] = ((p.getExtras() as any).targetNames ?? (m.getExtras() as any).targetNames ?? []), morph = new Map<string, Float32Array>(); p.listTargets().forEach((t, k) => { const a = t.getAttribute('POSITION'); if (a) { const f = flip(a.getArray()!, 10); morph.set((names[k] ?? t.getName()).replace(/^.*Fcl_/i, ''), f); } });
    out.push({ mesh: m.getName(), mat: mt.getName(), img, col: mt.getBaseColorFactor(), p: flip(A('POSITION'), 10), n: flip(A('NORMAL'), 1), uv: new Float32Array(A('TEXCOORD_0')), j: skins.get(m) ?? [], ji: new Uint16Array(A('JOINTS_0')), w, i: new Uint32Array(p.getIndices()!.getArray()!), morph });
  }
  return { id, prims: out, joints };
}
type Model = Awaited<ReturnType<typeof read>>;
/** 只留下用到的頂點 */
function compact(r: Raw, tris: ArrayLike<number> = r.i) {
  const map = new Map<number, number>(), i: number[] = []; for (let k = 0; k < tris.length; k++) { const v = tris[k]; let d = map.get(v); if (d === undefined) map.set(v, d = map.size); i.push(d); } const vs = [...map.keys()];
  const pick = (a: ArrayLike<number>, s: number) => vs.flatMap(v => Array.from({ length: s }, (_, k) => a[v * s + k])); return { vs, i, p: pick(r.p, 3), n: pick(r.n, 3), uv: pick(r.uv, 2), ji: pick(r.ji, 4), w: pick(r.w, 4) };
}
const rnd = (a: number[], d: number) => { const k = 10 ** d; return a.map(v => Math.round(v * k) / k); };
const save = (name: string, o: unknown) => { const b = zlib.gzipSync(JSON.stringify(o), { level: 9 }); fs.writeFileSync(path.join(BASE, name + '.json.gz'), b); console.log(name, Math.round(b.length / 1024) + 'KB'); };

/** 兩顆同拓撲的頭之間的等比縮放與位移（以眼睛以上的頭骨為準） */
function similar(a: Float32Array, b: Float32Array, vs: number[]) { const ca = [0, 0, 0], cb = [0, 0, 0]; for (const v of vs) for (let k = 0; k < 3; k++) { ca[k] += a[v * 3 + k] / vs.length; cb[k] += b[v * 3 + k] / vs.length; } let x = 0, y = 0; for (const v of vs) for (let k = 0; k < 3; k++) { x += (a[v * 3 + k] - ca[k]) * (b[v * 3 + k] - cb[k]); y += (a[v * 3 + k] - ca[k]) ** 2; } const s = x / y; return { s, f: (p: ArrayLike<number>, i: number) => [0, 1, 2].map(k => (p[i + k] - ca[k]) * s + cb[k]) }; }

// ── 貼圖 ──
type RGBA = { d: Buffer; w: number; h: number };
const raw = async (im: Img, box?: number[], size?: [number, number]): Promise<RGBA> => { let s = sharp(im.data).ensureAlpha(); if (box) s = sharp(await s.extract({ left: box[0], top: box[1], width: box[2], height: box[3] }).png().toBuffer()); if (size) s = s.resize(size[0], size[1], { fit: 'fill', kernel: 'lanczos3' }); const { data, info } = await s.raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const lum = (d: Buffer, k: number) => .3 * d[k] + .59 * d[k + 1] + .11 * d[k + 2];
/** 透明處補上鄰近顏色，縮小時邊緣才不會發白 */
function bleed(t: RGBA, n = 6) { const { d, w, h } = t; let on = new Uint8Array(w * h); for (let k = 0; k < w * h; k++) on[k] = d[k * 4 + 3] > 8 ? 1 : 0; for (let q = 0; q < n; q++) { const nx = on.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (on[k]) continue; let r = 0, g = 0, b = 0, c = 0; for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + e; if (u < 0 || v < 0 || u >= w || v >= h || !on[v * w + u]) continue; const j = (v * w + u) * 4; r += d[j]; g += d[j + 1]; b += d[j + 2]; c++; } if (c) { d[k * 4] = r / c; d[k * 4 + 1] = g / c; d[k * 4 + 2] = b / c; nx[k] = 1; } } on = nx; } return t; }
const uvBox = (r: Raw, im: Img, pad = 6) => { let a = 1, b = 1, c = 0, d = 0; for (const v of r.i) { const x = r.uv[v * 2], y = r.uv[v * 2 + 1]; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } const x0 = Math.max(0, Math.floor(a * im.w) - pad), y0 = Math.max(0, Math.floor(b * im.h) - pad); return [x0, y0, Math.min(im.w, Math.ceil(c * im.w) + pad) - x0, Math.min(im.h, Math.ceil(d * im.h) + pad) - y0]; };
const webp = async (t: RGBA, name: string, q: number, alpha: boolean) => { let s = sharp(t.d, { raw: { width: t.w, height: t.h, channels: 4 } }); if (!alpha) s = s.removeAlpha(); const b = await s.webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toBuffer(); fs.writeFileSync(path.join(TEX, `tex-${name}-Claude.webp`), b); console.log('貼圖', name, t.w + 'x' + t.h, Math.round(b.length / 1024) + 'KB'); };
const blank = (w: number, h: number): RGBA => ({ d: Buffer.alloc(w * h * 4), w, h });
const blit = (dst: RGBA, src: RGBA, x: number, y: number) => { for (let r = 0; r < src.h; r++) src.d.copy(dst.d, ((y + r) * dst.w + x) * 4, r * src.w * 4, (r + 1) * src.w * 4); };
/** 皮膚貼圖除以基本膚色，之後由頂點顏色決定膚色 */
function neutral(t: RGBA, base: number[]) { const { d } = t; for (let k = 0; k < d.length; k += 4) for (let a = 0; a < 3; a++) d[k + a] = Math.min(255, d[k + a] / base[a] * 238); return t; }
const median = (t: RGBA, x0: number, y0: number, x1: number, y1: number) => { const v: number[][] = [[], [], []]; for (let y = y0 * t.h | 0; y < y1 * t.h; y += 3) for (let x = x0 * t.w | 0; x < x1 * t.w; x += 3) for (let a = 0; a < 3; a++) v[a].push(t.d[(y * t.w + x) * 4 + a]); return v.map(q => q.sort((a, b) => a - b)[q.length >> 1]); };

const ids = ['hairsample_female', 'base_female', 'avatarsample_g', 'avatarsample_e', 'hairsample_male', 'avatarsample_d', 'sendagaya_shino', 'sakurada_fumiriya', 'avatarsample_f']; const M: Record<string, Model> = {}; for (const id of ids) M[id] = await read(id);
const faceP = (m: Model) => m.prims.filter(p => p.mesh.startsWith('Face')), skinP = (m: Model) => faceP(m).filter(p => /_Face_\d+_SKIN/.test(p.mat));
const ref = M.hairsample_female, RF = skinP(ref)[0], headY = ref.joints.J_Bip_C_Head[1];
for (const p of [...faceP(ref), ...ref.prims.filter(p => p.mesh.startsWith('Body'))]) { const c = compact(p), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let k = 0; k < c.p.length; k++) { b[k % 3] = Math.min(b[k % 3], c.p[k]); b[k % 3 + 3] = Math.max(b[k % 3 + 3], c.p[k]); } console.log(p.mesh, p.mat.slice(-28), 'tri', p.i.length / 3, 'v', c.vs.length, b.map(v => v.toFixed(2)).join(' ')); }
console.log('頭骨', headY.toFixed(2), '表情', [...RF.morph.keys()].join(' '));
// 頭骨對位：所有範例共用同一個臉部拓撲；頂點編號不同時，依三角形的角重新對應
const kindOf = (m: string) => /(FaceMouth|EyeWhite|FaceEyeline|FaceEyelash|FaceBrow|EyeIris|EyeHighlight|EyeExtra|Face_\d+_SKIN)/.exec(m)?.[1].replace(/\d/g, '') ?? m;
/** 以貼圖座標找同一個點；接縫上座標重複時取位置最近的 */
function align(m: Model): Raw { const A = faceP(m), B = faceP(ref), a0 = A[0], N = B[0].p.length / 3, map = new Int32Array(N).fill(-1); const hy = m.joints.J_Bip_C_Head[1]; let worst = 0, far = 0; const vs = (r: Raw[]) => [...new Set(r.flatMap(p => [...p.i]))]; for (const k of new Set(B.map(b => kindOf(b.mat)))) { const va = vs(A.filter(x => kindOf(x.mat) === k)), vb = vs(B.filter(x => kindOf(x.mat) === k)); if (!va.length) { console.log('  缺部件', m.id, k); continue; } for (const v of vb) { let best = 1e9, bi = -1, bu = 0; for (const u of va) { const d = Math.hypot(a0.uv[u * 2] - RF0.uv[v * 2], a0.uv[u * 2 + 1] - RF0.uv[v * 2 + 1]); if (d > .03) continue; const c = d * 40 + Math.hypot(a0.p[u * 3] - RF0.p[v * 3], a0.p[u * 3 + 1] - hy - RF0.p[v * 3 + 1] + headY, a0.p[u * 3 + 2] - RF0.p[v * 3 + 2]) * .05; if (c < best) { best = c; bi = u; bu = d; } } map[v] = bi; if (bi < 0) far++; else worst = Math.max(worst, bu); } } console.log('對應', m.id, '找不到', far, '最大貼圖誤差', worst.toFixed(4)); const g = (s: Float32Array, o = 0) => { const d = new Float32Array(N * 3); for (let v = 0; v < N; v++) for (let c = 0; c < 3; c++) d[v * 3 + c] = map[v] >= 0 ? s[map[v] * 3 + c] : o ? RF0.p[v * 3 + c] + (c === 1 ? hy - headY : 0) : 0; return d; }; return { ...a0, p: g(a0.p, 1), morph: new Map([...a0.morph].map(([k, v]) => [k, g(v)])) }; }
const RF0 = faceP(ref)[0];
const AL: Record<string, Raw> = {}; for (const id of ids) AL[id] = align(M[id]);
const cran: number[] = []; for (let v = 0; v < RF.p.length / 3; v++) if (RF.p[v * 3 + 1] > headY + 1.1 && new Set(skinP(ref).flatMap(p => [...p.i])).has(v)) cran.push(v);
const fit: Record<string, ReturnType<typeof similar>> = {}; for (const id of ids) { const a = AL[id]; fit[id] = similar(a.p, RF.p, cran); let e = 0; for (const v of cran) { const q = fit[id].f(a.p, v * 3); e += Math.hypot(...q.map((x, k) => x - RF.p[v * 3 + k])) / cran.length; } console.log('對位', id, 's', fit[id].s.toFixed(3), '誤差', e.toFixed(3)); }

/** 臉：混合數個範例的五官，頸部接縫維持與身體相同 */
const KEEP: Record<string, string> = { EYE_Close: 'shut', EYE_Joy: 'joy', MTH_A: 'open', MTH_Fun: 'smile', MTH_Joy: 'laugh', BRW_Fun: 'brow' };
function face(mix: Record<string, number>) {
  const N = RF.p.length / 3, P = new Float32Array(N * 3), mor: Record<string, Float32Array> = {}; for (const k of Object.values(KEEP)) mor[k] = new Float32Array(N * 3);
  for (const [id, w] of Object.entries(mix)) { const a = AL[id], f = fit[id]; for (let v = 0; v < N; v++) { const q = f.f(a.p, v * 3), t = Math.max(0, Math.min(1, (RF.p[v * 3 + 1] - headY + .15) / .7)), k = t * t * (3 - 2 * t); for (let c = 0; c < 3; c++) { P[v * 3 + c] += w * (RF.p[v * 3 + c] * (1 - k) + q[c] * k); } } for (const [s, d] of Object.entries(KEEP)) { const m = a.morph.get(s); if (!m) { console.log('缺表情', id, s, [...a.morph.keys()].join(' ')); continue; } for (let c = 0; c < N * 3; c++) mor[d][c] += w * m[c] * f.s; } }
  return { P, mor };
}
// 五官拼成一張圖
const G = M.avatarsample_g, part = (m: Model, re: RegExp) => faceP(m).find(p => re.test(p.mat))!; const feats: [string, Model, RegExp, number][] = [['line', G, /FaceEyeline/, .95], ['lash', M.avatarsample_e, /FaceEyelash/, .95], ['brow', G, /FaceBrow/, .6], ['mouth', G, /FaceMouth/, .5], ['iris', G, /EyeIris/, .6], ['shine', G, /EyeHighlight/, .5], ['white', G, /EyeWhite/, .25]];
const AT = blank(1024, 1024), place: Record<string, { x: number; y: number; sx: number; sy: number; box: number[]; img: Img }> = {}; let cx = 4, cy = 4, rowH = 0;
for (const [k, m, re, size] of feats) { const p = part(m, re), im = p.img!, box = uvBox(p, im), sz = [Math.round(box[2] * size), Math.round(box[3] * size)] as [number, number], t = bleed(await raw(im, box, sz)); if (k === 'iris') { let hi = 0; for (let q = 0; q < t.d.length; q += 4) if (t.d[q + 3] > 200) hi = Math.max(hi, lum(t.d, q)); for (let q = 0; q < t.d.length; q += 4) { const l = Math.min(1, lum(t.d, q) / (hi * .92)); const v = 255 * Math.pow(l, .92); t.d[q] = t.d[q + 1] = t.d[q + 2] = v; } } if (k === 'shine') for (let q = 0; q < t.d.length; q += 4) { const low = Math.floor(q / 4 / sz[0]) > sz[1] * .47; t.d[q] = 255; t.d[q + 1] = low ? 236 : 255; t.d[q + 2] = low ? 214 : 252; if (low) t.d[q + 3] *= .7; } if (cx + sz[0] + 4 > 1024) { cx = 4; cy += rowH + 6; rowH = 0; } blit(AT, t, cx, cy); place[k] = { x: cx, y: cy, sx: sz[0] / box[2], sy: sz[1] / box[3], box, img: im }; console.log('五官', k, box.join(','), '→', cx, cy, sz.join('x')); cx += sz[0] + 6; rowH = Math.max(rowH, sz[1]); }
const atH = Math.ceil((cy + rowH + 4) / 128) * 128; if (atH > 1024) throw new Error('五官圖集太高 ' + atH); await webp({ d: AT.d.subarray(0, 1024 * atH * 4), w: 1024, h: atH }, 'feat', 88, true);
const featUV = (k: string, uv: number[]) => { const q = place[k]; return uv.map((v, i) => i % 2 ? ((v * q.img.h - q.box[1]) * q.sy + q.y) / atH : ((v * q.img.w - q.box[0]) * q.sx + q.x) / 1024); };
// 臉與身體的皮膚
const fs1 = await raw(skinP(G)[0].img!, undefined, [1024, 1024]), base = median(fs1, .4, .44, .6, .56); console.log('基本膚色', base.join(',')); await webp(neutral(fs1, base), 'face', 88, false);
const bodyImg = (m: Model) => m.prims.find(p => /Body_\d+_SKIN/.test(p.mat))!.img!; const b1 = await raw(bodyImg(G), undefined, [1024, 1024]), b2 = await raw(bodyImg(ref), undefined, [1024, 1024]); const m1 = median(b1, .3, .3, .45, .4), m2 = median(b2, .3, .3, .45, .4); console.log('身體膚色', m1.join(','), m2.join(',')); neutral(b1, base); neutral(b2, m2.map((v, a) => v * base[a] / m1[a]));
for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) { const u = x / 1024, v = y / 1024; const leg = (u < .237 || u > .763) && v > .49, foot = u > .237 && u < .763 && v > .57 && v < .785 && !(v > .76 && u > .42 && u < .58); if (leg || foot) b2.d.copy(b1.d, (y * 1024 + x) * 4, (y * 1024 + x) * 4, (y * 1024 + x) * 4 + 4); } for (let y = 460; y < 596; y++) for (let x = 243; x < 781; x++) { const k = (y * 1024 + x) * 4; b1.d[k] = b1.d[k + 1] = b1.d[k + 2] = 236; } await webp(b1, 'body', 84, false);

const mixes: Record<string, Record<string, number>> = { soft: { avatarsample_e: .5, avatarsample_g: .5 }, lady: { avatarsample_g: .45, base_female: .55 }, boy: { hairsample_male: .55, avatarsample_f: .45 } };
const outline = await raw(M.base_female.prims.length ? await (async () => { const doc = await io.readBinary(fs.readFileSync(path.join(DIR, 'base_female.glb'))); const t = doc.getRoot().listTextures().find(x => /Face_00_out/.test(x.getName()))!; return { key: 'out', data: t.getImage()!, w: 256, h: 256 }; })() : null as any);
const mask = (u: number, v: number) => outline.d[(Math.min(255, v * 256 | 0) * 256 + Math.min(255, u * 256 | 0)) * 4] / 255;
const parts: any[] = []; for (const p of faceP(ref)) { if (/EyeExtra/.test(p.mat)) continue; const c = compact(p), k = /Eyeline/.test(p.mat) ? 'line' : /Eyelash/.test(p.mat) ? 'lash' : /Brow/.test(p.mat) ? 'brow' : /Iris/.test(p.mat) ? 'iris' : /Highlight/.test(p.mat) ? 'shine' : /Mouth/.test(p.mat) ? 'mouth' : /White/.test(p.mat) ? 'white' : 'skin'; parts.push({ k, vs: c.vs, i: c.i, uv: rnd(k === 'skin' ? c.uv : featUV(k, c.uv), 5), j: c.ji.map(j => p.j[j]), w: rnd(c.w, 3), ln: k === 'skin' ? c.vs.map((_, q) => mask(c.uv[q * 2], c.uv[q * 2 + 1]) > .55 ? 1 : 0) : undefined }); }
const jn = [...new Set(parts.flatMap(p => p.j as string[]))]; for (const p of parts) p.j = p.j.map((n: string) => jn.indexOf(n)); console.log('臉部骨頭', jn.join(' '));
const shapes = Object.fromEntries(Object.entries(mixes).map(([k, m]) => { const f = face(m); return [k, { p: rnd([...f.P], 4), m: Object.fromEntries(Object.entries(f.mor).map(([a, b]) => { const id: number[] = [], d: number[] = []; for (let v = 0; v < b.length / 3; v++) if (Math.hypot(b[v * 3], b[v * 3 + 1], b[v * 3 + 2]) > .0015) { id.push(v); d.push(b[v * 3], b[v * 3 + 1], b[v * 3 + 2]); } return [a, { v: id, d: rnd(d, 4) }]; })) }]; }));
save('anime-face', { joints: jn, parts, shapes, eye: [ref.joints.J_Adj_L_FaceEye, ref.joints.J_Adj_R_FaceEye].map(v => rnd(v, 4)), head: rnd(ref.joints.J_Bip_C_Head, 4) });
const bp = ref.prims.filter(p => /Body_\d+_SKIN/.test(p.mat)); const bod = bp.map(p => { const c = compact(p); return { p: rnd(c.p, 4), n: rnd(c.n, 3), uv: rnd(c.uv, 5), i: c.i, j: c.ji.map(j => p.j[j]), w: rnd(c.w, 3) }; }); const bj = [...new Set(bod.flatMap(b => b.j))]; save('anime-body', { names: bj, parts: bod.map(b => ({ ...b, j: b.j.map(n => bj.indexOf(n)) })), joints: Object.fromEntries(Object.entries(ref.joints).filter(([k]) => /^J_Bip/.test(k)).map(([k, v]) => [k, rnd(v, 4)])) });

// ── 頭髮 ──
{ const t = await raw(M.avatarsample_d.prims.find(p => /_Hair_00_HAIR_01/.test(p.mat))!.img!, undefined, [512, 1024]), c = await raw(M.base_female.prims.find(p => /HairBack/.test(p.mat))!.img!, undefined, [512, 512]), A = blank(1024, 1024); const sm = (a: number, b: number, x: number) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  for (let y = 0; y < 1024; y++) { let m = 0; for (let x = 0; x < 512; x++) m += lum(t.d, (y * 512 + x) * 4) / 512; const v = y / 1024; for (let x = 0; x < 512; x++) { const s = lum(t.d, (y * 512 + x) * 4) / m, wob = .03 * Math.sin(x * .05) + .02 * Math.sin(x * .13 + 1), ring = Math.exp(-(((v - .33 - wob) / .055) ** 2)) * sm(.86, 1.12, s); const L = Math.min(1, .8 * Math.pow(s, .9) * (.74 + .26 * sm(0, .16, v)) * (1 - .12 * sm(.7, 1, v)) + .17 * ring); const k = (y * 1024 + x) * 4; A.d[k] = A.d[k + 1] = A.d[k + 2] = 255 * L; A.d[k + 3] = 255; } }
  bleed(c, 8); let hi = 0; for (let k = 0; k < c.d.length; k += 4) if (c.d[k + 3] > 200) hi = Math.max(hi, lum(c.d, k)); for (let k = 0; k < c.d.length; k += 4) { const L = 255 * .8 * Math.pow(lum(c.d, k) / hi, .7); c.d[k] = c.d[k + 1] = c.d[k + 2] = L; } blit(A, c, 512, 0); await webp(A, 'hair', 84, true); }
/** 依相連的三角形拆成一束一束 */
function strands(r: Raw) { const n = r.p.length / 3, up = new Int32Array(n).map((_, i) => i), find = (a: number) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; const key = new Map<string, number>(); for (const v of new Set(r.i)) { const k = [0, 1, 2].map(a => r.p[v * 3 + a].toFixed(4)).join(); const o = key.get(k); if (o === undefined) key.set(k, v); else up[find(v)] = find(o); } for (let k = 0; k < r.i.length; k += 3) { const a = find(r.i[k]); up[find(r.i[k + 1])] = a; up[find(r.i[k + 2])] = a; } const m = new Map<number, number[]>(); for (let k = 0; k < r.i.length; k += 3) { const a = find(r.i[k]); (m.get(a) ?? m.set(a, []).get(a)!).push(r.i[k], r.i[k + 1], r.i[k + 2]); } return [...m.values()]; }
for (const id of ids.filter(x => x !== 'avatarsample_f') /* 只借用臉型 */) {
  const m = M[id], f = fit[id], hp = m.prims.filter(p => /HAIR/.test(p.mat)); const ims = [...new Map(hp.map(p => [p.img!.key, p.img!])).values()]; const list: any[] = [];
  for (const p of hp) { const t = ims.indexOf(p.img!); for (const s of strands(p)) { const c = compact(p, s); const q: number[] = []; for (let k = 0; k < c.p.length; k += 3) q.push(...f.f(c.p, k)); list.push({ t, back: /HairBack/.test(p.mat) || undefined, p: rnd(q, 4), n: rnd(c.n, 3), uv: rnd(c.uv, 5), i: c.i, col: p.col.map(v => +v.toFixed(3)) }); } }
  console.log(id, '髮束', list.length, '三角形', list.reduce((a, s) => a + s.i.length / 3, 0), '貼圖', ims.map((q, k) => `${q.key.split(':')[1]} ${q.w}x${q.h} 束${list.filter(s => s.t === k).length}`).join(' / ')); save('hair-src-' + id, { list });
  for (const [k, im] of ims.entries()) { const t = await raw(im); fs.mkdirSync('public/models/dev/hairtex', { recursive: true }); await sharp(t.d, { raw: { width: t.w, height: t.h, channels: 4 } }).png().toFile(`public/models/dev/hairtex/${id}-${k}.png`); }
}
