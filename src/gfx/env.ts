// Made by Claude — 天空、日月、雲海色調、日夜、四季色彩與天氣
import * as THREE from 'three';
import type { Season } from '../data/quests';
import { U, setLeafColors } from './toon';
import type { Look3 } from './post';

const C = (h: string) => new THREE.Color(h);
/** sky/gnd 為天光與地面反光；cs、ca、cb 為雲的受光面、上方與下方暗部 */
interface Key { top: string; mid: string; hor: string; low: string; sky: string; gnd: string; hi: number; sun: string; si: number; night: number; cs: string; ck: number; ca: string; cb: string; stars: number; shaft: number }
type Tod = 'dawn' | 'day' | 'dusk' | 'night';
const DAY: Record<Season, Key> = {
  spring: { top: '#5f97d8', mid: '#a5c6ee', hor: '#f3e2e6', low: '#aebde2', sky: '#cbd9f8', gnd: '#c9b48f', hi: 1.3, sun: '#ffedcd', si: 2.5, night: 0, cs: '#fff1e2', ck: 1.14, ca: '#8fb0f0', cb: '#5c7ac6', stars: 0, shaft: .035 },
  summer: { top: '#3f86d6', mid: '#8dc0ee', hor: '#dff0f4', low: '#93b8e2', sky: '#c6defa', gnd: '#b9c08a', hi: 1.32, sun: '#fff0c8', si: 2.75, night: 0, cs: '#fff7ea', ck: 1.2, ca: '#88b4f2', cb: '#5284cc', stars: 0, shaft: .035 },
  autumn: { top: '#6f8fce', mid: '#c3c6e4', hor: '#ffe0bd', low: '#c0b3d2', sky: '#d6d6f2', gnd: '#c9a27a', hi: 1.24, sun: '#ffdca6', si: 2.55, night: 0, cs: '#ffe6c8', ck: 1.14, ca: '#9a9fe0', cb: '#6c69ba', stars: 0, shaft: .06 },
  winter: { top: '#7f9fd4', mid: '#bccde9', hor: '#f3eef2', low: '#adbcde', sky: '#d2def8', gnd: '#b9bfd4', hi: 1.3, sun: '#ffeed8', si: 2.1, night: 0, cs: '#fff6ee', ck: 1.06, ca: '#98b2ec', cb: '#6880c6', stars: 0, shaft: .03 },
};
const DUSK: Key = { top: '#4e5aa8', mid: '#c585ab', hor: '#ffb074', low: '#8a6aa6', sky: '#b7a2e0', gnd: '#c98a76', hi: 1.02, sun: '#ff9b52', si: 2.75, night: .5, cs: '#ff9c66', ck: 1.12, ca: '#a78ac8', cb: '#6a5c9c', stars: .12, shaft: .2 };
const DAWN: Key = { top: '#6f8cd0', mid: '#d3b2d8', hor: '#ffd2b0', low: '#a596cc', sky: '#c3bdea', gnd: '#c9a090', hi: 1.08, sun: '#ffbf8a', si: 2.3, night: .32, cs: '#ffc49c', ck: 1.02, ca: '#b0a4d6', cb: '#7f78b4', stars: .08, shaft: .2 };
const NIGHT: Key = { top: '#0f1536', mid: '#232a60', hor: '#4d4c8c', low: '#2c2d5e', sky: '#7d8bdc', gnd: '#3f3a66', hi: .62, sun: '#a9bcff', si: .85, night: 1, cs: '#93a8f2', ck: .42, ca: '#3a4184', cb: '#1f2350', stars: 1, shaft: .035 };
const LEAF: Record<Season, Parameters<typeof setLeafColors>[0]> = {
  spring: { leaf: '#93b468', grass: '#a8c274', sakura: '#f4bfc9', maple: '#a2bd72', water: '#8cc3cf' }, summer: { leaf: '#6a9a58', grass: '#8cb266', sakura: '#7ca662', maple: '#76a05c', water: '#78bccb' },
  autumn: { leaf: '#a99b52', grass: '#bfac6c', sakura: '#d9935c', maple: '#cc6140', water: '#8fb3bd' }, winter: { leaf: '#8fa08c', grass: '#b9bfab', sakura: '#cdbcbb', maple: '#a88f86', water: '#a3c6d2' },
};
const STR = ['top', 'mid', 'hor', 'low', 'sky', 'gnd', 'sun', 'cs', 'ca', 'cb'] as const, NUM = ['hi', 'si', 'night', 'ck', 'stars', 'shaft'] as const;
const mix = (a: Key, b: Key, t: number): Key => { const o: any = {}; for (const k of STR) o[k] = '#' + C(a[k]).lerp(C(b[k]), t).getHexString(THREE.SRGBColorSpace); for (const k of NUM) o[k] = a[k] + (b[k] - a[k]) * t; return o; };
const SKY_F = `varying vec3 vD; uniform vec3 cT, cM, cH, cL, cSun; uniform float uStars, uT, uDark, uGlow, uMoon; uniform vec3 uSun; uniform highp sampler3D uN3;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
void main(){ vec3 d = normalize(vD); float y = d.y, s = dot(d, uSun); vec3 c = y > .24 ? mix(cM, cT, smoothstep(.24, .82, y)) : mix(cH, cM, smoothstep(-.03, .24, y)); c = mix(cL, c, smoothstep(-.3, .02, y));
 float g = max(s, 0.); c += cSun * (pow(g, 5.) * .1 + pow(g, 28.) * .2 + pow(g, 260.) * .7) * uGlow * (1. - uMoon * .75); c += cSun * smoothstep(.9991, .9995, s) * (1. - uMoon) * 6. * uGlow;
 if (uMoon > .01) { float m = smoothstep(.99885, .99905, s); vec3 q = d - uSun * s; float cr = texture(uN3, q * 9. + .3).b; c = mix(c, vec3(1.7, 1.66, 1.5) * (.72 + cr * .5), m * uMoon); }
 if (uStars > .02 && y > .0) { float band = texture(uN3, d * .6 + .2).b * smoothstep(.55, .0, abs(dot(d, normalize(vec3(.6, .35, -.5))))); c += vec3(.3, .32, .55) * band * band * uStars * .35; for (int k = 0; k < 2; k++) { float S = k == 0 ? 34. : 70.; vec2 gd = vec2(atan(d.x, d.z) * S * .8, y * S); vec2 id = floor(gd) + float(k) * 51., f = fract(gd) - .5; float r = h(id); if (r > (k == 0 ? .84 : .7)) { vec2 o = vec2(h(id + 3.) - .5, h(id + 7.) - .5) * .6; float tw = .6 + .4 * sin(uT * (1. + r * 2.) + r * 40.), z = (k == 0 ? .05 : .035) + .05 * h(id + 11.); vec2 q = f - o; float st = smoothstep(z, 0., length(q)); c += mix(vec3(.75, .84, 1.), vec3(1., .88, .7), h(id + 5.)) * st * tw * uStars * (k == 0 ? 2.2 : 1.1) * smoothstep(.0, .2, y); } } }
 c = mix(c, c * .28, uDark); gl_FragColor = vec4(c, 1.);
 #include <colorspace_fragment>
}`;
/** 一天 12 分鐘：白天約 7 分、傍晚與清晨各 1 分、夜晚約 3 分 */
export const DAY_LEN = 720;
const V = (r: number, g: number, b: number) => new THREE.Color(r, g, b); const GR = { day: [V(.95, .98, 1.08), V(1.03, 1.005, .965)], dusk: [V(.92, .92, 1.13), V(1.07, 1, .92)], night: [V(.86, .93, 1.2), V(1.05, 1, .95)] };
export class Env {
  hemi = new THREE.HemisphereLight(); sun = new THREE.DirectionalLight(); sky: THREE.Mesh; key: Key = DAY.spring; season: Season = 'spring'; from: Season = 'spring'; st = 1; tod = .3; hold: number | null = null; speed = 1; weather: 'clear' | 'rain' | 'snow' = 'clear'; wet = 0; dark = 0; darkTo = 0; fog = new THREE.Fog('#ffffff', 40, 130); shadow = 12; dir = new THREE.Vector3(0, 1, 0);
  constructor(public scene: THREE.Scene, private look: Look3) {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { cT: { value: C('#fff') }, cM: { value: C('#fff') }, cH: { value: C('#fff') }, cL: { value: C('#fff') }, cSun: { value: C('#fff') }, uStars: { value: 0 }, uT: { value: 0 }, uDark: { value: 0 }, uGlow: { value: 1 }, uMoon: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uN3: U.uN3 }, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }', fragmentShader: SKY_F })); this.sky.renderOrder = -10; this.sky.frustumCulled = false;
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0004; s.shadow.normalBias = .02; s.shadow.radius = 2.1; scene.add(this.hemi, s, s.target, this.sky); scene.fog = this.fog;
  }
  get isNight() { return this.key.night > .6; }
  get label(): Tod { const t = this.time; return t < .06 ? 'dawn' : t < .62 ? 'day' : t < .72 ? 'dusk' : t < .96 ? 'night' : 'dawn'; } get time() { return this.hold ?? this.tod; }
  private keyAt(s: Season, t: number): Key { const D = DAY[s]; const e = (a: number, b: number) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }; if (t < .08) return mix(DAWN, D, e(.02, .08)); if (t < .56) return D; if (t < .65) return mix(D, DUSK, e(.56, .64)); if (t < .74) return mix(DUSK, NIGHT, e(.67, .74)); if (t < .93) return NIGHT; return mix(NIGHT, DAWN, e(.93, 1)); }
  setSeason(s: Season, now = false) { if (s === this.season && this.st >= 1 && !now) return; this.from = this.season; this.season = s; this.st = now ? 1 : 0; if (now) { setLeafColors(LEAF[s]); U.uSnow.value = s === 'winter' ? 1 : 0; } }
  update(dt: number, target: THREE.Vector3, radius: number, cam: THREE.Camera, walk = false) {
    if (this.hold === null) this.tod = (this.tod + dt * this.speed / DAY_LEN) % 1; U.uTime.value += dt; if (this.st < 1) { this.st = Math.min(1, this.st + dt / 3); setLeafColors(LEAF[this.season], 1 - Math.pow(.02, dt)); if (this.st >= 1) setLeafColors(LEAF[this.season]); } const sn = this.season === 'winter' ? 1 : 0; U.uSnow.value += (sn - U.uSnow.value) * (1 - Math.pow(.25, dt));
    let k = this.st < 1 ? mix(this.keyAt(this.from, this.time), this.keyAt(this.season, this.time), this.st) : this.keyAt(this.season, this.time); this.wet += ((this.weather === 'rain' ? 1 : 0) - this.wet) * (1 - Math.pow(.4, dt)); if (this.wet > .01) k = mix(k, { ...k, top: '#66749c', mid: '#8f9ab8', hor: '#b9bdce', low: '#959ab4', sky: '#c3cce4', gnd: '#8f8a94', si: k.si * .3, hi: k.hi * 1.08, cs: '#c3c8da', ca: '#949cba', cb: '#666e92', shaft: 0 }, .72 * this.wet * (1 - k.night * .7)); this.dark += (this.darkTo - this.dark) * (1 - Math.pow(.05, dt)); this.key = k;
    const t = this.time, night = k.night > .7, flip = Math.min(1, Math.abs(k.night - .7) / .13), dn = Math.max(0, Math.min(1, t / .64)); const a = night ? 2.35 : .12 + 2.95 * Math.pow(dn, 1.3), el = night ? .78 : .34 + Math.sin(dn * Math.PI) * .62; const dir = this.dir.set(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el) * .78 + .1).normalize();
    const u = (this.sky.material as THREE.ShaderMaterial).uniforms; u.cT.value.set(k.top); u.cM.value.set(k.mid); u.cH.value.set(k.hor); u.cL.value.set(k.low); u.uStars.value = k.stars * (1 - this.wet); u.uT.value += dt; u.uDark.value = this.dark; u.uGlow.value = flip * (1 - this.wet * .85); u.uMoon.value = night ? 1 : 0; u.cSun.value.set(night ? '#aebcff' : k.sun); u.uSun.value.copy(dir);
    const dk = 1 - this.dark * .7; this.hemi.color.set(k.sky); this.hemi.groundColor.set(k.gnd); this.hemi.intensity = k.hi * (1 - this.dark * .62); this.sun.color.set(k.sun); this.sun.intensity = k.si * dk * flip; U.uNight.value = Math.max(k.night, this.dark); U.uSunD.value.copy(dir); U.uSkyU.value.set(k.mid).multiplyScalar(dk); U.uSkyH.value.set(k.hor).multiplyScalar(dk); U.uGndC.value.set(k.gnd).multiplyScalar(.6 * dk); U.uWet.value = this.wet; U.uClS.value.set(U.uTime.value * .0016, U.uTime.value * .0007, .017, (night ? .25 : .42) * (1 - this.wet));
    const L = this.look; L.sunD.copy(dir); L.sunC.set(k.cs).multiplyScalar(k.ck * flip * dk); L.amT.set(k.ca).multiplyScalar(.82 * dk); L.amB.set(k.cb).multiplyScalar(.8 * dk); L.hor.set(k.hor).lerp(C(k.low), .3).multiplyScalar(dk); L.shaft = k.shaft * (1 - this.wet) * flip * (walk ? 1 : .55); L.shaftR = walk ? 16 : Math.min(46, radius * 2.4); L.cov = .46 + this.wet * .3; const n = k.night, dusk = Math.min(1, n * 2) * (1 - Math.max(0, n * 2 - 1)), ni = Math.max(0, n * 2 - 1); L.sh.copy(GR.day[0]).lerp(GR.dusk[0], dusk).lerp(GR.night[0], ni); L.hi.copy(GR.day[1]).lerp(GR.dusk[1], dusk).lerp(GR.night[1], ni); L.bloom = .3 + n * .42; L.th = 1.02 - n * .42; L.vig = .2 + n * .1; L.sat = .97; L.con = .2;
    const S = Math.max(5, Math.min(26, radius)), tx = 2 * S / this.sun.shadow.mapSize.x; const r = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(r); const x = Math.round(target.dot(r) / tx) * tx, y = Math.round(target.dot(up) / tx) * tx, z = target.dot(dir); const c = r.multiplyScalar(x).add(up.multiplyScalar(y)).add(dir.clone().multiplyScalar(z)); this.sun.target.position.copy(c); this.sun.position.copy(c).addScaledVector(dir, 44); const sc = this.sun.shadow.camera; if (Math.abs(sc.right - S) > .01) { sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = 2; sc.far = 96; sc.updateProjectionMatrix(); this.sun.shadow.normalBias = .008 + S * .0018; } this.fog.color.set(k.hor).lerp(C(k.low), .4).multiplyScalar(1 - this.dark * .7); this.sky.position.copy(cam.position);
  }
}
