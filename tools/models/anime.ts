// Made by Claude — 動漫角色素體：以 pixiv「VRoid Studio」官方 CC0 範例模型為底（見 anime-extract.ts），
// 擺成自然垂手的站姿並接上本專案的骨架；表情為變形目標，由骨頭 ex_a／ex_b 的位移帶動
import fs from 'node:fs'; import zlib from 'node:zlib';
import * as THREE from 'three';
import { Bone, SkinPart } from './lib/glb';
import { G, V3, emptyG, lin } from './lib/geo';
import { cl, ss } from './lib/rig';

export const load = (n: string) => JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(`./base/${n}.json.gz`, import.meta.url))).toString('utf8'));
export interface FaceSrc { joints: string[]; parts: { k: string; vs: number[]; i: number[]; uv: number[]; j: number[]; w: number[]; ln?: number[] }[]; shapes: Record<string, { p: number[]; m: Record<string, { v: number[]; d: number[] }> }>; eye: V3[]; head: V3 }
const B = load('anime-body') as { names: string[]; parts: { p: number[]; n: number[]; uv: number[]; i: number[]; j: number[]; w: number[] }[]; joints: Record<string, V3> };
export const FACE = load('anime-face') as FaceSrc;

/** 整體比例、鞋底高度與頭部大小 */
export const K = .971, SOLE = .36, HEAD_S = 1.09;
const RJ = B.joints, m4 = () => new THREE.Matrix4(), T = (v: V3, s = 1) => m4().makeTranslation(v[0] * s, v[1] * s, v[2] * s);
const up = (v: V3): V3 => [v[0] * K, (v[1] - SOLE) * K, v[2] * K];
const M = new Map<string, THREE.Matrix4>(); const POS = new Map<string, V3>();
// 靜止姿勢：上臂與前臂垂下，手掌朝內
{ const base = m4().makeScale(K, K, K).multiply(m4().makeTranslation(0, -SOLE, 0)); const rot = (from: THREE.Vector3, to: V3) => m4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(from.normalize(), new THREE.Vector3(...to).normalize()));
  for (const n of Object.keys(RJ)) { M.set(n, base); POS.set(n, up(RJ[n])); }
  for (const [a, q] of [['L', 1], ['R', -1]] as const) { const N = (s: string) => `J_Bip_${a}_${s}`, d = (x: string, y: string) => new THREE.Vector3(...RJ[N(y)]).sub(new THREE.Vector3(...RJ[N(x)])); const chain: [string[], string, V3][] = [[['UpperArm'], 'LowerArm', [q * .3, -1, -.03]], [['LowerArm'], 'Hand', [q * .15, -1, .13]], [['Hand', 'Thumb1', 'Thumb2', 'Thumb3', 'Index1', 'Index2', 'Index3', 'Middle1', 'Middle2', 'Middle3', 'Ring1', 'Ring2', 'Ring3', 'Little1', 'Little2', 'Little3'], 'Middle1', [q * .06, -1, .1]]]; let at = new THREE.Vector3(...up(RJ[N('UpperArm')])).add(new THREE.Vector3(-q * .0, -.06, 0));
    for (const [bs, child, dir] of chain) { const R = rot(d(bs[0], child), dir), m = T([at.x, at.y, at.z]).multiply(R).multiply(m4().makeScale(K, K, K)).multiply(T(RJ[N(bs[0])], -1)); for (const b of bs) { M.set(N(b), m); const p = new THREE.Vector3(...RJ[N(b)]).applyMatrix4(m); POS.set(N(b), [p.x, p.y, p.z]); } at = new THREE.Vector3(...RJ[N(child)]).applyMatrix4(m); } }
  const h = RJ.J_Bip_C_Head, H = up(h); M.set('J_Bip_C_Head', T(H).multiply(m4().makeScale(K * HEAD_S, K * HEAD_S, K * HEAD_S)).multiply(T(h, -1))); }
export const HM = M.get('J_Bip_C_Head')!, P = (n: string) => POS.get(n) as V3;
/** 頭部來源座標 → 模型座標 */
export const onHead = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyMatrix4(HM); return [v.x, v.y, v.z]; };

const side = (a: string) => a === 'L' ? 1 : -1;
const BONE: Record<string, string> = { J_Bip_C_Hips: 'hips', J_Bip_C_Spine: 'spine', J_Bip_C_Chest: 'chest', J_Bip_C_UpperChest: 'chest', J_Bip_C_Neck: 'neck', J_Bip_C_Head: 'head', Root: 'head' };
const LIMB: [RegExp, string][] = [[/Shoulder/, 'chest'], [/UpperArm/, 'arm'], [/LowerArm/, 'fore'], [/Hand/, 'hand'], [/Thumb1/, 'thu'], [/Thumb[23]/, 'thv'], [/Index1/, 'fi'], [/Index[23]/, 'ti'], [/Middle1/, 'fin'], [/Middle[23]/, 'tip'], [/(Ring|Little)1/, 'fr'], [/(Ring|Little)[23]/, 'tr'], [/UpperLeg/, 'leg'], [/LowerLeg/, 'shin'], [/Foot/, 'foot'], [/Toe/, 'toe'], [/FaceEye/, 'eye']];
export function boneOf(n: string): string { if (BONE[n]) return BONE[n]; const a = /_([LR])_/.exec(n)?.[1]; for (const [r, b] of LIMB) if (r.test(n)) return b === 'chest' ? b : b + a; return /Head|Hair|Face/.test(n) ? 'head' : /Leg|Skirt/.test(n) ? 'hips' : 'chest'; }

/** 本專案的人物骨架 */
export function skeleton(): Bone[] {
  const o: Bone[] = [], A = (name: string, parent: string | null, pos: V3, scale?: number) => { o.push({ name, parent, pos, scale }); }; const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z]; const hd = P('J_Bip_C_Head');
  A('root', null, [0, 0, 0]); A('body', 'root', [0, 0, 0]); A('hips', 'body', P('J_Bip_C_Hips')); A('spine', 'hips', P('J_Bip_C_Spine')); A('chest', 'spine', P('J_Bip_C_Chest')); A('neck', 'chest', P('J_Bip_C_Neck')); A('head', 'neck', hd); A('hairB', 'head', onHead(0, 15.7, -.75)); A('hairL', 'head', onHead(1.0, 15.3, -.2)); A('hairR', 'head', onHead(-1.0, 15.3, -.2)); A('ex_a', 'head', hd); A('ex_b', 'head', hd);
  for (const a of ['L', 'R']) { const N = (s: string) => P(`J_Bip_${a}_${s}`), q = side(a), mid = (u: V3, v: V3): V3 => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2]; A('arm' + a, 'chest', N('UpperArm')); A('fore' + a, 'arm' + a, N('LowerArm')); A('slv' + a, 'fore' + a, mid(N('LowerArm'), N('Hand'))); A('hand' + a, 'fore' + a, N('Hand')); for (const [b, f] of [['fi', 'Index'], ['fin', 'Middle'], ['fr', 'Ring']]) { A(b + a, 'hand' + a, N(f + '1')); A((b === 'fi' ? 'ti' : b === 'fin' ? 'tip' : 'tr') + a, b + a, N(f + '2')); } A('thu' + a, 'hand' + a, N('Thumb1')); A('thv' + a, 'thu' + a, N('Thumb2')); A('leg' + a, 'hips', N('UpperLeg')); A('shin' + a, 'leg' + a, N('LowerLeg')); A('foot' + a, 'shin' + a, N('Foot')); A('toe' + a, 'foot' + a, N('ToeBase')); const e = FACE.eye[a === 'L' ? 0 : 1]; A('eye' + a, 'head', onHead(...e)); A('at_hand' + a, 'hand' + a, add(N('Hand'), -q * .24, -.82, .14)); }
  const c = P('J_Bip_C_Chest'); A('at_hold', 'chest', [0, c[1] - 1.35, 1.5]); A('at_back', 'chest', [0, c[1] + 1.3, -.95]); A('at_head', 'head', onHead(0, 16.35, 0)); /* 下襬前片與後片：前片跟著最前面的腿，後片跟著最後面的腿 */ const [H, K] = ['UpperLeg', 'LowerLeg'].map(s => P('J_Bip_L_' + s)); for (const a of ['F', 'B']) { A('sk' + a + '1', 'hips', [0, H[1], H[2]]); A('sk' + a + '2', 'sk' + a + '1', [0, K[1], K[2]]); } return o;
}
/** 骨頭的靜止位置 */
export const JP: Record<string, V3> = Object.fromEntries(skeleton().map(b => [b.name, b.pos]));

const v = new THREE.Vector3(), n = new THREE.Vector3(), acc = new THREE.Vector3(), an = new THREE.Vector3();
/** 線性混合蒙皮：來源姿勢 → 站姿 */
function pose(p: number[], nn: number[], j: number[], w: number[], names: string[], ix: Map<string, number>, g: G) {
  const mats = names.map(x => M.get(x) ?? HM), bi = names.map(x => ix.get(boneOf(x))!); for (let k = 0; k < p.length / 3; k++) { acc.set(0, 0, 0); an.set(0, 0, 0); const W = new Map<number, number>(); let s = 0; for (let a = 0; a < 4; a++) s += w[k * 4 + a]; for (let a = 0; a < 4; a++) { const x = w[k * 4 + a] / s; if (!x) continue; const b = j[k * 4 + a]; v.set(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]).applyMatrix4(mats[b]); acc.addScaledVector(v, x); n.set(nn[k * 3], nn[k * 3 + 1], nn[k * 3 + 2]).transformDirection(mats[b]); an.addScaledVector(n, x); W.set(bi[b], (W.get(bi[b]) ?? 0) + x); } an.normalize(); g.p.push(acc.x, acc.y, acc.z); g.n.push(an.x, an.y, an.z); const l = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4); while (l.length < 4) l.push([0, 0]); for (const [b, x] of l) { g.j!.push(b); g.w!.push(x); } }
}
export const newG = (): G => ({ ...emptyG(), j: [], w: [], uv: [] });
/** 身體皮膚：依部位分開，衣服遮住的部分才能各自隱藏 */
export function bodyParts(names: string[], hide: string[]): SkinPart[] {
  const ix = new Map(names.map((b, i) => [b, i])), out = new Map<string, G>(); const [ax, ay] = [JP.shinL[1], JP.footL[1]];
  for (const s of B.parts) { const g = newG(); pose(s.p, s.n, s.j, s.w, B.names, ix, g); const reg = (t: number) => { let y = 0, x = 0, z = 0, best = 0, b = ''; for (let a = 0; a < 3; a++) { const q = s.i[t + a]; y += g.p[q * 3 + 1] / 3; x += g.p[q * 3] / 3; z += g.p[q * 3 + 2] / 3; for (let c = 0; c < 4; c++) if (g.w![q * 4 + c] > best) { best = g.w![q * 4 + c]; b = names[g.j![q * 4 + c]]; } } if (b === 'head') return 'neck'; if (/neck|chest/.test(b)) return y > 12.5 && Math.hypot(x, z + .14) < .47 ? 'neck' : z > .1 && y > 11.5 && Math.abs(x) < (y - 11.6) * .6 + .06 ? 'collar' : 'bust'; if (/spine|hips/.test(b)) return 'belly'; if (/^arm/.test(b)) return 'arm'; if (/^fore/.test(b)) return y > JP.handL[1] + 1.1 ? 'fore' : 'wrist'; if (/^leg/.test(b)) return 'thigh'; if (/^shin/.test(b)) return y > ax - .9 ? 'knee' : y > ay + .9 ? 'shin' : 'ankle'; return /foot|toe/.test(b) ? 'foot' : 'hand'; };
    const tri = new Map<string, number[]>(); for (let t = 0; t < s.i.length; t += 3) { const r = reg(t); if (['bust', 'belly', 'thigh', 'arm'].includes(r) || hide.includes(r)) continue; (tri.get(r) ?? tri.set(r, []).get(r)!).push(s.i[t], s.i[t + 1], s.i[t + 2]); }
    for (const [r, idx] of tri) { const o = out.get(r) ?? out.set(r, newG()).get(r)!, map = new Map<number, number>(); for (const q of idx) { let d = map.get(q); if (d === undefined) { d = o.p.length / 3; map.set(q, d); for (let a = 0; a < 3; a++) { o.p.push(g.p[q * 3 + a]); o.n.push(g.n[q * 3 + a]); o.c.push(1); } o.uv!.push(s.uv[q * 2], s.uv[q * 2 + 1]); for (let a = 0; a < 4; a++) { o.j!.push(g.j![q * 4 + a]); o.w!.push(g.w![q * 4 + a]); } } o.i.push(d); } } }
  return [...out].map(([r, g]) => ({ name: 'skin-' + r, mat: 'skinb', g }));
}
/** 全身網格（量尺寸用） */
export function fullBody(names: string[]) { const ix = new Map(names.map((b, i) => [b, i])); return B.parts.map(s => { const g = newG(); pose(s.p, s.n, s.j, s.w, B.names, ix, g); g.i = s.i; return g; }); }

export const MORPHS = ['shut', 'joy', 'open', 'smile', 'laugh', 'brow'];
export interface FaceO { shape?: string; iris?: [string, string]; lash?: string }
/** 臉：皮膚一片，五官一片（由後往前排好順序，半透明疊合） */
export function faceParts(names: string[], o: FaceO = {}): SkinPart[] {
  const S = FACE.shapes[o.shape ?? 'soft'], ix = (b: string) => names.indexOf(b), hk = K * HEAD_S, nor = normals(S.p); const [ia, ib] = (o.iris ?? ['#5b2f1f', '#d08a4e']).map(c => lin(c)), lash = lin(o.lash ?? '#3a2320'), low = lin('#d3997c'); /* 下眼瞼用淺棕，睫毛線只留在上緣 */ const eyeY = Math.min(...FACE.parts.filter(p => p.k === 'white').flatMap(p => p.vs.map(q => onHead(0, S.p[q * 3 + 1], 0)[1])));
  const make = (ks: string[]): G => { const g = newG(); g.m = MORPHS.map(name => ({ name, d: [] as number[] })); g.ln = []; for (const k of ks) for (const s of FACE.parts.filter(x => x.k === k)) { const b0 = g.p.length / 3; let y0 = 1e9, y1 = -1e9; for (const q of s.vs) { y0 = Math.min(y0, S.p[q * 3 + 1]); y1 = Math.max(y1, S.p[q * 3 + 1]); } const pos = new Map(s.vs.map((q, i) => [q, i])); s.vs.forEach((q, i) => { g.p.push(...onHead(S.p[q * 3], S.p[q * 3 + 1], S.p[q * 3 + 2])); g.n.push(nor[q * 3], nor[q * 3 + 1], nor[q * 3 + 2]); const t = (S.p[q * 3 + 1] - y0) / (y1 - y0 || 1); g.c.push(...(k === 'iris' ? [0, 1, 2].map(a => ib[a] + (ia[a] - ib[a]) * ss(t * 1.15 - .05)) : k === 'line' || k === 'lash' ? (u => [0, 1, 2].map(a => low[a] + (lash[a] - low[a]) * u))(ss((onHead(0, S.p[q * 3 + 1], 0)[1] - eyeY - .07) / .09)) : [1, 1, 1])); g.uv!.push(s.uv[i * 2], s.uv[i * 2 + 1]); g.ln!.push(s.ln ? s.ln[i] : 0); for (let a = 0; a < 4; a++) { const w = s.w[i * 4 + a]; g.j!.push(w ? ix(boneOf(FACE.joints[s.j[i * 4 + a]])) : 0); g.w!.push(w); } });
      for (const mo of g.m) { const src = S.m[mo.name], d = new Array(s.vs.length * 3).fill(0); src.v.forEach((q, i) => { const at = pos.get(q); if (at !== undefined) for (let a = 0; a < 3; a++) d[at * 3 + a] = src.d[i * 3 + a] * hk; }); for (const x of d) mo.d.push(x); } for (const t of s.i) g.i.push(t + b0); } return g; };
  const skin = make(['skin']); // 臉部法線往球面靠，光影才會乾淨
  const c = onHead(0, 15.05, .05); for (let k = 0; k < skin.p.length; k += 3) { const r = [(skin.p[k] - c[0]) / 1.0, (skin.p[k + 1] - c[1]) / 1.5, (skin.p[k + 2] - c[2]) / 1.05], l = Math.hypot(...r) || 1, ear = cl((Math.abs(skin.p[k]) - .93) * 12) * (skin.p[k + 2] < .1 ? 1 : 0), eye = cl((skin.p[k + 2] - .2) * 5) * cl((Math.abs(skin.p[k]) - .1) * 12) * ss((skin.p[k + 1] - 13.62) / .16) * (1 - ss((skin.p[k + 1] - 14.4) / .2)), w = (.72 + .28 * eye) * cl((skin.p[k + 2] + .1) * 2) * (1 - ear); const q = [0, 1, 2].map(a => skin.n[k + a] * (1 - w) + r[a] / l * w), m = Math.hypot(...q) || 1; for (let a = 0; a < 3; a++) skin.n[k + a] = q[a] / m; }
  const ball = (g: G) => { for (let k = 0; k < g.p.length; k += 3) { const r = [g.p[k] - c[0], (g.p[k + 1] - c[1]) / 1.5, (g.p[k + 2] - c[2]) / 1.05], l = Math.hypot(...r) || 1; for (let a = 0; a < 3; a++) g.n[k + a] = r[a] / l; } return g; };
  return [{ name: 'skin-head', mat: 'skinf', g: skin }, { name: 'brow', mat: 'feat', g: ball(make(['brow'])) }, { name: 'face', mat: 'feat', g: ball(make(['mouth', 'white', 'iris', 'shine', 'line', 'lash'])) }];
}
/** 依全部臉部三角形重算平滑法線（位置重複的頂點合併計算） */
function normals(p: number[]) { const N = new Float64Array(p.length), key = new Map<string, number>(), id = new Int32Array(p.length / 3); for (let k = 0; k < id.length; k++) { const q = p[k * 3].toFixed(3) + p[k * 3 + 1].toFixed(3) + p[k * 3 + 2].toFixed(3); id[k] = key.get(q) ?? (key.set(q, k), k); } for (const s of FACE.parts) for (let t = 0; t < s.i.length; t += 3) { const [a, b, c] = [0, 1, 2].map(q => s.vs[s.i[t + q]] * 3); const u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], w = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]], x = u[1] * w[2] - u[2] * w[1], y = u[2] * w[0] - u[0] * w[2], z = u[0] * w[1] - u[1] * w[0]; for (const e of [a, b, c]) { const o = id[e / 3] * 3; N[o] += x; N[o + 1] += y; N[o + 2] += z; } } const out: number[] = []; for (let k = 0; k < id.length; k++) { const o = id[k] * 3, l = Math.hypot(N[o], N[o + 1], N[o + 2]) || 1; out.push(N[o] / l, N[o + 1] / l, N[o + 2] / l); } return out; }

if (process.argv[1]?.endsWith('anime.ts')) {
  for (const [k, q] of Object.entries(JP)) if (!/R$/.test(k)) console.log(k.padEnd(8), q.map(x => x.toFixed(2)).join(' ')); const names = skeleton().map(b => b.name), gs = fullBody(names); console.log('高度 軀幹與腿 x z前 z後｜手臂 x');
  for (let y = 0; y < 14; y += .75) { let x = 0, zf = -9, zb = 9, ax = 0, an2 = 9, az = -9, azb = 9; for (const g of gs) for (let k = 0; k < g.p.length / 3; k++) { if (Math.abs(g.p[k * 3 + 1] - y) > .2) continue; let b = 0; for (let a = 1; a < 4; a++) if (g.w![k * 4 + a] > g.w![k * 4 + b]) b = a; const nm = names[g.j![k * 4 + b]], X = g.p[k * 3], Z = g.p[k * 3 + 2]; if (X < 0) continue; if (/arm|fore|hand|fi|ti|fr|tr|thu|thv/.test(nm)) { ax = Math.max(ax, X); an2 = Math.min(an2, X); az = Math.max(az, Z); azb = Math.min(azb, Z); } else { x = Math.max(x, X); zf = Math.max(zf, Z); zb = Math.min(zb, Z); } } console.log(y.toFixed(2), x.toFixed(2), zf.toFixed(2), zb.toFixed(2), '|', an2.toFixed(2), ax.toFixed(2), azb.toFixed(2), az.toFixed(2)); }
}
