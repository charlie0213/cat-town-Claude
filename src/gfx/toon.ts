// Made by Claude — 插畫風材質：柔和明暗交界、暖光冷影、透光樹葉、瓦片與水面反光、燈籠照亮周圍、四季與夜燈
import * as THREE from 'three';
import { ver } from './ver'; import { TURF_M } from './turf';
const T = (1 / TURF_M).toFixed(4);

const black = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t.needsUpdate = true; return t; })();
export const U = {
  uTime: { value: 0 }, /** 臉部寫進 alpha 的值：後製用來避開環境遮蔽，直接輸出圖片時設 1 */ uFaceA: { value: .1 }, uNight: { value: 0 }, uSnow: { value: 0 }, uWind: { value: 1 }, uLine: { value: 1 },
  /** 立體雜訊與細節強度（未產生雜訊時為 0，外觀退回單色） */
  uN3: { value: null as THREE.Texture | null }, uDet: { value: 0 }, /** 草地筆觸貼圖 */ uTurf: { value: black as THREE.Texture },
  /** 日光方向、天頂與地平線顏色、地面反光：供反射與輪廓光使用 */
  uSunD: { value: new THREE.Vector3(.4, .8, .5) }, uSkyU: { value: new THREE.Color('#a9c4e6') }, uSkyH: { value: new THREE.Color('#fbe0e6') }, uGndC: { value: new THREE.Color('#b9a58f') },
  /** 雲影：位移 xy、尺度、深淺 */
  uClS: { value: new THREE.Vector4(0, 0, .02, 0) }, /** 春、夏、秋、冬各佔多少 */ uSeas: { value: new THREE.Vector4(1, 0, 0, 0) }, uWet: { value: 0 },
  /** 燈光圖：由上往下看的燈火方向與強度 */
  uLampT: { value: black as THREE.Texture }, uLampB: { value: new THREE.Vector4(0, 0, 1, 1) }, uLampK: { value: 0 }, /** 燈光顏色；室內白天會混入窗光 */ uLampC: { value: new THREE.Color(1, .6, .28) }, /** 紙窗透進來的日光 */ uPane: { value: new THREE.Color(0, 0, 0) }, /** 屋裡牆面與地板互相反射的柔光 */ uFill: { value: new THREE.Color(0, 0, 0) },
  /** 依類別換色：0 無、1 樹葉、2 草地、3 櫻花、4 楓葉、5 水 */
  uCls: { value: [new THREE.Color(1, 1, 1), new THREE.Color('#93a96b'), new THREE.Color('#a9b87c'), new THREE.Color('#f0b9c0'), new THREE.Color('#93a96b'), new THREE.Color('#9cc7cf'), new THREE.Color('#a9bd6a')] },
};
export const BASES = ['#ffffff', '#93a96b', '#a9b87c', '#f0b9c0', '#c9713f', '#9cc7cf', '#e8c14a'].map(c => new THREE.Color(c));
export const CLASS_OF: Record<string, number> = { foliage: 1, grass: 2, sakura: 3, maple: 4, water: 5, ginkgo: 6 };
/** 表面種類，寫在頂點顏色的透明值裡（255 代表一般表面） */
export const SURF = { wood: 1, plaster: 2, stone: 3, roof: 4, ground: 5, gold: 6, cloth: 7, skin: 8, hair: 9, fur: 10, silk: 11, /** 榻榻米：草紋沿 x 或沿 z */ matx: 12, matz: 13, /** 鐵鍋、水槽等金屬 */ metal: 14, /** 浮島與岩山：遠看也有岩紋與石縫 */ rock: 15 } as const;

const VERT_HEAD = `
attribute vec4 aFx; attribute vec4 iFx; varying vec4 vFx; varying vec4 vI; varying vec3 vLP; varying vec3 vLN; uniform float uTime; uniform float uWind;
`;
const VERT_BODY = `
#ifdef TOWN
  vFx = aFx; vI = iFx; vLP = position; vLN = OBJN; vec4 wp0 = modelMatrix *
  #ifdef USE_INSTANCING
    instanceMatrix *
  #endif
    vec4(transformed, 1.0);
  float sw = aFx.y; if (sw > 0.0) { float ph = wp0.x * 1.7 + wp0.z * 1.3; transformed.x += sin(uTime * 1.6 + ph) * .035 * sw * uWind; transformed.z += sin(uTime * 2.1 + ph * 1.4 + transformed.y * 3.0) * .05 * sw * uWind; }
  transformed.x += aFx.z * iFx.y;
#endif
`;
const VERT_WP = `
#ifdef USE_INSTANCING
  vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
`;
const FRAG_COMMON = `
varying vec3 vWP; uniform vec4 uSeas; uniform float uNight, uSnow, uDet, uTime, uWet, uLampK; uniform highp sampler3D uN3; uniform vec3 uSunD, uSkyU, uSkyH, uGndC, uFill; uniform vec4 uClS, uLampB; uniform sampler2D uLampT, uTurf; uniform vec3 uLampC;
float gGloss = 0., gPow = 24., gTrans = 0., gCloud = 1.; int gS = 0; vec3 gB = vec3(0.); vec3 gSpec = vec3(0.), gF0 = vec3(0.); float gFres = 0.;
`;
const FRAG_HEAD = `
varying vec4 vFx; varying vec4 vI; varying vec3 vLP; varying vec3 vLN; uniform vec3 uCls[7]; uniform vec3 uBases[7]; uniform vec3 uPane;
#ifdef LIT
/* 自己指定模糊層級，顯示卡才能真的跳過不是岩石的像素 */ vec4 t3(vec3 p, float w){ return textureLod(uN3, p, max(0., log2(max(w, 1e-6) * float(textureSize(uN3, 0).x)))); }
vec3 grdL(vec3 s, int ch, float amp, float w){ vec3 p = vWP * s; const float e = .012; vec4 o = t3(p, w), a = t3(p + vec3(e, 0., 0.), w), b = t3(p + vec3(0., e, 0.), w), c = t3(p + vec3(0., 0., e), w); return ((ch == 3 ? vec3(a.a, b.a, c.a) : vec3(a.g, b.g, c.g)) - (ch == 3 ? o.a : o.g)) / e * s * amp; }
vec3 grd(vec3 s, float f0, int ch, float amp){ vec3 p = vWP * s; const float e = .012; vec4 a = texture(uN3, p + vec3(e, 0., 0.)), b = texture(uN3, p + vec3(0., e, 0.)), c = texture(uN3, p + vec3(0., 0., e)); vec3 v = ch == 3 ? vec3(a.a, b.a, c.a) : vec3(a.g, b.g, c.g); return (v - f0) / e * s * amp; }
#endif
float hs(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
/** 散在地上的花瓣或落葉：固定在世界位置，遠看時化成平均的顏色 */
vec4 litter(vec2 g, float k, float den, float sz){ vec2 q = g * k, id = floor(q), f = fract(q) - .5; float px = max(fwidth(q.x), fwidth(q.y)), r = hs(id), on = step(r, den); vec2 o = vec2(hs(id + 7.3), hs(id + 19.1)) * .5 - .25; float a = hs(id + 41.7) * 6.283; vec2 p = mat2(cos(a), sin(a), -sin(a), cos(a)) * (f - o); float d = length(p * vec2(1., 1.75)) - sz, fd = smoothstep(.22, .6, px); return vec4(mix(on * (1. - smoothstep(-px, px, d)), den * sz * sz * 1.8, fd), hs(id + 3.7), r, fd); }
float bayer(vec2 p){ vec2 q = floor(mod(p, 4.0)); float a = mod(q.x * 2.0 + q.y * 3.0, 4.0) + 4.0 * mod(q.x + q.y * 2.0, 4.0); return (a + .5) / 16.0; }
`;
/** 顏色：四季、積雪與材質細節 */
const FRAG_COLOR = `
#ifdef TOWN
  #ifdef FADE
  if (vI.z > 0.0 && bayer(gl_FragCoord.xy) < vI.z) discard;
  #endif
  int cls = int(vFx.w * 12.7 + .5); if (cls > 0) diffuseColor.rgb = diffuseColor.rgb / uBases[cls] * uCls[cls];
  #ifdef LIT
    gS = vColor.a > .5 ? 0 : int(vColor.a * 255. + .5); float px = max(length(dFdx(vLP)), length(dFdy(vLP))), near = uDet * (1. - smoothstep(.012, .06, px)), midd = uDet * (1. - smoothstep(.05, .3, px)); vec3 aln = abs(vLN);
    if (gS == 1) { vec3 q = aln.y > .7 ? vec3(vLP.x * .9, vLP.y * 5., vLP.z * 7.) : vec3(vLP.x * 6., vLP.y * .8, vLP.z * 6.); vec4 a = texture(uN3, q * .42), b = texture(uN3, q * 1.7 + .3); float g = a.b * .65 + b.a * .35; diffuseColor.rgb *= 1. + (g - .5) * .55 * midd; if (near > .02) { vec3 s = aln.y > .7 ? vec3(1.1, 1., 9.) : vec3(8., .9, 8.); gB = grd(s, texture(uN3, vWP * s).a, 3, .0045 * near); } gGloss = .06; gPow = 18.; }
    else if (gS == 2) { vec4 a = texture(uN3, vLP * .55), b = texture(uN3, vLP * 3.1); diffuseColor.rgb *= 1. + ((a.b - .5) * .16 + (b.a - .5) * .06) * midd; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.86, .8, .74), smoothstep(.35, .0, vLP.y) * .35 * uDet); if (near > .02) gB = grd(vec3(2.7), texture(uN3, vWP * 2.7).a, 3, .006 * near * (1. - .7 * vI.w)); }
    else if (gS == 3) { vec4 a = texture(uN3, vLP * 1.1), b = texture(uN3, vLP * 4.7 + .2); float m = a.b * .6 + a.g * .4; diffuseColor.rgb *= 1. + ((m - .5) * .4 + (b.a - .5) * .2) * midd; float moss = smoothstep(.55, .8, a.b) * smoothstep(.2, .8, vLN.y) * .4 * midd; diffuseColor.rgb = mix(diffuseColor.rgb, uCls[1] * .55, moss); if (near > .02) gB = grd(vec3(2.1), texture(uN3, vWP * 2.1).g, 1, .018 * near) + grd(vec3(5.3), texture(uN3, vWP * 5.3).a, 3, .004 * near); gGloss = .05; }
    else if (gS == 15 && px < .5 && uDet > .01) { float fr = uDet * (1. - smoothstep(.14, .5, px)); vec4 a = t3(vLP * vec3(.34, .15, .34), px * .34), b = t3(vLP * vec3(1.25, .5, 1.25) + .37, px * 1.25); float st = t3(vec3(vLP.x * .13, vLP.y * .9 + a.b * .4, vLP.z * .13), px * .9).b, cr = (1. - smoothstep(0., .03 + px * .4, abs(a.g - .56))) * smoothstep(.35, .6, b.b); diffuseColor.rgb *= 1. + ((b.b - .5) * .42 + (st - .5) * .34 + (b.a - .5) * .2) * fr - cr * .3 * fr; if (px < .1) gB = grdL(vec3(1.1, .75, 1.1), 1, .03 * (1. - smoothstep(.04, .1, px)) * uDet, px * 1.1); if (near > .02) gB += grdL(vec3(5.3), 3, .004 * near, px * 5.3); gGloss = .04; }
    else if (gS == 4) { vec4 a = texture(uN3, vLP * 1.6), b = texture(uN3, vLP * vec3(2.2, 6., 2.2) + .4); diffuseColor.rgb *= 1. + ((a.b - .5) * .26 + (b.a - .5) * .14) * midd; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.02, 1.06, .9), smoothstep(.56, .78, a.b) * .35); gGloss = .26 * (.6 + a.g * .6); gPow = 30.; gFres = .26; }
    else if (gS == 5) { } // 地面沒有細紋，只有下面的大片深淺
    else if (gS == 6) { gGloss = 1.1; gPow = 34.; gFres = .7; gF0 = diffuseColor.rgb; }
    else if (gS == 7) { float wv = sin(vLP.y * 520.) * sin((vLP.x + vLP.z) * 520.); diffuseColor.rgb *= 1. + (wv * .05 + (texture(uN3, vLP * 2.).b - .5) * .12) * near; gTrans = .35; }
    else if (gS == 14) { gGloss = .55; gPow = 40.; gFres = .22; diffuseColor.rgb *= 1. + (texture(uN3, vLP * vec3(1.2, 9., 1.2)).a - .5) * .1 * midd; }
    else if (gS == 12 || gS == 13) { float q = gS == 12 ? vLP.z : vLP.x, l = gS == 12 ? vLP.x : vLP.z, pw = max(fwidth(q), 1e-5), d = abs(fract(q / .026) - .5) * .026, ln = (1. - smoothstep(.0014, .0014 + pw, .013 - d)) * min(1., .0042 / pw); float st = texture(uN3, vec3(l * .9, q * 34., .4)).a * .6 + texture(uN3, vec3(l * 3.1, q * 13., .7)).b * .4, wv = sin(q * 1450.) * (1. - smoothstep(.0005, .0022, pw)); diffuseColor.rgb *= 1. + (st - .5) * .26 * midd + wv * .05 - ln * .2 * step(.5, vLN.y); gGloss = .1; gPow = 14.; }
    if (cls == 2 || gS == 5) { vec2 g = vWP.xz; vec4 a = texture(uN3, vec3(g * .035, .2)), b = texture(uN3, vec3(mat2(.8, .6, -.6, .8) * g * .083, .7)); float m = a.b * .65 + b.b * .35; diffuseColor.rgb *= mix(vec3(1.), cls == 2 ? mix(vec3(.74, .85, .76), vec3(1.08, 1.04, .9), smoothstep(.3, .7, m)) : vec3(mix(.86, 1.07, smoothstep(.3, .7, m))), uDet * (1. - uSnow * .7));
      /* 草的筆觸：依世界位置貼在地面，兩份錯開混合，看不出重複 */
      if (cls == 2 && vLN.y > .5) { float t = mix(texture(uTurf, g * ${T}).r, texture(uTurf, mat2(.985, .174, -.174, .985) * g * ${T} * .87 + .37).r, smoothstep(.42, .58, b.b)) - .5; diffuseColor.rgb *= 1. + t * uDet * (1. - uSnow) * vec3(.92, .74, .6); }
      if (cls == 2 && vLN.y > .5 && uDet > .1) { float pt = smoothstep(.46, .74, texture(uN3, vec3(g * .055, .85)).b); vec3 q = diffuseColor.rgb;
        if (uSeas.x > .02) { vec4 l = litter(g, 7., .02 + .38 * pt, .27), l2 = litter(g + 3.7, 11., .015 + .3 * pt, .27); q = mix(q, mix(vec3(.93, .5, .6), vec3(1., .76, .82), l.y), max(l.x, l2.x) * uSeas.x * .9); }
        if (uSeas.y > .02) { vec4 l = litter(g, 5., .06 + .2 * pt, .2); q = mix(q, l.y > .55 ? vec3(1., .97, .9) : l.y > .25 ? vec3(1., .8, .22) : vec3(.62, .66, 1.), l.x * uSeas.y); }
        if (uSeas.z > .02) { vec4 l = litter(g, 5.4, .06 + .62 * pt, .34), l2 = litter(g + 5.1, 8.3, .04 + .5 * pt, .32); float h = l.x > l2.x ? l.y : l2.y; q = mix(q, h > .66 ? vec3(.86, .5, .07) : h > .33 ? vec3(.7, .15, .05) : vec3(.78, .28, .06), max(l.x, l2.x) * uSeas.z * .92); }
        diffuseColor.rgb = q; }
      gTrans = cls == 2 ? .12 : 0.; }
    if (cls == 5 && abs(vLN.y) < .55) { float u = vWP.x * .8 + vWP.z * .8, a = texture(uN3, vec3(u * .9, vWP.y * .1 + uTime * .16, .3)).a, b = texture(uN3, vec3(u * 2.3, vWP.y * .22 + uTime * .3, .7)).a; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .95, .98), smoothstep(.5, .62, a * .55 + b * .45) * .8); }
    if (cls == 1 || cls == 3 || cls == 4 || cls == 6) { gTrans = .85; float v = texture(uN3, vWP * .55).b; diffuseColor.rgb *= 1. + (v - .5) * .5 * uDet; gGloss = .06; gPow = 14.; }
  #endif
  float snow = uSnow * smoothstep(.45, .75, vLN.y) * (cls == 5 ? 0.0 : 1.0) * step(vFx.x, .01) * (1. - vI.w); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .95, .99), snow * .92);
  #ifdef LIT
    if (snow > .3) { gS = 0; gGloss = .12; gPow = 40.; gTrans = 0.; }
  #endif
#elif defined(LIT)
  gS = vColor.a > .5 ? 0 : int(vColor.a * 255. + .5); if (gS > 0) diffuseColor.a /= vColor.a;
  if (gS == 8) { gGloss = .1; gPow = 22.; gFres = .05; } else if (gS == 9) { gGloss = .5; gPow = 46.; } else if (gS == 10) { float f = texture(uN3, vWP * 9.).a; diffuseColor.rgb *= 1. + (f - .5) * .1 * uDet; } else if (gS == 11) { gGloss = .16; gPow = 12.; gFres = .06; } else if (gS == 6) { gGloss = 1.; gPow = 36.; gFres = .6; gF0 = diffuseColor.rgb; }
#endif
`;
/** 法線：依細節高低做出凹凸；水面有細波 */
const FRAG_NORMAL = `
#if defined(TOWN)
  if (cls == 5) { vec2 w = vWP.xz; float t = uTime; vec4 a = texture(uN3, vec3(w * .55 + t * vec2(.03, .02), t * .045)), b = texture(uN3, vec3(w * 1.35 - t * vec2(.04, .015), t * .07 + .5)); vec3 wn = normalize(vec3((a.b - .5) * .5 + (b.b - .5) * .35, 1., (a.g - .62) * .35 + (b.a - .5) * .16)); if (vLN.y > .6) normal = normalize((viewMatrix * vec4(wn, 0.)).xyz); gGloss = 1.6; gPow = 160.; gFres = .75; gF0 = vec3(.03); }
  if (uWet > .02 && vI.w < .5 && vLN.y > .8 && cls != 5) { float pd = smoothstep(.5, .62, texture(uN3, vec3(vWP.xz * .16, .4)).b) * uWet; diffuseColor.rgb *= mix(1., .62, uWet * .7); gGloss = mix(gGloss, 1.1, pd); gPow = mix(gPow, 120., pd); gFres = mix(gFres + uWet * .12, .7, pd); normal = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, pd)); }
  if (dot(gB, gB) > 0.) { vec3 g = (viewMatrix * vec4(gB, 0.)).xyz; g -= normal * dot(g, normal); g *= min(1., .8 / (length(g) + 1e-4)); normal = normalize(normal - g); }
#endif
  gCloud = uClS.w > .001 ? 1. - uClS.w * smoothstep(.44, .62, texture(uN3, vec3((vWP.xz + uSunD.xz / max(uSunD.y, .3) * (24. - vWP.y)) * uClS.z + uClS.xy, .11)).b) : 1.;
`;
const FRAG_EMIS = `
#ifdef TOWN
  if (vI.w > .5) totalEmissiveRadiance += diffuseColor.rgb * vFx.x * uPane * (1. - vI.x);
  float hi = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), sat = (hi - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / max(hi, .01); totalEmissiveRadiance += diffuseColor.rgb * vFx.x * uNight * vI.x * mix(vec3(1.75, .98, .42), vec3(2.3, 2.5, 1.25), smoothstep(.25, .6, sat)) * (vFx.x > 0. ? .82 + .36 * clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.) : 1.);
#endif
`;
/** 日光：柔和交界帶一點暖色，樹葉與布會透光，光滑表面有亮點 */
const LIGHTS = `
varying vec3 vViewPosition; struct ToonMaterial { vec3 diffuseColor; };
void RE_Direct_Toon(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight) {
  vec3 L = directLight.direction, V = geometryViewDir, C = directLight.color * gCloud; float nl = dot(geometryNormal, L); vec3 r;
  if (gS == 8) r = pow(vec3(mix(smoothstep(-.3, .8, nl), smoothstep(-.06, .3, nl), .35)), vec3(.6, 1.02, 1.22)); else { float v = mix(smoothstep(-.1, .85, nl), smoothstep(.0, .24, nl), .4); r = pow(vec3(v), vec3(.8, 1., 1.1)); }
  reflectedLight.directDiffuse += r * C * BRDF_Lambert(material.diffuseColor);
  if (gTrans > 0.) reflectedLight.directDiffuse += C * BRDF_Lambert(material.diffuseColor) * vec3(1.15, 1.05, .62) * gTrans * (max(-nl, 0.) * .55 + pow(max(dot(-V, L), 0.), 3.) * .8);
  vec3 H = normalize(L + V);
  if (gS == 9) { vec3 dn = (viewMatrix * vec4(0., -1., 0., 0.)).xyz, T = normalize(dn - geometryNormal * dot(dn, geometryNormal) + 1e-4); float th = dot(T, normalize(H + geometryNormal * .25)), a = pow(sqrt(max(0., 1. - th * th)), 70.), b = pow(sqrt(max(0., 1. - pow(th + .12, 2.))), 24.); vec3 hc = material.diffuseColor; gSpec += C * (a * .1 * (hc * 2.6 + .12) + b * .09 * hc * 2.2) * smoothstep(-.1, .4, nl); }
  else if (gGloss > 0.) gSpec += C * pow(max(dot(geometryNormal, H), 0.), gPow) * (gPow + 8.) * .0133 * gGloss * smoothstep(0., .2, nl) * mix(vec3(1.), gF0 * 3., step(.3, gF0.r));
}
void RE_IndirectDiffuse_Toon(const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight) { reflectedLight.indirectDiffuse += irradiance * (gS == 8 ? vec3(1.2, 1.03, .96) : vec3(1.)) * BRDF_Lambert(material.diffuseColor); }
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;
/** 環境光之後：燈籠照明、天空反射、輪廓光 */
const AFTER = `
  { vec3 wN = normalize((vec4(normal, 0.) * viewMatrix).xyz), wV = normalize((vec4(normalize(vViewPosition), 0.) * viewMatrix).xyz); float nv = max(dot(wN, wV), 0.), fr = pow(1. - nv, 4.);
    if (uLampK > .01) { vec4 l = texture2D(uLampT, (vWP.xz - uLampB.xy) * uLampB.zw); if (l.a > .002) { vec3 d = vec3(l.r / l.a, l.b / l.a - vWP.y, l.g / l.a); float dd = length(d) + .05, nl = clamp(dot(wN, d / dd) * .72 + .28, 0., 1.); if (gTrans > .5) nl = max(nl, .45); vec3 lc = uLampC * l.a * nl * uLampK / (1. + d.y * d.y * .22); reflectedLight.indirectDiffuse += lc * diffuseColor.rgb; if (gGloss > .2) totalEmissiveRadiance += lc * pow(max(dot(reflect(-wV, wN), d / dd), 0.), 24.) * min(gGloss, 1.) * .5; } }
    #ifdef TOWN
      reflectedLight.indirectDiffuse += uFill * vI.w * diffuseColor.rgb * (1. - .14 * wN.y + .1 * wN.x);
    #else
      reflectedLight.indirectDiffuse += uFill * diffuseColor.rgb * (.86 + .2 * wN.y);
    #endif
    if (gFres > 0.) { vec3 R = reflect(-wV, wN); vec3 sk = R.y > 0. ? mix(uSkyH, uSkyU, smoothstep(0., .6, R.y)) : mix(uSkyH, uGndC, smoothstep(0., -.3, R.y)) * .7; float F = clamp(max(gF0.r, .04) + fr, 0., 1.); totalEmissiveRadiance += sk * F * gFres * (gF0.r > .1 ? gF0 * 1.4 : vec3(1.));
      #if defined(TOWN) && !defined(OPAQUE)
        diffuseColor.a = mix(diffuseColor.a, 1., fr * .8);
      #endif
    }
    #ifndef TOWN
      totalEmissiveRadiance += mix(uGndC * .4, uSkyU, clamp(wN.y * .6 + .5, 0., 1.)) * diffuseColor.rgb * fr * (gS == 8 ? .5 : 1.1);
    #endif
    totalEmissiveRadiance += gSpec; }
`;

function patch(m: THREE.Material, town: boolean, fade = false) {
  m.defines = { ...(m as any).defines, LIT: 1, ...(town ? { TOWN: 1 } : {}), ...(fade ? { FADE: 1 } : {}) };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uBases: { value: BASES } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + (town ? VERT_HEAD : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (town ? VERT_BODY.replace('OBJN', 'objectNormal') : '')).replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_WP);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFaceA;\n' + FRAG_COMMON + (town ? FRAG_HEAD : '')).replace('#include <opaque_fragment>', '#include <opaque_fragment>\n#ifdef FACE\n gl_FragColor.a = uFaceA;\n#endif').replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FRAG_NORMAL).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FRAG_EMIS).replace('#include <lights_toon_pars_fragment>', LIGHTS).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + AFTER);
  };
  m.customProgramCacheKey = () => 'lit' + (town ? 'T' : 'C') + (fade ? 'f' : ''); return m;
}
const mats = new Map<string, THREE.Material>();
/** 人物貼圖：臉、身體、五官、髮絲。皮膚與頭髮是中性色，實際顏色由頂點顏色決定 */
const TEX = ['face', 'body', 'feat', 'hair'] as const; const tex = new Map<string, THREE.Texture>(); let texP: Promise<void> | null = null;
export const charTex = () => texP ??= Promise.all(TEX.map(async n => { const go = (k: number): Promise<THREE.Texture> => new THREE.TextureLoader().loadAsync(((import.meta as any).env?.BASE_URL ?? '/') + ver(`models/humans/tex-${n}-Claude.webp`)).catch(e => k ? new Promise<void>(r => setTimeout(r, 900)).then(() => go(k - 1)) : Promise.reject(e)); const t = await go(3); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tex.set(n, t); })).then(() => { }, e => { texP = null; throw e; });
/** 貼圖本身的平均亮度，染色時除回去 */
const HAIR_K = .62, SKIN_K = .84;
/** 角色用材質 */
export function charMat(kind = 'cat'): THREE.Material {
  const k = 'c:' + kind; let m = mats.get(k); if (m) return m; const o: THREE.MeshToonMaterialParameters = { vertexColors: true };
  if (kind === 'skinb' || kind === 'skinf') Object.assign(o, { map: tex.get(kind === 'skinf' ? 'face' : 'body'), color: new THREE.Color().setScalar(1 / SKIN_K) }); if (kind === 'hair') Object.assign(o, { map: tex.get('hair'), color: new THREE.Color().setScalar(1 / HAIR_K), alphaTest: .42, side: THREE.FrontSide }); if (kind === 'feat') Object.assign(o, { map: tex.get('feat'), transparent: true, alphaTest: .03 });
  if (kind === 'glass') Object.assign(o, { transparent: true, opacity: .62, depthWrite: true, emissive: new THREE.Color('#6d8fb0'), emissiveIntensity: .35 }); if (kind === 'glow') Object.assign(o, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: .0 }); if (kind === 'gold') Object.assign(o, { emissive: new THREE.Color('#a8660c'), emissiveIntensity: .22 });
  m = kind === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : patch(new THREE.MeshToonMaterial(o), false); if (kind === 'skinf') m.defines!.FACE = 1; mats.set(k, m); return m;
}
/** 小鎮物件用材質（含四季換色、積雪、夜燈、布簾擺動） */
export function townMat(kind: 'solid' | 'water' | 'glass' = 'solid', fade = false): THREE.Material {
  const k = 't:' + kind + (fade ? 'f' : ''); let m = mats.get(k); if (m) return m; const o: THREE.MeshToonMaterialParameters = { vertexColors: true }; if (kind !== 'solid') Object.assign(o, { transparent: true, opacity: kind === 'water' ? .84 : .5, depthWrite: kind === 'water' });
  m = patch(new THREE.MeshToonMaterial(o), true, fade); mats.set(k, m); return m;
}
/** 反向外殼描線：顏色為原色加深，寬度隨距離保持細緻 */
export function lineMat(town = false, fade = false): THREE.Material {
  const k = 'line' + town + fade; let m = mats.get(k); if (m) return m; const b = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); if (town) b.defines = { TOWN: 1, ...(fade ? { FADE: 1 } : {}) } as any;
  b.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uBases: { value: BASES } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLine;\n' + (town ? VERT_HEAD : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (town ? VERT_BODY.replace('OBJN', 'normal') : '')).replace('#include <project_vertex>', `
      vec4 mvPosition = vec4(transformed, 1.0); vec3 nn = normal;
      #ifdef USE_SKINNING
        nn = (bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix * vec4(nn, 0.0)).xyz;
      #endif
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition; nn = mat3(instanceMatrix) * nn;
      #endif
      mvPosition = modelViewMatrix * mvPosition; vec3 vn = normalize((modelViewMatrix * vec4(nn, 0.0)).xyz); mvPosition.xyz += vn * uLine * clamp(-mvPosition.z * projectionMatrix[1][1] * .0009 / max(projectionMatrix[1][1], .001) * 1.05, .0007, .016); gl_Position = projectionMatrix * mvPosition;`);
    if (!sh.vertexShader.includes('#include <skinbase_vertex>')) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <skinbase_vertex>\n#include <begin_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight, uSnow, uDet;\n' + (town ? FRAG_HEAD : '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR + '\ndiffuseColor.rgb = (diffuseColor.rgb * diffuseColor.rgb * .36 + diffuseColor.rgb * vec3(.17, .1, .11)) * mix(1., .5, uNight);');
  }; b.customProgramCacheKey = () => k; mats.set(k, b); return b;
}
export function setLeafColors(c: { leaf: string; grass: string; sakura: string; maple: string; water: string; ginkgo: string }, t = 1) { const v = U.uCls.value; ([c.leaf, c.grass, c.sakura, c.maple, c.water, c.ginkgo]).forEach((h, i) => v[i + 1].lerp(new THREE.Color(h), t)); }
