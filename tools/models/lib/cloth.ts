// Made by Claude — 布料模擬：把衣服表面當成一張有彈性的布，靠重力、餘布與身體碰撞自然壓出皺褶
import { F, Surf, grad } from './sdf';
import { V3 } from './geo';

export interface DrapeO {
  /** 可動程度 0–1（0 固定在原位，例如領口、腰帶下） */ free: (x: number, y: number, z: number) => number;
  /** 餘布比例：依邊的方向與位置決定拉長多少，造成皺褶 */ slack: (x: number, y: number, z: number, d: V3) => number;
  /** 布不能穿過的內層 */ inner: F;
  /** 離原始形狀最遠的距離 */ max: (x: number, y: number, z: number) => number;
  g?: number; steps?: number; iter?: number; bend?: number; seed?: number;
}
/** 回傳模擬後的位置與法線；頂點順序不變 */
export function drape(s: Surf, o: DrapeO): { p: Float64Array; n: Float64Array } {
  const n = s.p.length / 3, P = new Float64Array(s.p), R = new Float64Array(s.p), Q = new Float64Array(s.p), free = new Float64Array(n), mx = new Float64Array(n); const nb: Set<number>[] = Array.from({ length: n }, () => new Set()); const E: number[] = [], L: number[] = [];
  for (let k = 0; k < n; k++) { free[k] = o.free(R[k * 3], R[k * 3 + 1], R[k * 3 + 2]); mx[k] = o.max(R[k * 3], R[k * 3 + 1], R[k * 3 + 2]); } const seen = new Set<number>(); const len = (a: number, b: number) => Math.hypot(R[a * 3] - R[b * 3], R[a * 3 + 1] - R[b * 3 + 1], R[a * 3 + 2] - R[b * 3 + 2]);
  for (let t = 0; t < s.t.length; t += 3) for (const [a, b] of [[s.t[t], s.t[t + 1]], [s.t[t + 1], s.t[t + 2]], [s.t[t + 2], s.t[t]]]) { const k = Math.min(a, b) * 1048576 + Math.max(a, b); if (seen.has(k)) continue; seen.add(k); nb[a].add(b); nb[b].add(a); const l = len(a, b) || 1e-6; const d: V3 = [Math.abs(R[a * 3] - R[b * 3]) / l, Math.abs(R[a * 3 + 1] - R[b * 3 + 1]) / l, Math.abs(R[a * 3 + 2] - R[b * 3 + 2]) / l]; const m = [0, 1, 2].map(i => (R[a * 3 + i] + R[b * 3 + i]) / 2); const f = Math.min(1, (free[a] + free[b]) / 1.2); E.push(a, b); L.push(l * (1 + o.slack(m[0], m[1], m[2], d) * f)); }
  // 起始擾動：低頻，讓皺褶有自然的起點
  const sd = o.seed ?? 0; for (let k = 0; k < n; k++) { const x = R[k * 3], y = R[k * 3 + 1], z = R[k * 3 + 2], w = .014 * free[k]; const a = Math.sin(x * 5.1 + y * 2.3 + sd) + Math.sin(z * 6.3 - y * 3.1 + sd * 2) + Math.sin(y * 7.7 + x * 2.9 - z * 3.7 + sd * 3); for (let i = 0; i < 3; i++) P[k * 3 + i] += s.n[k * 3 + i] * a * w; Q[k * 3] = P[k * 3]; Q[k * 3 + 1] = P[k * 3 + 1]; Q[k * 3 + 2] = P[k * 3 + 2]; }
  const NB = nb.map(x => [...x]), steps = o.steps ?? 110, iter = o.iter ?? 6, g = o.g ?? .0011, bend = o.bend ?? .16, D = new Float64Array(n * 3);
  for (let st = 0; st < steps; st++) {
    const damp = st < steps * .7 ? .93 : .8; for (let k = 0; k < n; k++) { if (!free[k]) continue; for (let i = 0; i < 3; i++) { const j = k * 3 + i, v = (P[j] - Q[j]) * damp; Q[j] = P[j]; P[j] += v; } P[k * 3 + 1] -= g * free[k]; }
    for (let q = 0; q < iter; q++) for (let e = 0; e < L.length; e++) { const a = E[e * 2], b = E[e * 2 + 1], wa = free[a], wb = free[b], w = wa + wb; if (!w) continue; const x = P[b * 3] - P[a * 3], y = P[b * 3 + 1] - P[a * 3 + 1], z = P[b * 3 + 2] - P[a * 3 + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, c = (l - L[e]) / l / w * (l > L[e] ? .9 : .5); P[a * 3] += x * c * wa; P[a * 3 + 1] += y * c * wa; P[a * 3 + 2] += z * c * wa; P[b * 3] -= x * c * wb; P[b * 3 + 1] -= y * c * wb; P[b * 3 + 2] -= z * c * wb; }
    // 彎曲硬度：往鄰點平均靠
    for (let k = 0; k < n; k++) { const N = NB[k]; let x = 0, y = 0, z = 0; for (const v of N) { x += P[v * 3]; y += P[v * 3 + 1]; z += P[v * 3 + 2]; } D[k * 3] = x / N.length; D[k * 3 + 1] = y / N.length; D[k * 3 + 2] = z / N.length; } for (let k = 0; k < n; k++) { const w = bend * free[k]; for (let i = 0; i < 3; i++) P[k * 3 + i] += (D[k * 3 + i] - P[k * 3 + i]) * w; }
    for (let k = 0; k < n; k++) { if (!free[k]) continue; const j = k * 3; let dx = P[j] - R[j], dy = P[j + 1] - R[j + 1], dz = P[j + 2] - R[j + 2]; const l = Math.hypot(dx, dy, dz), m = mx[k] * free[k]; if (l > m) { const c = m / l; P[j] = R[j] + dx * c; P[j + 1] = R[j + 1] + dy * c; P[j + 2] = R[j + 2] + dz * c; } const d = o.inner(P[j], P[j + 1], P[j + 2]); if (d < 0) { const G = grad(o.inner, P[j], P[j + 1], P[j + 2], .03); P[j] -= G[0] * d; P[j + 1] -= G[1] * d; P[j + 2] -= G[2] * d; } }
  }
  const N = new Float64Array(n * 3); for (let t = 0; t < s.t.length; t += 3) { const [a, b, c] = [s.t[t] * 3, s.t[t + 1] * 3, s.t[t + 2] * 3]; const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0]; for (const k of [a, b, c]) { N[k] += x; N[k + 1] += y; N[k + 2] += z; } }
  for (let k = 0; k < n * 3; k += 3) { const l = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; N[k] /= l; N[k + 1] /= l; N[k + 2] /= l; } return { p: P, n: N };
}
