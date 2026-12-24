// Made by Claude — 畫面合成：體積雲海、光束、角落陰影、柔光、調色。全部自行撰寫，依裝置效能分三級
import * as THREE from 'three';
import { U } from './toon';

export type Quality = 'low' | 'mid' | 'high';
const FS_V = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const RAY_V = 'varying vec2 vU; varying vec3 vR; uniform mat4 uCW; uniform vec2 uTan; void main(){ vU = uv; vR = mat3(uCW) * vec3(position.xy * uTan, -1.); gl_Position = vec4(position.xy, 0., 1.); }';
const LIN = 'uniform sampler2D tD; uniform vec2 uNF; float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }';

/** 體積雲：島嶼四周的雲海、遠方的積雲、高空的雲，加上穿過樹與屋簷的光束 */
const CLOUD = `${LIN}
varying vec2 vU; varying vec3 vR; uniform highp sampler3D uN3; uniform vec3 uCP, uSunD, uSunC, uAT, uAB, uHor; uniform float uT, uMode, uShaft, uShaftR, uCov, uFl; uniform vec2 uCen; uniform mat4 uSM; uniform highp sampler2DShadow tS;
float bay(vec2 p){ vec2 q = floor(mod(p, 4.)); float a = mod(q.x * 2. + q.y * 3., 4.) + 4. * mod(q.x + q.y * 2., 4.); return (a + .5) / 16.; }
float gCv = 1.;
float hAt(vec2 xz, out float far){ float r = length(xz - uCen); far = smoothstep(38., 210., r); vec2 w = xz * .0062 + vec2(uT * .00042, uT * .00016); float a = texture(uN3, vec3(w, .13)).b, b = texture(uN3, vec3(w * 2.7 + .4, .61)).b; float n = smoothstep(.3, .7, a * .5 + b * .5); gCv = smoothstep(.2, .5, n + far * .35 + uCov * .3 - .14); return mix(-12.4, -6.2, n) + far * (pow(n, 2.) * 27. + 1.4); }
float sea(vec3 p, out float gap){ float far, h = hAt(p.xz, far); gap = p.y - h; float s = 1. + far * 2.4; if (gap > .9 * s) return 0.; vec3 q = p + vec3(uT * .05, -uT * .012, uT * .018); float a = texture(uN3, q * vec3(.0135, .011, .0135) / s).g, b = texture(uN3, q * (.052 / s) + .3).g, c = texture(uN3, q * (.17 / s) + .6).g; float e = (1. - a) * 11.5 + (1. - b) * 2.9 + (1. - c) * 1.05; float d = -gap / s - e + 3.4 - (1. - gCv) * 5.; return clamp(d * 1.5, 0., 1.) * smoothstep(-19., -15.5, p.y); }
float high(vec3 p){ vec3 q = p + vec3(uT * .22, 0., uT * .08); float h = (p.y - 36.) / 13.; float c = texture(uN3, vec3(q.xz * .0052, .37)).b, a = texture(uN3, q * .021).r, b = texture(uN3, q * .075 + .5).g; float base = smoothstep(1. - uCov, 1. - uCov + .3, c); float d = base * 1.35 - (1. - a) * .95 - (1. - b) * .3; return clamp(d * 2.6, 0., 1.) * smoothstep(0., .1, h) * smoothstep(1., .45, h); }
void main(){
  float dp = texture2D(tD, vU).r, L = length(vR); vec3 rd = vR / L; float tM = dp >= .99999 ? 1e4 : lin(dp) * L; float j = bay(gl_FragCoord.xy); vec3 C = vec3(0.); float T = 1.; float sd = dot(rd, uSunD); float ph = .82 + .5 * pow(max(sd, 0.), 5.) + 1.3 * pow(max(sd, 0.), 40.); float g;
  #if STEPS > 0
  { float t0 = rd.y < -.0005 ? min((-5.4 - uCP.y) / rd.y, 34.) : 34.; if (uCP.y < -5.4) t0 = .5; t0 = max(t0, .5); float t1 = min(min(rd.y < 0. ? (-19. - uCP.y) / rd.y : 1e4, rd.y > 0. ? (22. - uCP.y) / rd.y : 1e4), min(330., tM)); float t = t0, lt = t0, mn = (.3 + t * .011) * QS; bool inC = false; t += mn * j;
    for (int i = 0; i < STEPS; i++) { if (t > t1 || T < .02) break; vec3 p = uCP + rd * t; float d = sea(p, g); mn = (.2 + t * .0085) * QS; if (d > .008) {
        if (!inC) { inC = true; float lo = lt, hi = t; for (int k = 0; k < 4; k++) { float m = (lo + hi) * .5, gg; if (sea(uCP + rd * m, gg) > .008) hi = m; else lo = m; } t = hi + mn * (.15 + j * .85); lt = hi; if (t > t1) break; p = uCP + rd * t; d = sea(p, g); }
        float s = 1. + smoothstep(40., 210., length(p.xz - uCen)) * 3., g2; vec3 ld = normalize(vec3(uSunD.x, min(uSunD.y, .42), uSunD.z)); float o = sea(p + ld * .45 * s, g2) * .7 + sea(p + ld * 1.4 * s, g2) * 1.3 + sea(p + ld * 3.4 * s, g2) * 2.4;
        float lit = exp(-o * 1.7) * .88 + exp(-o * .35) * .12; float pw = 1. - exp(-d * 6.); vec3 amb = mix(uAB * .8, uAT, clamp(1.1 + (g + .5 * s) * .13 / s, 0., 1.)); vec3 c = uSunC * lit * ph * .84 * mix(.72, 1., pw) + amb * .5; c = mix(c, uHor, smoothstep(70., 330., t) * .82);
        float a = 1. - exp(-d * mn * 3.4); a *= 1. - smoothstep(270., 330., t); C += T * a * c; T *= 1. - a; lt = t; t += mn; } else { inC = false; lt = t; t += mn * 1.5 * max(1., floor(g * .4 / (mn * 1.5))); } } }
  if (rd.y > .035 && uCP.y < 34. && T > .02) { float a0 = (36. - uCP.y) / rd.y, a1 = min((49. - uCP.y) / rd.y, a0 + 90.); if (a0 < 640. && a0 < tM) { float ds = (a1 - a0) / float(HS), t = a0 + ds * j, fd = 1. - smoothstep(300., 640., a0); for (int i = 0; i < HS; i++) { vec3 p = uCP + rd * t; float d = high(p); if (d > .01) { float o = high(p + uSunD * 2.2) * 1.4 + high(p + uSunD * 6.) * 2.; float lit = exp(-o * 1.1) * .85 + .15; vec3 c = uSunC * lit * ph + mix(uAB, uAT, clamp((p.y - 36.) / 9., 0., 1.)); c = mix(c, uHor, smoothstep(120., 560., t) * .85); float a = (1. - exp(-d * ds * .5)) * fd; C += T * a * c; T *= 1. - a; } t += ds; if (T < .03) break; } } }
  #endif
  #if SHAFT > 0
  if (uShaft > .001) { float R = min(tM, uShaftR), s = 0., dn = 0.; for (int i = 0; i < SHAFT; i++) { vec3 p = uCP + rd * R * (float(i) + j) / float(SHAFT); vec4 q = uSM * vec4(p, 1.); vec3 k = q.xyz / q.w; float on = all(greaterThan(k.xy, vec2(.002))) && all(lessThan(k.xy, vec2(.998))) && k.z < 1. ? texture(tS, vec3(k.xy, k.z - .001)) : 1.; float w = exp(-max(p.y - .2, 0.) * .3); s += on * w; dn += 1.; } float v = s / dn * R / uShaftR * uShaft * (.35 + 1.5 * pow(max(sd * .5 + .5, 0.), 4.)); C += T * uSunC * v; }
  #endif
  if (uFl > .001) C += vec3(.75, .8, 1.) * uFl * (1. - T) * .4;
  gl_FragColor = vec4(C, T);
}`;
/** 對應 4×4 抖動圖樣的模糊，保留物件邊緣 */
const CBLUR = `${LIN} varying vec2 vU; uniform sampler2D tC; uniform vec2 uP; void main(){ float z = lin(texture2D(tD, vU).r); vec4 s = vec4(0.); float w = 0.; for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 u = vU + (vec2(x, y) - 1.5) * uP; float q = lin(texture2D(tD, u).r), k = 1. / (.02 + abs(q - z) / z); s += texture2D(tC, u) * k; w += k; } gl_FragColor = s / w; }`;
/** 角落與接觸陰影 */
const AO = `${LIN} varying vec2 vU; uniform vec2 uTan, uP; uniform float uR, uH;
vec3 pos(vec2 u){ float z = lin(texture2D(tD, u).r); return vec3((u * 2. - 1.) * uTan * z, -z); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main(){ float d0 = texture2D(tD, vU).r; if (d0 >= .99999) { gl_FragColor = vec4(1.); return; } vec3 p = pos(vU); vec3 a = pos(vU + vec2(uP.x, 0.)) - p, b = p - pos(vU - vec2(uP.x, 0.)), c = pos(vU + vec2(0., uP.y)) - p, e = p - pos(vU - vec2(0., uP.y)); vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(e.z) ? c : e));
 float rad = uR * (.55 + -p.z * .05) * clamp(-p.z * .3, .13, 1.), /* 近看人物時縮小範圍，臉上不會有大片灰影 */ pr = clamp(rad / (-p.z * uTan.y * 2.) * uH, 5., 70.); float o = 0., ang = ign(gl_FragCoord.xy) * 6.2832, jt = ign(gl_FragCoord.yx + 17.); for (int i = 0; i < AOS; i++) { float r = (float(i) + jt * .9 + .1) / float(AOS), th = ang + float(i) * 2.399963; vec3 v = pos(vU + vec2(cos(th), sin(th)) * r * pr * uP) - p; float l2 = dot(v, v); o += max(0., dot(v, n) - .012 * -p.z * .16 - .004) / (l2 + .0006 * rad + 1e-4) * max(0., 1. - l2 / (rad * rad)) * rad * .5; }
 float ao = clamp(1. - o / float(AOS) * 3.1, 0., 1.); gl_FragColor = vec4(mix(ao, 1., smoothstep(60., 110., -p.z))); }`;
const ABLUR = `${LIN} varying vec2 vU; uniform sampler2D tC; uniform vec2 uP; void main(){ float z = lin(texture2D(tD, vU).r), s = 0., w = 0.; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 u = vU + (vec2(x, y) + .5) * uP; float q = lin(texture2D(tD, u).r), k = 1. / (.004 + abs(q - z) / z); s += texture2D(tC, u).r * k; w += k; } gl_FragColor = vec4(s / w); }`;
const BRIGHT = `varying vec2 vU; uniform sampler2D tM, tC; uniform vec2 uP; uniform float uTh, uCl; vec3 g(vec2 o){ vec2 u = vU + o * uP; vec3 c = texture2D(tM, u).rgb; if (uCl > .5) { vec4 k = texture2D(tC, u); c = c * k.a + k.rgb; } c = min(c, vec3(9.)); float l = max(c.r, max(c.g, c.b)); return c * smoothstep(uTh, uTh + .9, l) / (1. + l * .25); } void main(){ gl_FragColor = vec4((g(vec2(-1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1.))) * .25, 1.); }`;
const DOWN = 'varying vec2 vU; uniform sampler2D tC; uniform vec2 uP; void main(){ vec3 s = texture2D(tC, vU).rgb * 4.; s += texture2D(tC, vU - uP).rgb + texture2D(tC, vU + uP).rgb + texture2D(tC, vU + vec2(uP.x, -uP.y)).rgb + texture2D(tC, vU - vec2(uP.x, -uP.y)).rgb; gl_FragColor = vec4(s / 8., 1.); }';
const UP = 'varying vec2 vU; uniform sampler2D tC, tB; uniform vec2 uP; uniform float uK; void main(){ vec3 s = vec3(0.); s += texture2D(tC, vU + vec2(-uP.x * 2., 0.)).rgb + texture2D(tC, vU + vec2(uP.x * 2., 0.)).rgb + texture2D(tC, vU + vec2(0., uP.y * 2.)).rgb + texture2D(tC, vU - vec2(0., uP.y * 2.)).rgb; s += (texture2D(tC, vU + uP).rgb + texture2D(tC, vU - uP).rgb + texture2D(tC, vU + vec2(uP.x, -uP.y)).rgb + texture2D(tC, vU - vec2(uP.x, -uP.y)).rgb) * 2.; gl_FragColor = vec4(texture2D(tB, vU).rgb + s / 12. * uK, 1.); }';
/** 合成與調色：保留顏色的高光壓縮、冷影暖光、輕微暗角 */
const FINAL = `${LIN} varying vec2 vU; uniform sampler2D tM, tC, tA, tB; uniform vec2 uCP2, uPx; uniform float uCl, uAO, uBl, uVig, uSat, uCon, uT; uniform vec3 uSh, uHi;
vec3 tone(vec3 c){ float p = max(c.r, max(c.g, c.b)); const float s = .72; if (p < s) return c; float d = 1.18 - s, q = 1.18 - d * d / (p + d - s); c *= q / p; float g = 1. - 1. / (.07 * (p - q) + 1.); return mix(c, vec3(q), g); }
void main(){ vec4 m0 = texture2D(tM, vU); vec3 c = m0.rgb; float d = texture2D(tD, vU).r, z = lin(d);
 if (uAO > 0.) { float a = texture2D(tA, vU).r, l = max(c.r, max(c.g, c.b)); a = mix(1., a, clamp(m0.a, 0., 1.)); a = mix(a, 1., smoothstep(1.1, 2.2, l)); c *= mix(vec3(1.), mix(vec3(.3, .2, .3), vec3(1.), a), uAO); }
 if (uCl > .5) { vec2 q = vU / uCP2 - .5, f = fract(q), b = (floor(q) + .5) * uCP2; vec4 s = vec4(0.); float w = 0.; for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec2 o = vec2(x, y), u = b + o * uCP2; float k = mix(1. - f.x, f.x, o.x) * mix(1. - f.y, f.y, o.y) + .002, e = lin(texture2D(tD, u).r); k /= .015 + abs(e - z) / z; s += texture2D(tC, u) * k; w += k; } s /= w; c = c * s.a + s.rgb; }
 c += texture2D(tB, vU).rgb * uBl; c = tone(c); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat); c *= mix(uSh, uHi, smoothstep(.02, .55, l)); c = max(c, 0.); c = mix(c, c * c * (3. - 2. * c), uCon * step(0., 1.)); vec2 v = (vU - .5) * vec2(.95, 1.05); c *= 1. - uVig * smoothstep(.22, .85, length(v)); gl_FragColor = vec4(c, 1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.; }`;

export interface Look3 { sunD: THREE.Vector3; sunC: THREE.Color; amT: THREE.Color; amB: THREE.Color; hor: THREE.Color; shaft: number; shaftR: number; cov: number; sat: number; con: number; vig: number; bloom: number; th: number; sh: THREE.Color; hi: THREE.Color; center: THREE.Vector2; flash: number }
export interface RenderOpt { clouds?: boolean; sun?: THREE.DirectionalLight | null; ao?: number; vig?: number }

export class Post {
  main!: THREE.WebGLRenderTarget; private cl!: THREE.WebGLRenderTarget; private cl2!: THREE.WebGLRenderTarget; private ao!: THREE.WebGLRenderTarget; private ao2!: THREE.WebGLRenderTarget; private bl: THREE.WebGLRenderTarget[] = []; private quad: THREE.Mesh; private sc = new THREE.Scene(); private ca = new THREE.Camera(); private m: Record<string, THREE.ShaderMaterial> = {}; private w = 0; private h = 0; q: Quality = 'mid'; private half: THREE.TextureDataType;
  look: Look3 = { sunD: new THREE.Vector3(0, 1, 0), sunC: new THREE.Color('#fff'), amT: new THREE.Color('#dfe6f6'), amB: new THREE.Color('#b9b4d6'), hor: new THREE.Color('#fff'), shaft: 0, shaftR: 26, cov: .45, sat: 1.06, con: .16, vig: .2, bloom: .55, th: .85, sh: new THREE.Color(1, 1, 1), hi: new THREE.Color(1, 1, 1), center: new THREE.Vector2(10, 2), flash: 0 };
  constructor(private r: THREE.WebGLRenderer) {
    const gl = r.getContext() as WebGL2RenderingContext; this.half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc.add(this.quad);
  }
  private mat(k: string, f: string, u: Record<string, any>, d: Record<string, any> = {}, v = FS_V) { const o = this.m[k]; if (o) o.dispose(); const x = new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, defines: d, depthTest: false, depthWrite: false, uniforms: Object.fromEntries(Object.entries(u).map(([a, b]) => [a, b && typeof b === 'object' && 'value' in b ? b : { value: b }])) }); this.m[k] = x; return x; }
  private rt(w: number, h: number, o: THREE.RenderTargetOptions = {}) { return new THREE.WebGLRenderTarget(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)), { type: this.half, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); }
  /** 重新配置各層畫布 */
  setup(w: number, h: number, q: Quality) {
    if (w === this.w && h === this.h && q === this.q && this.main) return; this.w = w; this.h = h; this.q = q; for (const t of [this.main, this.cl, this.cl2, this.ao, this.ao2, ...this.bl, ...this.ups]) { t?.depthTexture?.dispose(); t?.dispose(); }
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter; this.main = this.rt(w, h, { depthBuffer: true, samples: q === 'low' ? 2 : 4, depthTexture: dt }); const k = q === 'high' ? 2 : q === 'mid' ? 3 : 4; this.cl = this.rt(w / k, h / k); this.cl2 = this.rt(w / k, h / k); this.ao = this.rt(w / 2, h / 2, { type: THREE.UnsignedByteType }); this.ao2 = this.rt(w / 2, h / 2, { type: THREE.UnsignedByteType }); this.bl = []; let a = w / 2, b = h / 2; const n = q === 'low' ? 4 : 6; for (let i = 0; i < n && b > 6; i++) { this.bl.push(this.rt(a, b)); a /= 2; b /= 2; }
    const V2 = () => new THREE.Vector2(), D = this.main.depthTexture, nf = V2(), tn = V2(), L = this.look; const D0 = { tD: { value: D }, uNF: { value: nf } };
    this.mat('cloud', CLOUD, { ...D0, uCW: { value: new THREE.Matrix4() }, uTan: { value: tn }, uN3: U.uN3, uCP: new THREE.Vector3(), uSunD: { value: L.sunD }, uSunC: { value: L.sunC }, uAT: { value: L.amT }, uAB: { value: L.amB }, uHor: { value: L.hor }, uT: U.uTime, uMode: 0, uShaft: 0, uShaftR: 26, uCov: .45, uFl: 0, uCen: { value: L.center }, uSM: { value: new THREE.Matrix4() }, tS: { value: null } }, { STEPS: q === 'high' ? 54 : q === 'mid' ? 38 : 22, HS: q === 'high' ? 10 : q === 'mid' ? 8 : 5, QS: q === 'high' ? '1.' : q === 'mid' ? '1.35' : '2.1', SHAFT: q === 'low' ? 0 : q === 'mid' ? 8 : 12 }, RAY_V);
    this.mat('cblur', CBLUR, { ...D0, tC: { value: this.cl.texture }, uP: new THREE.Vector2(1 / this.cl.width, 1 / this.cl.height) });
    this.mat('ao', AO, { ...D0, uTan: { value: tn }, uP: new THREE.Vector2(2 / w, 2 / h), uR: .42, uH: h / 2 }, { AOS: q === 'high' ? 14 : 9 }); this.mat('ablur', ABLUR, { ...D0, tC: { value: this.ao.texture }, uP: new THREE.Vector2(2 / w, 2 / h) });
    this.mat('bright', BRIGHT, { tM: { value: this.main.texture }, tC: { value: this.cl2.texture }, uP: new THREE.Vector2(1 / w, 1 / h), uTh: .85, uCl: 1 }); this.mat('down', DOWN, { tC: { value: null }, uP: V2() }); this.mat('up', UP, { tC: { value: null }, tB: { value: null }, uP: V2(), uK: .8 }); this.ups.length = 0; for (let i = 0; i < this.bl.length - 1; i++) this.ups.push(this.rt(this.bl[i].width, this.bl[i].height));
    this.mat('final', FINAL, { ...D0, tM: { value: this.main.texture }, tC: { value: this.cl2.texture }, tA: { value: this.ao2.texture }, tB: { value: this.ups[0]?.texture ?? this.bl[0].texture }, uCP2: new THREE.Vector2(1 / this.cl.width, 1 / this.cl.height), uPx: new THREE.Vector2(1 / w, 1 / h), uCl: 1, uAO: 1, uBl: .5, uVig: .2, uSat: 1, uCon: .2, uT: U.uTime, uSh: { value: L.sh }, uHi: { value: L.hi } });
  }
  private ups: THREE.WebGLRenderTarget[] = [];
  private pass(k: string, to: THREE.WebGLRenderTarget | null) { this.quad.material = this.m[k]; this.r.setRenderTarget(to); this.r.render(this.sc, this.ca); }
  /** 畫出場景並合成到螢幕 */
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, o: RenderOpt = {}) {
    const r = this.r, L = this.look, M = this.m, cl = !!o.clouds && !!U.uN3.value, sh = r.shadowMap.needsUpdate; void sh; r.setRenderTarget(this.main); r.render(scene, cam); const keep = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; const nf = M.ao.uniforms.uNF.value as THREE.Vector2, tn = M.ao.uniforms.uTan.value as THREE.Vector2; nf.set(cam.near, cam.far); tn.y = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; tn.x = tn.y * cam.aspect;
    if (cl) { const u = M.cloud.uniforms, S = o.sun?.shadow; u.uCW.value.copy(cam.matrixWorld); u.uCP.value.setFromMatrixPosition(cam.matrixWorld); const ok = !!S?.map?.depthTexture; u.uShaft.value = ok ? L.shaft : 0; u.uShaftR.value = L.shaftR; u.uCov.value = L.cov; u.uFl.value = L.flash; if (ok) { u.uSM.value.copy(S!.matrix); u.tS.value = S!.map!.depthTexture; } this.pass('cloud', this.cl); this.pass('cblur', this.cl2); }
    const ao = (o.ao ?? 1) * (this.q === 'low' ? 0 : 1); if (ao) { this.pass('ao', this.ao); this.pass('ablur', this.ao2); }
    M.bright.uniforms.uTh.value = L.th; M.bright.uniforms.uCl.value = cl ? 1 : 0; this.pass('bright', this.bl[0]); for (let i = 1; i < this.bl.length; i++) { const s = this.bl[i - 1]; M.down.uniforms.tC.value = s.texture; M.down.uniforms.uP.value.set(1 / s.width, 1 / s.height); this.pass('down', this.bl[i]); } for (let i = this.bl.length - 2; i >= 0; i--) { const s = i === this.bl.length - 2 ? this.bl[i + 1] : this.ups[i + 1]; M.up.uniforms.tC.value = s.texture; M.up.uniforms.tB.value = this.bl[i].texture; M.up.uniforms.uP.value.set(.5 / s.width, .5 / s.height); this.pass('up', this.ups[i]); }
    const f = M.final.uniforms; f.uCl.value = cl ? 1 : 0; f.uAO.value = ao; f.uBl.value = L.bloom / this.bl.length * 2.2; f.uVig.value = o.vig ?? L.vig; f.uSat.value = L.sat; f.uCon.value = L.con; this.pass('final', null); r.shadowMap.needsUpdate = keep;
  }
}
