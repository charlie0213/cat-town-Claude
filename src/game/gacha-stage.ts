// Made by Claude — 扭蛋舞台：背景光芒、圖案地板、聚光燈、會翻滾的扭蛋、跑馬燈、光圈與光柱、補間與鏡頭
import * as THREE from 'three';
import { Fx } from '../gfx/fx';

export type V3 = [number, number, number];
export const ease = (t: number) => t * t * (3 - 2 * t), easeOut = (t: number) => 1 - Math.pow(1 - t, 3), easeIn = (t: number) => t * t * t, back = (t: number) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
const ramp = (() => { const t = new THREE.DataTexture(new Uint8Array([176, 176, 176, 255, 224, 224, 224, 255, 255, 255, 255, 255]), 3, 1); t.needsUpdate = true; t.minFilter = t.magFilter = THREE.NearestFilter; return t; })();
export const toon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp });
/** 會發光的材質：亮度大於 1 的部分會有柔光 */
export const glow = (c: string, k = 1.6) => { const m = new THREE.MeshBasicMaterial({ toneMapped: false }); m.color.set(c).multiplyScalar(k); return m; };

// ── 補間 ──
/** 同時進行的補間；按「跳過」後全部立刻完成 */
export class Tweens {
  private l: { t: number; d: number; f: (t: number) => void; r: () => void }[] = []; skip = false; dead = false; /** 播放速度 */ pace = 1;
  run(d: number, f: (t: number) => void = () => { }) { return new Promise<void>(r => { if (this.dead) return r(); if (this.skip) { f(1); return r(); } f(0); this.l.push({ t: 0, d, f, r }); }); }
  update(dt: number) { for (const x of [...this.l]) { x.t = this.skip ? x.d : x.t + dt * this.pace; x.f(Math.min(1, x.t / x.d)); if (x.t >= x.d) { this.l.splice(this.l.indexOf(x), 1); x.r(); } } }
  stop() { this.dead = true; for (const x of this.l.splice(0)) x.r(); }
}

// ── 背景與地板 ──
/** 背景：上下漸層、正後方的大圓月、旋轉的光芒、飄動的小圓點 */
const SKY = `varying vec3 v; uniform vec3 a, b, c; uniform float ray, t, rb, disc, dim;
vec3 hue(float h){ return clamp(abs(fract(h + vec3(0., .667, .333)) * 6. - 3.) - 1., 0., 1.); }
void main(){ vec3 d = normalize(v); vec3 k = mix(b, a, mix(smoothstep(-.12, .62, d.y), .5 + .5 * smoothstep(-.02, .5, d.y), min(disc, 1.))); vec2 q = vec2(d.x, d.y - .035) / max(.2, -d.z); float r = length(q), an = atan(q.y, q.x), f = step(d.z, 0.);
 vec2 g = q * 7. + vec2(t * .05, t * .09); vec2 o = fract(g) - .5; float dot0 = smoothstep(.13, .11, length(o)) * step(.5, fract(dot(floor(g), vec2(.5, .5)))); k = mix(k, vec3(1.), dot0 * .16 * f * smoothstep(-.1, .1, d.y));
 vec3 lc = mix(c, mix(vec3(1.), hue(an / 6.2832 + t * .06), .5), rb); float s = smoothstep(.42, .58, .5 + .5 * sin(an * 16. + t * .45)); k = mix(k, mix(lc, vec3(1.), .62), s * ray * .6 * f * smoothstep(1.9, .2, r));
 float R = disc * .098, e = .0022; k = mix(k, mix(lc, vec3(1.), .55), f * smoothstep(R * 1.22 + e, R * 1.22 - e, r) * .55); k = mix(k, mix(lc, vec3(1.), .9), f * smoothstep(R + e, R - e, r) * .95); float ring = smoothstep(.0026, .0012, abs(r - R * 1.42)) * step(.001, disc); k = mix(k, vec3(1.), ring * .7 * f);
 k = mix(k, vec3(.045, .032, .1), dim * .93); k += lc * dim * (.1 + s * ray * .16) * exp(-r * 1.9) * f; gl_FragColor = vec4(k, 1.);
#include <colorspace_fragment>
}`;
/** 地板花紋：一圈貓掌、一圈花瓣、同心圓 */
function carpet() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!, m = N / 2; x.fillStyle = '#efe9ee'; x.fillRect(0, 0, N, N); const disc = (r: number, f: string) => { x.fillStyle = f; x.beginPath(); x.arc(m, m, r * m, 0, 7); x.fill(); }, ring = (r: number, w: number, f = '#ffffff') => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.arc(m, m, r * m, 0, 7); x.stroke(); };
  disc(.99, '#f4eef2'); disc(.8, '#e9e1e8'); disc(.5, '#f6f1f4'); ring(.8, 7); ring(.775, 2); ring(.5, 7); ring(.475, 2); ring(.94, 3); x.fillStyle = '#ffffff';
  const el = (a: number, b: number, w: number, h: number, r = 0) => { x.beginPath(); x.ellipse(a, b, w, h, r, 0, 7); x.fill(); }; for (let i = 0; i < 18; i++) { x.save(); x.translate(m, m); x.rotate(i / 18 * Math.PI * 2); x.translate(0, -m * .645); el(0, 7, 19, 15); for (const [a, b, r] of [[-22, -8, -.4], [-8, -19, -.12], [8, -19, .12], [22, -8, .4]]) el(a, b, 7.5, 10, r); x.restore(); }
  for (let i = 0; i < 24; i++) { x.save(); x.translate(m, m); x.rotate((i + .5) / 24 * Math.PI * 2); x.translate(0, -m * .87); el(0, 0, 11, 24); x.restore(); } for (let i = 0; i < 12; i++) { x.save(); x.translate(m, m); x.rotate(i / 12 * Math.PI * 2); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.beginPath(); x.ellipse(0, -m * .22, m * .055, m * .2, 0, 0, 7); x.stroke(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ── 機器裡的扭蛋 ──
/** 玻璃罩內側在不同高度的半徑 */
const WALL: [number, number][] = [[.7, .3], [.745, .33], [.8, .35], [.865, .36], [.935, .358], [1, .344], [1.06, .319], [1.113, .284], [1.16, .24], [1.2, .188]];
const wall = (y: number) => { if (y <= WALL[0][0]) return WALL[0][1]; for (let i = 1; i < WALL.length; i++) if (y < WALL[i][0]) { const [a, p] = WALL[i - 1], [b, q] = WALL[i]; return p + (q - p) * (y - a) / (b - a); } return WALL.at(-1)![1]; };
const BR = .052, FLOOR = .735;
export const CAPS = ['#f3b7bd', '#a9cfd6', '#f3d488', '#c7b2de'];
/** 會互相碰撞、翻滾的小扭蛋；0 號是這次要掉出來的那一顆 */
export class Balls {
  root = new THREE.Group(); n: number; p: Float32Array; private o: Float32Array; private q: THREE.Quaternion[]; private c: THREE.InstancedMesh[]; private still = 0; /** 0 號不參與碰撞時的位置 */ pick: V3 | null = null; hide = false;
  constructor(n = 78) {
    this.n = n; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.q = Array.from({ length: n }, () => new THREE.Quaternion().random()); const S = (a: number, b: number, r = BR) => new THREE.SphereGeometry(r, 18, 9, 0, Math.PI * 2, a, b);
    this.c = [new THREE.InstancedMesh(S(0, Math.PI / 2), toon('#ffffff'), n), new THREE.InstancedMesh(S(Math.PI / 2, Math.PI / 2), toon('#fff8ea'), n), new THREE.InstancedMesh(new THREE.TorusGeometry(BR * 1.01, .0045, 5, 20).rotateX(Math.PI / 2), toon('#f3dfb4'), n)]; const P = [...CAPS, '#b7cc88', '#f0a37c'], k = new THREE.Color(); for (let i = 0; i < n; i++) { this.c[0].setColorAt(i, k.set(P[i % P.length])); const a = i * 2.4, r = .06 + (i % 5) * .05; this.p[i * 3] = this.o[i * 3] = Math.cos(a) * r; this.p[i * 3 + 1] = this.o[i * 3 + 1] = .8 + i * .0045; this.p[i * 3 + 2] = this.o[i * 3 + 2] = Math.sin(a) * r; }
    for (const m of this.c) { m.frustumCulled = false; this.root.add(m); } for (let i = 0; i < 90; i++) this.solve(1 / 60); this.put();
  }
  tint(c: string) { this.c[0].setColorAt(0, new THREE.Color(c)); this.c[0].instanceColor!.needsUpdate = true; }
  /** 往上翻、順著轉 */
  kick(up: number, spin: number) { this.still = 0; for (let i = 0; i < this.n; i++) { const j = i * 3, x = this.p[j], z = this.p[j + 2], u = up * (.4 + Math.random()) / 60; this.o[j] -= (-z * spin + (Math.random() - .5) * up * .5) / 60; this.o[j + 1] -= u; this.o[j + 2] -= (x * spin + (Math.random() - .5) * up * .5) / 60; } }
  private solve(h: number) {
    const { p, o, n } = this, s0 = this.pick || this.hide ? 1 : 0; let mv = 0; const ax = new THREE.Vector3(), dq = new THREE.Quaternion();
    for (let i = s0; i < n; i++) { const j = i * 3; for (let k = 0; k < 3; k++) { const v = Math.max(-.05, Math.min(.05, (p[j + k] - o[j + k]) * .985)); o[j + k] = p[j + k]; p[j + k] += v - (k === 1 ? 5.2 * h * h : 0); } }
    for (let it = 0; it < 3; it++) { for (let i = s0; i < n; i++) { const a = i * 3; for (let l = i + 1; l < n; l++) { const b = l * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 > 4 * BR * BR || d2 < 1e-9) continue; const d = Math.sqrt(d2), k = (2 * BR - d) / d * .5; p[a] += dx * k; p[a + 1] += dy * k; p[a + 2] += dz * k; p[b] -= dx * k; p[b + 1] -= dy * k; p[b + 2] -= dz * k; } }
      for (let i = s0; i < n; i++) { const j = i * 3, r = Math.hypot(p[j], p[j + 2]), R = wall(p[j + 1]) - BR, f = FLOOR + BR + r * .16; if (r > R) { p[j] *= R / r; p[j + 2] *= R / r; } if (p[j + 1] < f) p[j + 1] = f; if (p[j + 1] > 1.2 - BR) p[j + 1] = 1.2 - BR; } }
    for (let i = s0; i < n; i++) { const j = i * 3, dx = p[j] - o[j], dy = p[j + 1] - o[j + 1], dz = p[j + 2] - o[j + 2], d = Math.hypot(dx, dy, dz); mv = Math.max(mv, d); if (d < .0004) { o[j] = p[j]; o[j + 1] = p[j + 1]; o[j + 2] = p[j + 2]; continue; } /* 移動多少就滾多少 */ this.q[i].premultiply(dq.setFromAxisAngle(ax.set(dz, 0, -dx).normalize(), Math.hypot(dx, dz) / BR * .8)); }
    return mv;
  }
  private put() { const m = new THREE.Matrix4(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), z = new THREE.Vector3(1e-4, 1e-4, 1e-4); for (let i = 0; i < this.n; i++) { if (!i && this.pick) v.set(...this.pick); else v.fromArray(this.p, i * 3); m.compose(v, this.q[i], !i && this.hide ? z : s); for (const c of this.c) c.setMatrixAt(i, m); } for (const c of this.c) c.instanceMatrix.needsUpdate = true; }
  private rest = 0;
  update(dt: number) { if (this.still > 1 && !this.pick) return; this.rest = Math.min(.05, this.rest + dt); let mv = 0; while (this.rest >= 1 / 60) { this.rest -= 1 / 60; mv = this.solve(1 / 60); } this.still = mv < .0008 ? this.still + dt : 0; this.put(); }
  dispose() { for (const m of this.c) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); } }
}

const DAY = new THREE.Color('#fffaf4'), DUSK = new THREE.Color('#8f86e0');
// ── 舞台 ──
interface Cam { l: THREE.Vector3; d: number; y: number; w: number; a: number }
export type CamTo = { l: V3; d: number; y: number; w: number; a?: number };
export class Stage {
  S = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 1, .05, 60); fx = new Fx(this.S); tw = new Tweens(); t = 0; /** 時間倍率：慢動作 */ ts = 1; shake = 0; upd: ((dt: number) => void)[] = [];
  private hemi = new THREE.HemisphereLight('#fffaf4', '#d2c6e2', 2.2); private sun = new THREE.DirectionalLight('#fff3df', 1.3); private spot = new THREE.SpotLight('#ffffff', 0, 9, .17, .35, 0); /** 主燈亮度：0 時人物只剩剪影 */ light = 1;
  private u = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color('#fff') }, ray: { value: 0 }, t: { value: 0 }, rb: { value: 0 }, disc: { value: 0 }, dim: { value: 0 } }; private dome: THREE.Mesh; private floor: THREE.Mesh; private rim: THREE.Mesh; private fm: THREE.MeshToonMaterial; private fc = new THREE.Color(); private tex = carpet();
  C: Cam = { l: new THREE.Vector3(0, .66, -.3), d: 4.4, y: .1, w: 1, a: .12 }; Q: Cam = { ...this.C, l: this.C.l.clone() }; private k = 4.5; private rings: THREE.Mesh[] = [];
  constructor() {
    const { S, sun } = this; sun.position.set(2.2, 5, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.8, bottom: -1.4, near: .5, far: 14 }); sun.shadow.normalBias = .012; sun.shadow.bias = -.0006; this.spot.position.set(.55, 4.2, 2.5); this.spot.target.position.set(0, .1, .95); S.add(this.hemi, sun, this.spot, this.spot.target); this.fx.sz = .45;
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: SKY })); this.dome.renderOrder = -1;
    this.fm = toon('#ffffff'); this.fm.map = this.fm.emissiveMap = this.tex; this.floor = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.62, .16, 72), [toon('#ffffff'), this.fm, toon('#ffffff')]); this.floor.position.y = -.08; this.floor.receiveShadow = true; this.rim = new THREE.Mesh(new THREE.TorusGeometry(2.5, .04, 10, 90).rotateX(Math.PI / 2), toon('#f0d08a')); S.add(this.dome, this.floor, this.rim);
  }
  /** 換背景顏色：上、下、地板 */
  paint(c: [string, string, string], d = .45) { const u = this.u, a0 = u.a.value.clone(), b0 = u.b.value.clone(), f0 = this.fc.clone(), a = new THREE.Color(c[0]), b = new THREE.Color(c[1]), f = new THREE.Color(c[2]); return this.tw.run(d, t => { u.a.value.lerpColors(a0, a, t); u.b.value.lerpColors(b0, b, t); this.fc.lerpColors(f0, f, t); }); }
  aura(c: string, d = .3) { const c0 = this.u.c.value.clone(), k = new THREE.Color(c), s0 = this.spot.color.clone(); this.tw.run(d, t => { this.u.c.value.lerpColors(c0, k, t); this.spot.color.lerpColors(s0, k, t * .7); }); }
  set(k: 'ray' | 'rb' | 'disc' | 'dim', v: number, d = .5) { const u = this.u[k], a = u.value; return this.tw.run(d, t => { u.value = a + (v - a) * ease(t); }); }
  get dim() { return this.u.dim.value; }
  /** 移動鏡頭；cut 直接切過去 */
  look(o: CamTo, k = 4.5, cut = false) { const Q = this.Q; Q.l.set(...o.l); Q.d = o.d; Q.y = o.y; Q.w = o.w; Q.a = o.a ?? .12; this.k = k; if (cut) this.snap(); } snap() { const { C, Q } = this; C.l.copy(Q.l); C.d = Q.d; C.y = Q.y; C.w = Q.w; C.a = Q.a; }
  /** 貼著地面往外擴散的光圈 */
  ring(x: number, z: number, c: string, R = 1, d = .7, y = .012) { const g = new THREE.RingGeometry(.82, 1, 64).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, depthWrite: false, toneMapped: false })); m.position.set(x, y, z); this.S.add(m); this.rings.push(m); this.tw.run(d, t => { m.scale.setScalar(.08 + easeOut(t) * R); (m.material as THREE.MeshBasicMaterial).opacity = (1 - t) * .9; }).then(() => { m.removeFromParent(); g.dispose(); (m.material as THREE.Material).dispose(); this.rings.splice(this.rings.indexOf(m), 1); }); }
  /** 往天空的光柱 */
  pillar(x: number, z: number, c: string, r = .3) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, .8, 5, 40, 1, true).translate(0, 2.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(c) }, k: { value: 0 }, t: this.u.t }, vertexShader: 'varying vec2 u; varying vec3 n; varying vec3 e; void main(){ u = uv; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); e = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 u; varying vec3 n; varying vec3 e; uniform vec3 c; uniform float k, t; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 1.6), s = .75 + .25 * sin(u.x * 50. + sin(u.y * 9. - t * 6.) * 2.); gl_FragColor = vec4(mix(c, vec3(1.), .45) * f * s * pow(1. - u.y, 1.4) * k, 1.); }' })); m.position.set(x, .01, z); m.scale.set(r, 1, r); this.S.add(m); const U = (m.material as THREE.ShaderMaterial).uniforms; return { m, set: (k: number, w = r) => { U.k.value = k; m.scale.set(w, 1, w); m.visible = k > .001; }, off: () => { m.removeFromParent(); m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }; }
  update(raw: number, aspect: number) {
    const dt = raw * this.ts; this.t += dt; this.u.t.value += dt; this.tw.update(raw); for (const f of [...this.upd]) f(dt); const L = this.light, D = this.u.dim.value; this.hemi.intensity = 2.2 * L * (1 - D * .86); this.hemi.color.lerpColors(DAY, DUSK, D); this.sun.intensity = 1.3 * L * (1 - D * .96); this.spot.intensity = D * 3.4 * L; for (const m of this.floor.material as THREE.MeshToonMaterial[]) { m.color.copy(this.fc); /* 剪影時地板維持原色 */ m.emissive.copy(this.fc).multiplyScalar(1 - L); } { const m = this.rim.material as THREE.MeshToonMaterial; m.emissive.copy(m.color).multiplyScalar(1 - L); } const { C, Q } = this, k = 1 - Math.exp(-raw * this.k); C.l.lerp(Q.l, k); C.d += (Q.d - C.d) * k; C.y += (Q.y - C.y) * k; C.w += (Q.w - C.w) * k; C.a += (Q.a - C.a) * k;
    const c = this.cam, d = Math.max(C.d, C.w * 2.05 / aspect), s = this.shake, w = Math.sin(this.t * 52) * s; c.aspect = aspect; c.updateProjectionMatrix(); c.position.set(C.l.x + Math.sin(C.a) * d + w, C.l.y + d * C.y + Math.cos(this.t * 47) * s * .6, C.l.z + Math.cos(C.a) * d); c.lookAt(C.l.x, C.l.y, C.l.z); c.updateMatrixWorld(); this.fx.update(dt, c, C.l, 1, 1);
  }
  dispose() { this.tw.stop(); for (const m of [this.dome, this.floor, this.rim, ...this.rings]) { m.geometry.dispose(); for (const x of [m.material].flat()) (x as THREE.Material).dispose(); } this.tex.dispose(); this.sun.shadow.map?.dispose(); }
}
