// Made by Claude — 步態：用真人走路時髖、膝、踝的平均角度曲線推出腳的位置與骨盆高度，再讓踩地的腳等速後移，不滑步
const D = Math.PI / 180, cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
/** 一個週期（同一隻腳著地到下次著地）每 5% 的角度。屈曲與腳尖上勾為正，數值依成人自然步速的平均曲線整理 */
const HIP = [20, 19.5, 16.5, 12, 8, 4, 0, -4, -7, -10, -11.5, -10.5, -6, 2, 10, 16, 20, 22, 22, 21];
const KNEE = [4, 11, 17, 19, 17, 13, 9, 6, 5, 6.5, 12, 22, 38, 53, 62, 61, 50, 34, 16, 5];
const ANKLE = [0, -4.5, -2, 2, 4.5, 6.5, 8, 9, 9.5, 8.5, 5, -4, -15, -17, -10, -4, -1, 1, 1.5, 1];
/** 週期性的平滑內插 */
const at = (a: number[], k: number) => { const n = a.length, x = ((k % 1) + 1) % 1 * n, i = Math.floor(x), t = x - i, p = (j: number) => a[(i + j + n) % n]; return .5 * (2 * p(0) + (p(1) - p(-1)) * t + (2 * p(-1) - 5 * p(0) + 4 * p(1) - p(2)) * t * t + (3 * p(0) - p(-1) - 3 * p(1) + p(2)) * t ** 3); };
export interface GaitOpt { /** 髖、膝活動度相對真人平均 */ hip: number; knee: number; /** 骨盆放低多少，讓膝蓋落地時有緩衝 */ soft?: number; /** 腳踩在地上的時間比例 */ duty: number }
export interface Foot { y: number; z: number; pitch: number }
/** l1、l2：大腿與小腿長；hip：髖關節的高度與前後；ank、toe：腳踝與腳趾根部相對腳底中心 */
export function makeGait(l1: number, l2: number, hip: [number, number], ank: [number, number], toe: [number, number], o: GaitOpt) {
  const { duty } = o; const off = (pitch: number) => { const [py, pz] = pitch > 0 ? toe : [.05, -.5], y = ank[0] - py, z = ank[1] - pz, s = Math.sin(pitch * D), c = Math.cos(pitch * D); return [y * c - z * s + py, y * s + z * c + pz]; };
  /** 依關節角度，腳底中心相對髖關節的位置 */
  const raw = (k: number): Foot => { const h = at(HIP, k) * o.hip, n = at(KNEE, k) * o.knee, s = h - n; let p = -(s + at(ANKLE, k)); p -= 5 * Math.tanh(p / 5); /* 全掌踩平時不要有小角度的晃動 */ const f = off(p); return { y: -(l1 * Math.cos(h * D) + l2 * Math.cos(s * D)) - f[0], z: l1 * Math.sin(h * D) + l2 * Math.sin(s * D) - f[1], pitch: p }; };
  /* 骨盆高度：踩地的腳把身體撐到多高，取平均與一個週期兩次的起伏 */
  const N = 400; let m = 0, a = 0, b = 0; for (let i = 0; i < N; i++) { const u = i / N, k = [u, (u + .5) % 1].filter(x => x < duty), h = Math.max(...k.map(x => -raw(x).y)); m += h / N; a += 2 * h * Math.cos(4 * Math.PI * u) / N; b += 2 * h * Math.sin(4 * Math.PI * u) / N; }
  const height = (u: number) => m - (o.soft ?? .13) + a * Math.cos(4 * Math.PI * u) + b * Math.sin(4 * Math.PI * u);
  const z0 = raw(0).z, z1 = raw(duty).z, vs = (z1 - z0) / duty, e = 1e-3, d0 = (raw(duty + e).z - raw(duty).z) / e, d1 = (raw(1 - e).z - raw(1 - 2 * e).z) / e, w = 1 - duty; const y0 = height(duty) + raw(duty).y, y1 = height(1) + raw(1).y;
  /** u 為左腳著地起算的週期；ph 為這隻腳的相位 */
  const foot = (u: number, ph: number): Foot => { const k = (((u + ph) % 1) + 1) % 1, r = raw(k); if (k < duty) return { y: 0, z: z0 + (z1 - z0) * k / duty + hip[1], pitch: r.pitch };
    const s = (k - duty) / w, s2 = s * s, s3 = s2 * s, c = (vs - d0) * w * .7 * (s3 - 2 * s2 + s) + (vs - d1) * w * .7 * (s3 - s2); /* 擺腿時腳尖至少離地這麼高，不擦地 */ const n = Math.sin(Math.PI * s), lo = .17 * n, y = height(k) + r.y - (y0 + (y1 - y0) * ss(s)); return { y: .5 * (lo + y + Math.sqrt((lo - y) ** 2 + .012 * n * n)), z: r.z + c + hip[1], pitch: r.pitch }; };
  return { foot, /** 身體相對站直時的上下 */ rise: (u: number) => height(u) - hip[0], /** 一個週期前進的距離 */ stride: (z0 - z1) / duty };
}
