// Made by Claude — 室內行走格與家具佔位：模型、碰撞、動作站位都從同一份房間資料算出來，不會穿過牆或家具
import { FAct, FURN, Furn, Put, RoomDef, floorAt, itemsAt, turn, walkR } from '../data/rooms';
import { Nav, Pt } from './nav';
/** 人的半徑（含袖子）；貓比較小，沿用同一張格子更安全 */
export const BODY = .15, HEAD = .92;
export interface Solid { p: Put; f: Furn; /** 底與頂的高度 */ y0: number; y1: number; hw: number; hd: number; c: number; s: number }
export const solidOf = (r: RoomDef, p: Put): Solid => { const f = FURN[p.m], k = p.s ?? 1, y0 = f.wall ? p.y ?? 0 : floorAt(r, p.x, p.z) + (p.y ?? 0), a = p.r * Math.PI / 180; return { p, f, y0, y1: y0 + f.h * k, hw: f.w * k / 2, hd: f.d * k / 2, c: Math.cos(a), s: Math.sin(a) }; };
/** 某點到家具外緣的距離（在裡面為負）；座標以房間中心為原點 */
export const gap = (o: Solid, x: number, z: number) => { const dx = x - o.p.x, dz = z - o.p.z; if (o.f.round) return Math.hypot(dx, dz) - o.hw; const a = Math.abs(dx * o.c - dz * o.s) - o.hw, b = Math.abs(dx * o.s + dz * o.c) - o.hd; return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const smooth = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export interface Spot { x: number; z: number; ry: number }
export interface Seat extends Spot { y: number; clip: string; o: Solid; i: number }
export interface Perch extends Spot { key: string; y: number; o: Solid }
/** ox、oz 為房間中心在世界裡的位置；對外的座標一律是世界座標 */
export class RoomNav extends Nav {
  solids: Solid[] = [];
  constructor(public def: RoomDef, public lv: number, public ox = 0, public oz = 0) { super(); this.res = 12; this.side = .02; this.isle = -1; this.fill(); }
  /** 架高的地板：腳靠近邊緣時先抬起來，不會插進台階 */
  height(X: number, Z: number) { const x = X - this.ox, z = Z - this.oz; let y = 0; for (const q of this.def.zones) { if (!q.y) continue; const d = this.def, e = Math.min(q.x0 > -d.w / 2 + .02 ? x - q.x0 : 9, q.x1 < d.w / 2 - .02 ? q.x1 - x : 9, q.z1 < d.d / 2 - .02 ? q.z1 - z : 9); y = Math.max(y, q.y * smooth((e + .13) / .15)); } return y; }
  /** 門口那一側的半徑或深度 */
  get front() { return this.def.round ? walkR(this.def) : this.def.d / 2; }
  /** 人可以站的範圍（不含家具） */
  inside(X: number, Z: number, m = BODY) { const x = X - this.ox, z = Z - this.oz, d = this.def, dx = Math.abs(x - d.door.x); if (d.round) { const R = walkR(d); return Math.hypot(x, z) < R - m || (z > 0 && dx < d.door.w / 2 - m && z < R + .16); } return (Math.abs(x) < d.w / 2 - m && Math.abs(z) < d.d / 2 - m) || (z > 0 && dx < d.door.w / 2 - m && z < d.d / 2 + .16); }
  private fill() {
    const d = this.def, { ox, oz } = this; this.x0 = ox - d.w / 2 - .1; this.z0 = oz - d.d / 2 - .1; this.w = Math.ceil((d.w + .2) * this.res); this.h = Math.ceil((d.d + .4) * this.res); this.alloc(); this.solids = itemsAt(d, this.lv).filter(p => FURN[p.m]).map(p => solidOf(d, p)); const bl = this.solids.filter(o => !o.f.flat && o.y0 < HEAD && !(o.f.wall && o.hd < .055)); const h = d.host && !d.host.y ? d.host : null;
    for (let i = 0; i < this.block.length; i++) { const [X, Z] = this.at(i), x = X - ox, z = Z - oz; if (!this.inside(X, Z) || bl.some(o => gap(o, x, z) < BODY + (o.p.m === 'byobu' ? .04 : 0) /* 屏風又薄又斜，斜走時容易擦到角 */) || (h && Math.hypot(x - h.x, z - h.z) < (h.cat ? .1 : .13) + BODY)) this.block[i] = 1; else this.cost[i] = Math.min(...bl.map(o => gap(o, x, z)), 1) < BODY + .07 ? 1.5 : 1; } this.link(ox + d.door.x, oz + this.front - BODY - .1);
  }
  door(): Spot { const p = this.near(this.ox + this.def.door.x, this.oz + this.front - .42); return { x: p[0], z: p[1], ry: Math.PI }; }
  /** 走到門口外側就離開 */
  leaving(x: number, z: number) { const d = this.def; return z - this.oz > this.front - .02 && Math.abs(x - this.ox - d.door.x) < d.door.w / 2; }
  /** 做動作時站的位置：預設在家具正面，擋住時換到旁邊 */
  stand(o: Solid, a: FAct | undefined = o.f.act): Spot { const { ox, oz } = this, k = o.p.s ?? 1, front = o.f.d * k / 2 + BODY + .05, side = o.f.w * k / 2 + BODY + .05; const c: [number, number][] = a?.at ? [a.at] : [[0, front], [.18, front], [-.18, front], [o.f.w * k * .36, front], [-o.f.w * k * .36, front], [side, .08], [-side, .08], [side, 0], [-side, 0], [0, -front]]; let b: Pt | null = null; for (const [lx, lz] of c) { const p = turn(o.p, lx, lz); if (this.walk(p[0] + ox, p[1] + oz)) { b = [p[0] + ox, p[1] + oz]; break; } } if (!b) { const p = turn(o.p, ...c[0]); b = this.near(p[0] + ox, p[1] + oz); } return { x: b[0], z: b[1], ry: Math.atan2(o.p.x + ox - b[0], o.p.z + oz - b[1]) }; }
  /** 從哪一格走過去坐下：離座位最近、和自己同一側，有椅背的不從後面穿過去 */
  approach(s: { x: number; z: number; ry: number; o: Solid; y?: number }): Pt { const back = s.y !== undefined && s.o.y1 - s.y > .14; let b: Pt | null = null, bd = 1e9; for (const i of this.free) { const [x, z] = this.at(i), dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (d > 1.6) continue; const f = (dx * Math.sin(s.ry) + dz * Math.cos(s.ry)) / (d || 1), v = d + (back && f < -.2 ? .9 : 0) - f * .06; if (v < bd) { bd = v; b = [x, z]; } } return b ?? this.near(s.x, s.z); }
  /** 和某人說話時站的位置：盡量在對方面前 */
  facing(x: number, z: number, ry: number): Pt { let b: Pt | null = null, bd = 1e9; for (const i of this.free) { const [a, c] = this.at(i), dx = a - x, dz = c - z, d = Math.hypot(dx, dz); if (d > 2 || d < .42) continue; const v = d + (1 - (dx * Math.sin(ry) + dz * Math.cos(ry)) / d) * .9; if (v < bd) { bd = v; b = [a, c]; } } return b ?? this.near(x, z); }
  /** 可以坐的位置；y 為座面的絕對高度 */
  seats(o: Solid): Seat[] { return (o.f.seat ?? []).map(([lx, lz, y, r, clip], i) => { const [x, z] = turn(o.p, lx, lz); return { x: x + this.ox, z: z + this.oz, y: (clip === 'soak' ? o.y0 : floorAt(this.def, x, z)) + y, ry: (o.p.r + r) * Math.PI / 180, clip, o, i }; }); }
  /** 貓可以待的位置；y 為絕對高度 */
  perches(): Perch[] { return this.solids.flatMap((o, k) => (o.f.cat ?? []).map(([lx, lz, y, r], i) => { const s = o.p.s ?? 1, [x, z] = turn(o.p, lx * s, lz * s); return { key: 'rm' + k + '-' + i, x: x + this.ox, z: z + this.oz, y: o.y0 + y * s, ry: (o.p.r + r) * Math.PI / 180, o }; })); }
}
