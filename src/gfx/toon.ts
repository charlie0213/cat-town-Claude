// Made by Claude — 平塗插畫風材質：兩階光影、薰衣草色陰影、同色系細線、四季與夜燈
import * as THREE from 'three';

export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uSnow: { value: 0 }, uWind: { value: 1 }, uLine: { value: 1 }, uAspect: { value: 1 }, uFocus: { value: 0 },
  uShade: { value: new THREE.Color('#b9a9cf') },
  /** 依類別換色：0 無、1 樹葉、2 草地、3 櫻花、4 楓葉、5 水 */
  uCls: { value: [new THREE.Color(1, 1, 1), new THREE.Color('#93a96b'), new THREE.Color('#a9b87c'), new THREE.Color('#f0b9c0'), new THREE.Color('#93a96b'), new THREE.Color('#9cc7cf')] },
};
export const BASES = ['#ffffff', '#93a96b', '#a9b87c', '#f0b9c0', '#c9713f', '#9cc7cf'].map(c => new THREE.Color(c));
export const CLASS_OF: Record<string, number> = { foliage: 1, grass: 2, sakura: 3, maple: 4, water: 5 };

const ramp = (() => { const n = 64, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1); const s = (a: number, b: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; const v = Math.round(255 * (s(.5, .56) * .8 + s(.84, .92) * .2)); d.set([v, v, v, 255], i * 4); } const t = new THREE.DataTexture(d, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

const VERT_HEAD = `
attribute vec4 aFx; attribute vec4 iFx; varying vec4 vFx; varying vec4 vI; varying float vUp; uniform float uTime; uniform float uWind;
`;
const VERT_BODY = `
#ifdef TOWN
  vFx = aFx; vI = iFx; vec4 wp0 = modelMatrix *
  #ifdef USE_INSTANCING
    instanceMatrix *
  #endif
    vec4(transformed, 1.0);
  float sw = aFx.y; if (sw > 0.0) { float ph = wp0.x * 1.7 + wp0.z * 1.3; transformed.x += sin(uTime * 1.6 + ph) * .035 * sw * uWind; transformed.z += sin(uTime * 2.1 + ph * 1.4 + transformed.y * 3.0) * .05 * sw * uWind; }
  transformed.x += aFx.z * iFx.y;
  vUp = objectNormal.y;
#endif
`;
const FRAG_HEAD = `
varying vec4 vFx; varying vec4 vI; varying float vUp; uniform float uNight; uniform float uSnow; uniform vec3 uCls[6]; uniform vec3 uBases[6]; uniform vec3 uShade;
float bayer(vec2 p){ vec2 q = floor(mod(p, 4.0)); float a = mod(q.x * 2.0 + q.y * 3.0, 4.0) + 4.0 * mod(q.x + q.y * 2.0, 4.0); return (a + .5) / 16.0; }
`;
const FRAG_COLOR = `
#ifdef TOWN
  if (vI.z > 0.0 && bayer(gl_FragCoord.xy) < vI.z) discard;
  int cls = int(vFx.w * 12.7 + .5); if (cls > 0) diffuseColor.rgb = diffuseColor.rgb / uBases[cls] * uCls[cls];
  float snow = uSnow * smoothstep(.45, .75, vUp) * (cls == 5 ? 0.0 : 1.0) * step(vFx.x, .01); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .95, .99), snow * .92);
#endif
`;
const FRAG_EMIS = `
#ifdef TOWN
  float hi = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), sat = (hi - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / max(hi, .01); totalEmissiveRadiance += diffuseColor.rgb * vFx.x * uNight * vI.x * mix(vec3(1.25, .72, .3), vec3(2.3, 2.0, 1.5), smoothstep(.25, .6, sat));
#endif
`;

function patch(m: THREE.Material, town: boolean) {
  if (town) m.defines = { ...(m as any).defines, TOWN: 1 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: U.uTime, uWind: U.uWind, uNight: U.uNight, uSnow: U.uSnow, uCls: U.uCls, uBases: { value: BASES }, uShade: U.uShade });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (town ? VERT_HEAD : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (town ? VERT_BODY : ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (town ? FRAG_HEAD : 'uniform vec3 uShade;')).replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FRAG_EMIS);
  };
  m.customProgramCacheKey = () => 'toon' + (town ? 'T' : 'C'); return m;
}
const mats = new Map<string, THREE.Material>();
/** 角色用平塗材質 */
export function charMat(kind = 'cat'): THREE.Material {
  const k = 'c:' + kind; let m = mats.get(k); if (m) return m; const o: THREE.MeshToonMaterialParameters = { vertexColors: true, gradientMap: ramp };
  if (kind === 'glass') Object.assign(o, { transparent: true, opacity: .62, depthWrite: true, emissive: new THREE.Color('#6d8fb0'), emissiveIntensity: .35 }); if (kind === 'glow') Object.assign(o, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: .0 }); if (kind === 'gold') Object.assign(o, { emissive: new THREE.Color('#a8660c'), emissiveIntensity: .22 });
  m = kind === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : patch(new THREE.MeshToonMaterial(o), false); mats.set(k, m); return m;
}
/** 小鎮物件用平塗材質（含四季換色、積雪、夜燈、布簾擺動） */
export function townMat(kind: 'solid' | 'water' | 'glass' = 'solid'): THREE.Material {
  const k = 't:' + kind; let m = mats.get(k); if (m) return m; const o: THREE.MeshToonMaterialParameters = { vertexColors: true, gradientMap: ramp }; if (kind !== 'solid') Object.assign(o, { transparent: true, opacity: kind === 'water' ? .86 : .5, depthWrite: kind === 'water' });
  m = patch(new THREE.MeshToonMaterial(o), true); mats.set(k, m); return m;
}
/** 反向外殼描線：顏色為原色加深，寬度隨距離保持細緻 */
export function lineMat(town = false): THREE.Material {
  const k = 'line' + town; let m = mats.get(k); if (m) return m; const b = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); if (town) b.defines = { TOWN: 1 } as any;
  b.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: U.uTime, uWind: U.uWind, uLine: U.uLine, uNight: U.uNight, uSnow: U.uSnow, uCls: U.uCls, uBases: { value: BASES }, uShade: U.uShade });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLine;\n' + (town ? VERT_HEAD : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (town ? VERT_BODY.replace('objectNormal.y', 'normal.y') : '')).replace('#include <project_vertex>', `
      vec4 mvPosition = vec4(transformed, 1.0); vec3 nn = normal;
      #ifdef USE_SKINNING
        nn = (bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix * vec4(nn, 0.0)).xyz;
      #endif
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition; nn = mat3(instanceMatrix) * nn;
      #endif
      mvPosition = modelViewMatrix * mvPosition; vec3 vn = normalize((modelViewMatrix * vec4(nn, 0.0)).xyz); mvPosition.xyz += vn * uLine * clamp(-mvPosition.z * projectionMatrix[1][1] * .0009 / max(projectionMatrix[1][1], .001) * 1.35, .0009, .02); gl_Position = projectionMatrix * mvPosition;`);
    if (!sh.vertexShader.includes('#include <skinbase_vertex>')) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <skinbase_vertex>\n#include <begin_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (town ? FRAG_HEAD : '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR + '\ndiffuseColor.rgb = diffuseColor.rgb * diffuseColor.rgb * .42 + diffuseColor.rgb * vec3(.2, .12, .13);');
  }; b.customProgramCacheKey = () => 'line' + town; mats.set(k, b); return b;
}
export function setLeafColors(c: { leaf: string; grass: string; sakura: string; maple: string; water: string }, t = 1) { const v = U.uCls.value; ([c.leaf, c.grass, c.sakura, c.maple, c.water]).forEach((h, i) => v[i + 1].lerp(new THREE.Color(h), t)); }
