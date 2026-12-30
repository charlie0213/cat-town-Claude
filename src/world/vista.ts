// Made by Claude — 地平線上的壯景：雲海盡頭的大雪山與層層山脈、成群的飛鳥、夜裡升起的天燈。全部是立體模型，隨四季與時間變色
import * as THREE from 'three';
import type { Season } from '../data/quests';
import type { Env } from '../gfx/env';
import { mul } from '../data/scenic'; import { ORDER } from '../gfx/batch';

const V = `varying vec3 vP, vN, vW; varying float vH; attribute float aH; void main(){ vP = position; vN = normal; vH = aH; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F = `varying vec3 vP, vN, vW; varying float vH; uniform vec3 uSun, uSunC, uSkyC, uGnd, uHaze, uRock, uTree, uTree2; uniform float uSnow, uFar, uGlow;
float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1.)), f.x), f.y); }
void main(){ vec3 n = normalize(vN); float a = ns(vP.xz * .16), b = ns(vP.xz * .5 + 7.), m = a * .65 + b * .35;
 /* 岩肌的細紋：只改受光，不增加面數 */ vec2 q = vP.xz * .7 + vP.y * .22, e = vec2(.14, 0.); float f0 = ns(q); n = normalize(n - vec3(ns(q + e.xy) - f0, 0., ns(q + e.yx) - f0) * 2.3); vec3 c = mix(uRock * .82, uRock * 1.12, smoothstep(.35, .6, m));
 float tr = smoothstep(.62, .3, vH + (m - .5) * .4); c = mix(c, mix(uTree, uTree2, smoothstep(.4, .72, ns(vP.xz * .55 + 3.)) * smoothstep(.42, .16, vH) * .75), tr * .9);
 /* 沿著山坡往下的雪溝與露出的山稜 */ float an = atan(vP.x, vP.z), st = ns(vec2(an * 26., vH * 2.6)) * .6 + ns(vec2(an * 61., vH * 5.)) * .4; float sn = smoothstep(-.03, .03, vH - uSnow + (st - .5) * .42 + (m - .5) * .08 - (1. - n.y) * .06); sn *= 1. - smoothstep(.56, .72, st) * smoothstep(1.02, .35, vH) * .62; c = mix(c, mix(vec3(.8, .86, .98), vec3(.96, .97, 1.), smoothstep(.3, .6, st)), sn);
 float d = dot(n, uSun), l = smoothstep(-.02, .1, d) * .72 + smoothstep(.34, .46, d) * .28; vec3 o = c * (uSkyC * mix(.42, .62, n.y) + uGnd * .1 + uSunC * l * .34); o += uSunC * sn * l * .05 * uGlow;
 float hz = clamp(uFar + (1. - smoothstep(0., .42, vH)) * .42, 0., .93); o = mix(o, uHaze, hz); gl_FragColor = vec4(o, 1.);
 #include <colorspace_fragment>
}`;
const noise = (seed: number) => { const R = mul(seed), P = Array.from({ length: 256 }, () => R()); const g = (i: number, j: number) => P[(((i % 256) + 256) % 256 * 7 + ((j % 256) + 256) % 256 * 57) % 256]; return (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }; };
function geo(P: number[], H: number[], I: number[]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** 稜線狀的起伏：越接近 1 越像山稜 */
const crag = (n: (x: number, y: number) => number, x: number, y: number) => 1 - Math.abs(n(x, y) - .5) * 2;
/** 大雪山：平緩的裾野、陡峭的山頂，放射狀的山稜與沖刷出來的溝。只做朝向小鎮的那一面 */
function fuji(R: number, H: number, face: number) {
  const A = 168, K = 60, W = 2.25, P: number[] = [], h: number[] = [], I: number[] = [], n = noise(3); for (let k = 0; k <= K; k++) { const t = Math.pow(k / K, 1.35); for (let i = 0; i <= A; i++) { const a = face + (i / A * 2 - 1) * W, c = Math.cos(a), s = Math.sin(a), rg = 1 - crag(n, c * 6 + 9, s * 6 + 9), r2 = 1 - crag(n, c * 13 + 30, s * 13 + 30 + t * 2), r3 = 1 - crag(n, c * 31 + 50 + t * 3, s * 31 + 50), r = t * R * (1 + (rg - .5) * .12); let y = Math.pow(1 - t, 2.35) + .16 * (1 - t); y -= (rg * .075 + r2 * .05 + r3 * .022) * Math.sin(Math.PI * Math.min(1, t * 1.5)); y += (n(c * t * 26 + 70, s * t * 26 + 70) - .5) * .02 * Math.min(1, t * 5) * (1 - t); if (t < .045) y = Math.min(y, 1.045 - .035 * Math.sin(a * 3 + 1) - (.045 - t) * 2.4); P.push(c * r, y * H, s * r); h.push(y); } }
  for (let k = 0; k < K; k++) for (let i = 0; i < A; i++) { const a = k * (A + 1) + i, b = a + 1, c = a + A + 1; I.push(a, b, c, b, c + 1, c); } return geo(P, h, I);
}
/** 一段山脈：高低錯落的山峰，山稜一條條往下分岔，稜與稜之間是深谷。背面看不到，不做 */
function range(a0: number, a1: number, D: number, H: number, w: number, seed: number) {
  const N = Math.round((a1 - a0) * D / 1.75), K = 17, P: number[] = [], h: number[] = [], I: number[] = [], n = noise(seed); for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + (a1 - a0) * u, s = (a - a0) * D, end = Math.min(1, Math.sin(Math.PI * u) * 2.6), pk = Math.pow(crag(n, s * .034, 1.5), 1.15) * .6 + crag(n, s * .085, 4.5) * .27 + crag(n, s * .23, 2.5) * .1 + n(s * .6, 8.5) * .05; for (let k = 0; k <= K; k++) { const v = k / K * 1.12 - 1, e = 1 - Math.abs(v), q = 1 - e, wa = n(s * .05 + 3, v * 1.6 + 5) * 7, sp = crag(n, (s + wa * q * 1.6) * .115, 9 + v * .8), s2 = crag(n, (s - wa * q) * .27, 15 + v * 1.6), s3 = crag(n, s * .62 + v * 2, 21 + v * 5), y = end * pk * (Math.pow(e, 1.22) - ((1 - sp) * .62 + (1 - s2) * .26 + (1 - s3) * .1) * Math.min(1, q * 2.4) * Math.pow(e, .7) * .62), r = D + v * w * (1 + (sp - .5) * .3) + (n(s * .05, 7) - .5) * w * .7; P.push(Math.sin(a) * r, Math.max(-.2, y) * H, Math.cos(a) * r); h.push(Math.max(0, y)); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } return geo(P, h, I);
}
interface Look { rock: string; tree: string; tree2: string; snowF: number; snowR: number }
const LK: Record<Season, Look> = {
  spring: { rock: '#7f86a6', tree: '#7fa06c', tree2: '#e3a8b6', snowF: .5, snowR: .82 }, summer: { rock: '#6f7a9c', tree: '#4f8a5c', tree2: '#6fa35c', snowF: .86, snowR: 1.5 },
  autumn: { rock: '#8d7f98', tree: '#c4733c', tree2: '#a94236', snowF: .68, snowR: 1.2 }, winter: { rock: '#8c9cc0', tree: '#8fa3bb', tree2: '#b9c8dc', snowF: .2, snowR: .16 },
};
const C = (h: string) => new THREE.Color(h);
export class Vista {
  root = new THREE.Group(); private mats: { m: THREE.ShaderMaterial; far: number; big: boolean }[] = []; private birds: THREE.InstancedMesh; private lan: THREE.InstancedMesh; private t = 0; private lk: Look & { r: THREE.Color; a: THREE.Color; b: THREE.Color }; private bs: number[][] = []; private ls: number[][] = []; private night = 0;
  constructor() {
    const L = LK.spring; this.lk = { ...L, r: C(L.rock), a: C(L.tree), b: C(L.tree2) };
    const add = (g: THREE.BufferGeometry, x: number, y: number, z: number, far: number, big = false) => { const m = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, side: THREE.DoubleSide, uniforms: Object.fromEntries(['uSun', 'uSunC', 'uSkyC', 'uGnd', 'uHaze', 'uRock', 'uTree', 'uTree2'].map(k => [k, { value: new THREE.Vector3() }]).concat([['uSnow', { value: .5 }], ['uFar', { value: far }], ['uGlow', { value: 0 }]] as any)) }); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); g.computeBoundingSphere(); /* 背後的山不用畫 */ o.renderOrder = ORDER.vista + this.mats.length; this.root.add(o); this.mats.push({ m, far, big }); };
    add(fuji(150, 74, Math.atan2(206, 112)), -112, -17, -206, .2, true); const PI = Math.PI;
    add(range(PI * .62, PI * 1.02, 178, 30, 24, 11), 0, -13, 0, .2); add(range(PI * 1.2, PI * 1.72, 190, 27, 24, 17), 0, -13, 0, .24); add(range(PI * .52, PI * 1.1, 232, 46, 30, 23), 0, -15, 0, .44); add(range(PI * 1.12, PI * 1.6, 246, 40, 30, 29), 0, -15, 0, .5); add(range(-.5, 1.5, 236, 30, 28, 31), 0, -14, 0, .46);
    // 飛鳥：左右翅膀拍動
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .34, .05, .03, 0, -.05, .03, 0, 0, .02, -.3, .5, .06, -.02, 1, 0, -.16, .42, .03, -.16, -.5, .06, -.02, -1, 0, -.16, -.42, .03, -.16], 3)); bg.setAttribute('aW', new THREE.Float32BufferAttribute([0, 0, 0, 0, .5, 1, .5, .5, 1, .5], 1)); bg.setIndex([0, 1, 2, 1, 3, 2, 1, 4, 6, 1, 6, 3, 4, 5, 6, 2, 9, 7, 2, 3, 9, 7, 9, 8]); const bm = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, fog: false }); bm.onBeforeCompile = s => { s.uniforms.uT = this.uT; s.vertexShader = 'attribute float aW; attribute float aP; uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float fl = sin(uT * 7. + aP * 9.) * smoothstep(-.3, .4, sin(uT * .7 + aP * 3.)); transformed.y += aW * aW * fl * .55; transformed.x *= 1. - aW * abs(fl) * .16;'); };
    const NB = 26; bg.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: NB }, (_, i) => i * .37)), 1)); this.birds = new THREE.InstancedMesh(bg, bm, NB); this.birds.frustumCulled = false; const R = mul(77); for (let i = 0; i < NB; i++) { const f = i < 11 ? 0 : i < 19 ? 1 : 2, k = i < 11 ? i : i < 19 ? i - 11 : i - 19, sd = k % 2 ? 1 : -1, r = Math.ceil(k / 2); this.bs.push([f, sd * r * .95 + (R() - .5) * .3, -r * .8 + (R() - .5) * .3, (R() - .5) * .5]); }
    // 天燈
    const lg = new THREE.LatheGeometry([[0, .62], [.2, .6], [.3, .44], [.27, .12], [.2, 0]].map(p => new THREE.Vector2(p[0], p[1])), 10); const col = new Float32Array(lg.attributes.position.count * 3); for (let i = 0; i < lg.attributes.position.count; i++) { const y = lg.attributes.position.getY(i) / .62, c = C('#ffd98c').lerp(C('#ff8a3c'), y); col.set([c.r * (2.4 - y), c.g * (2.2 - y), c.b * (1.9 - y)], i * 3); } lg.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.lan = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }), 46); this.lan.frustumCulled = false; for (let i = 0; i < 46; i++) this.ls.push([R() * 6.283, 21 + R() * R() * 60, R(), .6 + R() * .7, R() * 6]);
    this.root.add(this.birds, this.lan);
  }
  private uT = { value: 0 };
  /** cx、cz 是目前島的中心 */
  update(dt: number, env: Env, cx: number, cz: number, cam: THREE.Vector3) {
    /** 太靠近鏡頭的鳥與天燈先縮小，不會突然擋住畫面 */ const near = (p: THREE.Vector3, a: number, b: number) => THREE.MathUtils.smoothstep(Math.hypot(p.x + cx - cam.x, p.y - cam.y, p.z + cz - cam.z), a, b);
    this.t += dt; const t = this.t; this.uT.value = t; const L = LK[env.season], q = 1 - Math.pow(.25, dt), o = this.lk; o.r.lerp(C(L.rock), q); o.a.lerp(C(L.tree), q); o.b.lerp(C(L.tree2), q); o.snowF += (L.snowF - o.snowF) * q; o.snowR += (L.snowR - o.snowR) * q; this.root.position.set(cx, 0, cz); const k = env.key, dk = 1 - env.dark * .7, haze = C(k.hor).lerp(C(k.mid), .35).multiplyScalar(dk), s3 = (v: THREE.Vector3, c: THREE.Color, m = 1) => v.set(c.r * m, c.g * m, c.b * m);
    for (const x of this.mats) { const u = x.m.uniforms; u.uSun.value.copy(env.dir); s3(u.uSunC.value, env.sun.color, env.sun.intensity); s3(u.uSkyC.value, env.hemi.color, env.hemi.intensity); s3(u.uGnd.value, env.hemi.groundColor, env.hemi.intensity); s3(u.uHaze.value, haze); s3(u.uRock.value, o.r); s3(u.uTree.value, o.a); s3(u.uTree2.value, o.b); u.uSnow.value = x.big ? o.snowF : o.snowR; u.uFar.value = Math.min(.9, x.far + env.wet * .4 + k.mist * .16); u.uGlow.value = 1 + k.night; }
    this.night += ((env.key.night > .6 && env.wet < .2 ? 1 : 0) - this.night) * (1 - Math.pow(.35, dt)); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();
    this.birds.visible = this.night < .6 && env.wet < .5; if (this.birds.visible) { (this.birds.material as THREE.MeshBasicMaterial).color.set(k.night > .25 ? '#3d3350' : '#fbf6f2').multiplyScalar(dk); this.bs.forEach(([f, x, z, y], i) => { const w = [.052, -.04, .034][f], a = t * w + f * 2.3, r = [30, 44, 62][f], c = Math.cos(a), n = Math.sin(a), h = [9, 14, 20][f] + Math.sin(t * .12 + f) * 2, dx = -n * Math.sign(w), dz = c * Math.sign(w); P.set(c * r + dz * x + dx * z, h + y, n * r - dx * x + dz * z); E.set(0, Math.atan2(dx, dz), -.12 * Math.sign(w)); Q.setFromEuler(E); const s = (1 - this.night) * [.72, .8, .95][f] * near(P, 14, 24); this.birds.setMatrixAt(i, M.compose(P, Q, S.set(s, s, s))); }); this.birds.instanceMatrix.needsUpdate = true; }
    this.lan.visible = this.night > .02; if (this.lan.visible) { this.ls.forEach(([a, r, ph, s, w], i) => { const v = (ph + t * .0075) % 1, y = -9 + v * 46, b = a + Math.sin(t * .05 + w) * .05; P.set(Math.cos(b) * r + Math.sin(t * .3 + w) * .5, y, Math.sin(b) * r); E.set(Math.sin(t * .7 + w) * .08, a, Math.cos(t * .6 + w) * .08); Q.setFromEuler(E); const z = s * this.night * Math.min(1, v * 9) * Math.min(1, (1 - v) * 6) * near(P, 7, 15); this.lan.setMatrixAt(i, M.compose(P, Q, S.set(z, z, z))); }); this.lan.instanceMatrix.needsUpdate = true; }
  }
}
