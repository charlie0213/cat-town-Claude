// Made by Claude — 草地筆觸：用畫布畫一張可無縫拼接的草色貼圖，貼在地面上。
// 筆觸有固定的實際大小，拉近變大、拉遠變小並自然化開；沒有立起來的草，也沒有固定在螢幕上的顆粒。
import * as THREE from 'three';
/** 一張貼圖涵蓋幾公尺 */
export const TURF_M = 5;
export function turfTexture(): THREE.Texture {
  const N = 1024, k = N / TURF_M, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!; g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, N, N);
  let s = 20261224; const R = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /** 靠近邊緣的筆觸在對側補畫，拼接處才接得上 */
  const wrap = (x: number, y: number, r: number, f: () => void) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (x + ox < -r || x + ox > N + r || y + oy < -r || y + oy > N + r) continue; g.save(); g.translate(x + ox, y + oy); f(); g.restore(); } };
  /** 一筆：根部圓胖、尖端收起的葉形色塊 */
  const dab = (a: number, l: number, w: number, bend: number) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-w * .42, 0); g.quadraticCurveTo(-w * .8 + bend * .3, -l * .5, bend, -l); g.quadraticCurveTo(w * .8 + bend * .3, -l * .5, w * .42, 0); g.quadraticCurveTo(0, w * .5, -w * .42, 0); g.fill(); g.restore(); };
  const tone = (v: number, a: number) => { const q = Math.round(v * 255); g.fillStyle = `rgba(${q},${q},${q},${a})`; };
  // 底層：大而淡的色塊
  for (let i = 0; i < 90; i++) { const x = R() * N, y = R() * N, r = (.18 + R() * .3) * k, v = R() < .5 ? .3 : .68; wrap(x, y, r, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r), b = Math.round(v * 255); q.addColorStop(0, `rgba(${b},${b},${b},.2)`); q.addColorStop(1, `rgba(${b},${b},${b},0)`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); }); }
  // 中層：一叢一叢往上展開的寬筆觸，由上往下畫，像一層層疊起來的草
  const P = Array.from({ length: 620 }, () => [R() * N, R() * N]).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of P) { const l = (.1 + R() * .07) * k, n = 3 + Math.floor(R() * 3), lean = (R() - .5) * .5, v = .5 + (R() - .5) * .3, js = Array.from({ length: n }, (_, j) => [(j - (n - 1) / 2) * .34 + lean + (R() - .5) * .14, .78 + R() * .3, (R() - .5) * .3, (R() - .5) * .07]); wrap(x, y, l * 1.6, () => { tone(.34, .2); g.beginPath(); g.ellipse(0, l * .06, l * .42, l * .16, 0, 0, 7); g.fill(); for (const [a, h, b, d] of js) { tone(v + d, .5); dab(a, l * h, l * .27, l * b * .5); } }); }
  // 上層：少量亮色筆觸
  for (let i = 0; i < 230; i++) { const x = R() * N, y = R() * N, l = (.07 + R() * .06) * k, a = (R() - .5) * .9, b = (R() - .5) * l * .3; wrap(x, y, l * 1.5, () => { tone(.78, .34); dab(a, l, l * .24, b); }); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; return t;
}
