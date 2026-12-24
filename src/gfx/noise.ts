// Made by Claude — 立體雜訊：啟動時在顯示卡上算一次，供雲海、雲影、木紋、石紋與水波共用
import * as THREE from 'three';
import { U } from './toon';

const F = `varying vec2 vU; uniform float uZ;
vec3 h3(vec3 p, float f){ p = mod(p, f); vec3 q = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(q) * 43758.5453); }
float worley(vec3 u, float f){ vec3 i = floor(u * f), p = fract(u * f); float m = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z), d = o + h3(i + o, f) - p; m = min(m, dot(d, d)); } return 1. - clamp(m, 0., 1.); }
float perlin(vec3 u, float f){ vec3 i = floor(u * f), p = fract(u * f), w = p * p * p * (p * (p * 6. - 15.) + 10.); float r[8]; int k = 0; for (int z = 0; z < 2; z++) for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec3 o = vec3(x, y, z); r[k++] = dot(h3(i + o, f) * 2. - 1., p - o); } return mix(mix(mix(r[0], r[1], w.x), mix(r[2], r[3], w.x), w.y), mix(mix(r[4], r[5], w.x), mix(r[6], r[7], w.x), w.y), w.z); }
float fbm(vec3 u, float f){ return .5 + perlin(u, f) * .62 + perlin(u, f * 2.) * .31 + perlin(u, f * 4.) * .16; }
void main(){ vec3 u = vec3(vU, uZ); float w = worley(u, 4.) * .625 + worley(u, 8.) * .25 + worley(u, 16.) * .125; float p = fbm(u + .31, 4.); float pw = clamp((p - (1. - w) * .55) / (1. - (1. - w) * .55), 0., 1.);
 gl_FragColor = vec4(mix(pw, w, .45), worley(u + .5, 8.) * .62 + worley(u, 16.) * .38, clamp(fbm(u, 2.), 0., 1.), clamp(.5 + perlin(u, 16.) * .7 + perlin(u, 28.) * .5, 0., 1.)); }`;

/** 產生 64×64×64 可無縫重複的雜訊 */
export function makeNoise(r: THREE.WebGLRenderer, n = 64) {
  const rt = new THREE.WebGL3DRenderTarget(n, n, n, { depthBuffer: false }), t = rt.texture; t.format = THREE.RGBAFormat; const gl = r.getContext(); t.type = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.generateMipmaps = false;
  const m = new THREE.ShaderMaterial({ uniforms: { uZ: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: F, depthTest: false, depthWrite: false }); const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), c = new THREE.Camera(); q.frustumCulled = false; s.add(q);
  const old = r.getRenderTarget(), sh = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; for (let z = 0; z < n; z++) { m.uniforms.uZ.value = (z + .5) / n; r.setRenderTarget(rt, z); r.render(s, c); } r.setRenderTarget(old); r.shadowMap.needsUpdate = sh; q.geometry.dispose(); m.dispose(); U.uN3.value = t; U.uDet.value = 1; return rt;
}
