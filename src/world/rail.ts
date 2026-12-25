// Made by Claude — 雲上鐵道：鐵橋、月台、列車的行駛與進出站、祭典攤位與下車的旅客貓
import * as THREE from 'three';
import type { Thing } from '../gfx/batch';
import { CatActor } from '../gfx/actor';
import { CATS } from '../data/cats';
import { TRAIN, TrainDef, TrainId } from '../data/trains';
import { Save, landAt, occupy, sizeOf } from '../engine/state';
import { P2, P3, Route, dodge, railCells, routeOf, station } from './track';
import { Box, ray } from './rig';
import { TALLEST } from '../data/heights'; import { mainHeight } from '../data/land';
import { CatAgent } from './agent';
import type { World } from './world';

/** 一條算好長度的路線 */
class Line { c: THREE.CatmullRomCurve3; len: number; pts: P3[]; constructor(public r: Route) { this.c = new THREE.CatmullRomCurve3(r.pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'); this.c.arcLengthDivisions = 900; this.len = this.c.getLength(); this.pts = this.c.getPoints(160).map(p => [p.x, p.y, p.z]); }
  at(s: number) { return this.c.getPointAt(Math.max(0, Math.min(1, s / this.len))); } dir(s: number) { return this.c.getTangentAt(Math.max(0, Math.min(1, s / this.len))); }
}
interface Car { t: Thing; off: number; len: number; back: boolean }
interface Lantern { t: Thing; v: number; a: number }
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const Q0 = new THREE.Quaternion(), E0 = new THREE.Euler(0, 0, 0, 'YXZ');
export class Rail {
  private base: Thing[] = []; private cars: Car[] = []; private deco: Thing[] = []; private spots: { t: Thing; cells: [number, number][] }[] = []; private lan: Lantern[] = []; def: TrainDef | null = null; n = 0; /** in 進站中、here 停靠、out 離站 */ state: '' | 'in' | 'here' | 'out' = ''; private s = 0; private t = 0; private len = 0; private v = 0; private chuff = 0; private smoke = 0; private whistled = 0; private seq = 0; riders: CatAgent[] = []; onStop: () => void = () => { };
  /** 進站動畫幾秒 */ static IN = 12.5; static OUT = 12;
  constructor(private w: World) { }
  get on() { return this.base.length > 0; }
  clear() { this.seq++; this.base = []; this.cars = []; this.deco = []; this.spots = []; this.lan = []; this.def = null; this.state = ''; this.riders = []; this.w.nav.extra = []; this.w.nav.soft = []; this.line = null; }
  line: Line | null = null; get route(): Route | null { return this.line?.r ?? null; } /** 路線換了：給遊戲顯示提示 */ onRoute: (r: Route) => void = () => { };
  /** 蓋好車站後才有鐵軌；車站搬到哪裡，鐵軌、月台和停著的列車就跟到哪裡 */
  sync(s: Save, first: boolean) {
    if (this.w.isle) return; const r = routeOf(s), T = this.w.town; if (r?.key === this.route?.key) { this.fit(s); return; } const had = this.base.length > 0, was = this.state && this.def ? { id: this.def.id, n: this.n } : null;
    for (const t of this.base) T.remove(t); this.base = []; this.unboard(); this.leaveDeco(false); this.drop(); this.state = ''; this.def = null; if (!r) { this.line = null; this.w.nav.soft = []; return; }
    this.line = new Line(r); this.w.nav.soft = r.cells; const o: P2 = [-r.h[0], -r.h[1]], H = Math.atan2(r.h[0], r.h[1]), y = r.y + r.up + .1, P = (u: number): P2 => [r.end[0] + o[0] * u, r.end[1] + o[1] * u]; const add = (id: string, p: P2, yy: number, ry: number, u: number) => { const t = T.add(id, p[0], yy, p[1], { ry, tag: 'scene' }); this.base.push(t); if (!first && !had) this.w.rise(t, yy, .1 + Math.abs(u) * .06); else if (!first) { t.s = 0; setTimeout(() => { t.s = 1; this.w.pop(t, .2); }, 60 + Math.abs(u) * 45); } };
    /* 靠月台那側不裝欄杆 */ const open = r.n[0] * Math.cos(H) - r.n[1] * Math.sin(H) < 0 ? H : H + Math.PI, c = station(s)!, [W, D] = sizeOf('b', c.id, c.r), cx = c.x + W / 2, cz = c.z + D / 2, F = Math.atan2(-r.n[0], -r.n[1]);
    if (r.up) { /* 高架：橋面一格一格鋪，橋柱從上往下疊到地面 */ const n = Math.ceil(r.edge), k = r.edge / n; for (let i = 0; i < n; i++) { const u = (i + .5) * k; add(u < 3.2 ? 'rail-high-open' : 'rail-high', P(u), y, u < 3.2 ? open : H, u); } for (const [u, g] of r.posts) for (let h = r.up; h > g - .02; h -= 1) add(h === r.up ? 'rail-post-top' : 'rail-post', P(u), r.y + h, H, u);
      add('rail-high-platform', r.plat, r.y + r.up, F, 1); const q = P(-.5); add('rail-lift-top', q, r.y + r.up, F, 0); for (let h = r.up - 1; h > -.98; h -= 1) add('rail-lift', q, r.y + h, F, 0); add('rail-lift-door', q, r.y, F, 0); }
    else for (let u = 0; u < r.edge; u++) { if (!r.air.includes(u)) { add('rail-ground', P(u + .5), y, H, u); continue; } if ([1, 2, 3].every(k => r.air.includes(u + k))) { add(u < 3.2 ? 'rail-bridge-open' : 'rail-bridge', P(u + 2), y, u < 3.2 ? open : H, u); u += 3; } else add(u < 3.2 ? 'rail-high-open' : 'rail-high', P(u + .5), y, u < 3.2 ? open : H, u); }
    for (let u = r.edge; u < r.straight - .1; u += 4) add(u < 3.2 ? 'rail-bridge-open' : 'rail-bridge', P(u + 2), y, u < 3.2 ? open : H, u); add('rail-end', P(r.straight + 1.5), y, H + Math.PI, r.straight); { const land = !r.up && landAt(s, 0, Math.floor(P(.3)[0]), Math.floor(P(.3)[1])); add(land ? 'rail-buffer' : 'rail-buffer-air', P(r.up ? .1 : land ? -.12 : .1), y, H, 0); }
    if (r.deck) { const q = .915 + (r.deck - 1) * .5; add(r.deck === 2 ? 'rail-deck-wide' : 'rail-deck', [cx + r.n[0] * q, cz + r.n[1] * q], r.y, F, 1); } if (!first && had) this.w.fx.dust(new THREE.Vector3(r.mid[0], r.y, r.mid[1]), 18, 2.4); if (was) this.park(was.id, was.n); if (!first) this.onRoute(r);
  }
  /** 這幾格有沒有鐵軌：鋪了鐵軌的地方不能再放東西（車站自己除外，它搬走鐵軌會跟著走） */ blocks(id: string, x: number, z: number, w: number, d: number) { if (id === 'station' || this.w.isle) return false; const C = railCells(this.route); for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (C.has((x + a) * 1000 + z + b)) return true; return false; }
  /** 擋到鐵軌的遠島讓開 */ dodge(x: number, z: number, r: number): P2 { return this.line ? dodge(this.line.pts.filter(p => p[1] < 9), x, z, r) : [x, z]; }
  /** 站在哪裡看才不會被房子、高的樹、電梯擋住，也不會鑽進山坡裡：對每一個要看的點依序試幾個角度 */
  view(P: P3[], L: [number, number, number][]): { yaw: number; pitch: number; dist: number } {
    const B: Box[] = [...this.w.bv.values()].map(v => ({ ...v.box, y1: v.box.y1 + .3 })); for (const v of this.w.dv.values()) { const h = TALLEST[v.d.id] ?? 0; if (h) { const p = v.t.p; B.push({ x0: p.x - .55, x1: p.x + .55, y0: v.y, y1: v.y + h, z0: p.z - .55, z1: p.z + .55 }); } } const R = this.route!; if (R.up) { const x = R.end[0] + R.h[0] * .5, z = R.end[1] + R.h[1] * .5; B.push({ x0: x - .6, x1: x + .6, y0: R.y, y1: R.y + R.up + 1.6, z0: z - .6, z1: z + .6 }); }
    const free = (yaw: number, pitch: number, dist: number) => P.every(([x, y, z]) => { const cp = Math.cos(pitch), d = [Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp], X = x + d[0] * dist, Z = z + d[2] * dist; if (landAt(this.w.save, 0, Math.floor(X), Math.floor(Z)) && y + d[1] * dist < mainHeight(X, Z) + .5) return false; return !B.some(b => { const t = ray(x, y, z, d[0], d[1], d[2], b); return t !== null && t < dist + .8; }); });
    for (const up of [0, .22, .45]) for (const [yaw, pitch, dist] of L) if (free(yaw, pitch + up, dist)) return { yaw, pitch: pitch + up, dist }; return { yaw: L[0][0], pitch: .95, dist: L[0][2] * 1.1 }; }
  /** 離軌道盡頭 u 的位置 */ spot(u: number, h = .7): P3 { const r = this.route!; return [r.end[0] - r.h[0] * u, r.y + r.up + h, r.end[1] - r.h[1] * u]; } /** 車頭離盡頭多遠 */ get left() { return this.line!.len - this.s; }
  /** 從軌道外側看的角度：a 是和車頭方向的夾角 */ out(a: number) { const r = this.route!, H = Math.atan2(r.h[0], r.h[1]), s = r.n[0] * -r.h[1] + r.n[1] * r.h[0]; return H - a * (s >= 0 ? 1 : -1); }
  /** 祭典攤位讓位給玩家後來擺的東西 */
  private fit(s: Save) { if (!this.spots.length) return; const o = occupy(s, 0); for (const p of [...this.spots]) if (p.cells.some(([x, z]) => o.solid.has(x * 1000 + z) || o.over.has(x * 1000 + z))) { this.w.town.remove(p.t); this.spots.splice(this.spots.indexOf(p), 1); } this.w.nav.extra = this.spots.filter(p => p.t.id !== 'fest-arch').map(p => [p.t.p.x, p.t.p.z, p.cells.length > 1 ? .62 : .5]); }
  // ── 列車 ──
  private build(id: TrainId) { const D = this.def = TRAIN[id]; let off = 0; this.cars = D.cars.map(([m, len, back]) => { const c: Car = { t: this.w.town.add(m, 0, -90, 0, { tag: 'scene', roll: 0, /* 整列車同時亮燈 */ v: 0, q: new THREE.Quaternion(), hide: true }), off: off + len / 2, len, back: !!back }; off += len; return c; }); this.len = off; }
  private drop() { for (const c of this.cars) this.w.town.remove(c.t); this.cars = []; }
  /** 立刻撤掉列車（重播進站時） */ clearTrain() { this.drop(); this.def = null; this.state = ''; this.s = 0; }
  private get home() { const r = this.route!, L = this.line!; return L.len - (r.up || !r.edge ? .44 : .22); }
  /** 讓列車從雲裡開進來 */
  arrive(id: TrainId, n: number) { if (!this.on) return; this.drop(); this.leaveDeco(); this.build(id); this.n = n; this.state = 'in'; this.t = 0; this.whistled = 0; this.pose(0); }
  /** 直接停在月台（回到主島或重新整理時） */
  park(id: TrainId, n: number) { if (!this.on) return; this.drop(); this.leaveDeco(); this.build(id); this.n = n; this.state = 'here'; this.t = 9; this.pose(this.home); this.festive(false); this.board(false); }
  depart() { if (this.state !== 'here' && this.state !== 'in') return; this.pose(this.home); this.state = 'out'; this.t = 0; this.whistled = 0; for (const c of this.riders) this.w.fx.emit('puff', c.x, c.y + .1, c.z, { n: 6, c: '#fffaf2', s: 1, up: .3, life: .9 }); this.unboard(); this.leaveDeco(); }
  /** 車頭現在的位置，給鏡頭用 */
  get head() { const p = this.line!.at(this.s - 1), d = this.line!.dir(this.s - 1); return { x: p.x, y: p.y, z: p.z, ry: Math.atan2(d.x, d.z), v: this.v }; }
  get mid() { const r = this.route!; return { x: r.mid[0], y: r.y + r.up + .8, z: r.mid[1] }; }
  private pose(s: number) { const G = this.line!, ds = s - this.s; this.s = s; for (const c of this.cars) { const m = s - c.off, k = c.len * .32, a = m - k, b = m + k; const vis = b > .5; c.t.hide = !vis; if (!vis) continue; const A = G.at(a), B = G.at(b), dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, h = Math.hypot(dx, dz); c.t.p.copy(A).add(B).multiplyScalar(.5); const bank = h ? Math.max(-.1, Math.min(.1, wrap(Math.atan2(G.dir(b).x, G.dir(b).z) - Math.atan2(G.dir(a).x, G.dir(a).z)) * .4)) : 0; const jolt = this.v > .4 && c.t.p.y < G.r.y + G.r.up + .15 ? Math.sin(m * 5.2) * .0035 : 0; c.t.p.y += jolt; E0.set(Math.atan2(-dy, h) * (c.back ? -1 : 1), Math.atan2(dx, dz) + (c.back ? Math.PI : 0), -bank); c.t.q!.copy(Q0.setFromEuler(E0)); c.t.ry = E0.y; c.t.roll = (c.t.roll ?? 0) + (Math.abs(ds) < 8 ? ds : 0) * (c.back ? -1 : 1); /* 從雲裡漸漸現身、再漸漸隱去 */ c.t.s = Math.min(1, Math.max(.02, m / 9)); } }
  update(dt: number, sound: (n: string, a: { x: number; z: number } | null, v?: number) => void) {
    if (!this.def) { this.float(dt); return; } const H = this.home; const was = this.s;
    if (this.state === 'in') { this.t += dt; const u = Math.min(1, this.t / Rail.IN); this.pose(H * (1 - Math.pow(1 - u, 2.15))); if (!this.whistled && u > .16) { this.whistled = 1; sound('trainhorn', null, .8); } if (this.whistled < 2 && u > .72) { this.whistled = 2; sound('trainbrake', this.mid, .8); } if (u >= 1) { this.state = 'here'; this.t = 0; this.v = 0; sound('traindoor', this.mid, 1); for (const c of this.cars) for (const q of [-1, 1]) this.w.fx.emit('puff', c.t.p.x + Math.sin(c.t.ry) * q * c.len * .3, c.t.p.y + .1, c.t.p.z + Math.cos(c.t.ry) * q * c.len * .3, { n: 5, c: '#ffffff', s: 1.1, up: .12, v: .45, life: 1.3, grow: 1.2 }); this.festive(true); this.board(true); this.onStop(); } }
    else if (this.state === 'here' && this.t < 1.4) { /* 停下時車身往前頓一下再彈回來 */ this.t += dt; this.pose(H + (this.t < 1.4 ? .05 * Math.sin(this.t * 8) * Math.exp(-this.t * 3.4) : 0)); }
    else if (this.state === 'out') { this.t += dt; const u = Math.min(1, this.t / Rail.OUT); this.pose(H * (1 - Math.pow(u, 2.5))); if (!this.whistled) { this.whistled = 1; sound('trainhorn', null, .7); } if (u >= 1) { this.drop(); this.def = null; this.state = ''; } }
    this.v = dt > 0 ? Math.abs(this.s - was) / dt : 0; if (this.state && this.def) this.trail(dt, sound); this.float(dt);
  }
  /** 煙、火花與雲上的星光軌道 */
  private trail(dt: number, sound: (n: string, a: { x: number; z: number } | null, v?: number) => void) {
    const D = this.def!, F = this.w.fx, c = this.cars[0]; if (!c || c.t.hide) return; const st = D.steam; if (st) { this.smoke -= dt; if (this.smoke < 0) { const run = this.v > .5; this.smoke = run ? .075 : .55; const p = new THREE.Vector3(0, st[0], st[1]).applyQuaternion(c.t.q!).add(c.t.p); F.emit('puff', p.x, p.y, p.z, { n: run ? 2 : 1, c: D.id === 'sl' ? ['#fffaf6', '#efe9f2', '#dcd6e4'] : ['#fffaf6', '#f1ebe4'], s: run ? 1.9 : 1, up: run ? .75 : .5, v: .12, life: run ? 2.6 : 2, grow: 1.7, spread: .05 }); } if (this.v > .4) { this.chuff -= dt * Math.min(9, 2 + this.v); if (this.chuff < 0) { this.chuff = 1; sound('chuff', { x: c.t.p.x, z: c.t.p.z }, .55); } } } else if (this.v > .4) { this.chuff -= dt * Math.min(5, 1 + this.v * .5); if (this.chuff < 0) { this.chuff = 1; sound('clack', { x: c.t.p.x, z: c.t.p.z }, .5); } }
    /* 煞車：輪邊的火花與貼地的白霧 */ if (this.state === 'in' && this.v > .12 && this.left < 14) for (const k of this.cars) { if (k.t.hide || Math.random() > dt * 14) continue; const q = Math.random() < .5 ? 1 : -1, l = (Math.random() - .5) * k.len * .7, S = Math.sin(k.t.ry), C = Math.cos(k.t.ry), x = k.t.p.x + C * q * .4 + S * l, z = k.t.p.z - S * q * .4 + C * l; if (this.v > .8) F.emit('spark', x, k.t.p.y + .04, z, { n: 3, c: ['#ffd27a', '#ffb04c', '#fff3c4'], v: .5, up: .25, s: .55, life: .5 }); F.emit('puff', x, k.t.p.y + .06, z, { n: 1, c: '#ffffff', s: .8, up: .08, v: .3, life: 1.1, grow: 1.3 }); }
    if (this.v > .6) for (const k of this.cars) { if (k.t.hide || k.t.p.y < this.route!.y + this.route!.up + .16 || Math.random() > dt * 16) continue; F.emit('star', k.t.p.x + (Math.random() - .5) * .8, k.t.p.y - .02, k.t.p.z + (Math.random() - .5) * k.len, { n: 1, c: ['#ffe9a8', '#fff6da', '#cfe0ff'], v: .1, up: -.05, s: .7, life: 1.5 }); }
    if (D.id === 'leaf' && this.v > .5 && Math.random() < dt * 9) F.emit('petal', c.t.p.x, c.t.p.y + 1.5, c.t.p.z - 3, { n: 2, c: ['#f8c9d2', '#fff0b8', '#dccaf0'], v: .4, up: .3, life: 2.6 });
  }
  // ── 祭典布置 ──
  /** 找一塊沒有東西的空地，越靠近月台越好；攤位正面朝南或朝東，才看得到招牌 */
  private room(w: number, d: number, used: Set<number>): [number, number] | null { const s = this.w.save, o = occupy(s, 0), K = (x: number, z: number) => x * 1000 + z; let b: [number, number] | null = null, bv = 1e9; for (let x = 0; x < 20; x++) for (let z = 0; z < 16; z++) { let ok = true; for (let a = -0; a < w && ok; a++) for (let c = 0; c < d + 1 && ok; c++) { const k = K(x + a, z + c); if (c === d) { /* 正面留一格走路 */ if (!landAt(s, 0, x + a, z + c) || o.solid.has(k) || used.has(k)) ok = false; } else if (!landAt(s, 0, x + a, z + c) || o.solid.has(k) || o.path.has(k) || o.over.has(k) || used.has(k)) ok = false; } if (!ok) continue; let v = Math.hypot(x + w / 2 - this.route!.front[0], z + d / 2 - this.route!.front[1]); /* 別排在另一攤的正前面或正後面 */ for (const u of used) { const ux = Math.floor(u / 1000), uz = u % 1000; if (ux >= x - 1 && ux <= x + w && Math.abs(uz - z) < 4) { v += 3.5; break; } } if (v < bv) { bv = v; b = [x, z]; } } return b && bv < 13 ? b : null; }
  private festive(pop: boolean) {
    this.leaveDeco(); const D = this.def!, RT = this.route!, used = railCells(RT), T = this.w.town; const others = Object.values(TRAIN).map(t => t.stall).filter(x => x !== D.stall), L: [string, number, number][] = [[D.stall, 2, 1], ['fest-drum', 1, 1], [others[this.n % others.length], 2, 1]]; L.forEach(([id, w, d], i) => { const p = this.room(w, d, used); if (!p) return; const cells: [number, number][] = []; for (let a = 0; a < w; a++) for (let c = 0; c < d + 1; c++) { used.add((p[0] + a) * 1000 + p[1] + c); if (c < d) cells.push([p[0] + a, p[1] + c]); } const t = T.add(id, p[0] + w / 2, this.w.nav.height(p[0] + w / 2, p[1] + d / 2), p[1] + d / 2, { ry: 0, tag: 'scene', s: pop ? 0 : 1 }); this.spots.push({ t, cells }); if (pop) setTimeout(() => { t.s = 1; this.w.pop(t); this.w.fx.dust(t.p, 14, 1.8); }, 500 + i * 420); });
    this.fit(this.w.save); this.w.resync();
  }
  private leaveDeco(sync = true) { for (const t of this.deco) this.w.town.remove(t); for (const p of this.spots) { this.w.fx.dust(p.t.p, 8, 1.4); this.w.town.remove(p.t); } const had = this.spots.length > 0; this.deco = []; this.spots = []; this.w.nav.extra = []; if (had && sync) this.w.resync(); }
  /** 找一塊鏡頭看得清楚的空地：從 yaw 方向看過來，中間沒有房子或攤位 */
  clearing(yaw: number, near: [number, number], len = 5): [number, number] { const w = this.w, o = occupy(w.save, 0), S = new Set(this.spots.flatMap(p => p.cells.map(c => c[0] * 1000 + c[1]))), bad = (x: number, z: number) => { const k = Math.floor(x) * 1000 + Math.floor(z); return o.solid.has(k) || S.has(k); }; let b = near, bv = 1e9; for (const i of w.nav.free) { const x = w.nav.x0 + (i % w.nav.w + .5) / w.nav.res, z = w.nav.z0 + (Math.floor(i / w.nav.w) + .5) / w.nav.res, v = Math.hypot(x - near[0], z - near[1]); if (v >= bv) continue; let ok = z > 0; for (let t = 0; t <= len && ok; t += .4) for (const e of [-.7, 0, .7]) if (bad(x - .4 + Math.sin(yaw) * t + Math.cos(yaw) * e, z + Math.cos(yaw) * t - Math.sin(yaw) * e)) { ok = false; break; } if (ok) { bv = v; b = [x, z]; } } return b; }
  get stall() { return this.spots.find(p => p.t.id === this.def?.stall)?.t ?? null; } get drum() { return this.spots.find(p => p.t.id === 'fest-drum')?.t ?? null; }
  // ── 旅客貓：還沒住進小鎮的貓，先搭車來玩 ──
  private async board(walk: boolean) {
    const s = this.w.save, my = ++this.seq, pool = CATS.filter(c => !s.cats[c.id] && c.tier !== 'hidden'), ids: string[] = []; for (let i = 0; i < 4 && pool.length; i++) ids.push(pool.splice((this.n * 7 + i * 11) % pool.length, 1)[0].id);
    for (const [i, id] of ids.entries()) { const a = new CatActor(id); try { await a.load(); } catch { continue; } if (my !== this.seq || this.w.isle || this.w.npcs.some(n => n.id === id) || this.w.cats.has(id)) { a.dispose(); continue; } const c = new CatAgent(this.w, a, id, true), RT = this.route!, B = RT.plat, k = -1.4 + i * .9, dx = B[0] + RT.h[0] * k * .8, dz = B[1] + RT.h[1] * k * .8, N = RT.n; this.riders.push(c); const to = this.w.nav.near(RT.front[0] + (i - 1.5) * .5, RT.front[1] + (i % 2) * .5); if (!walk) { const p = this.w.nav.random(RT.front, 6); c.place(p[0], p[1], Math.random() * 6); this.w.scene.add(a.root); this.w.npcs.push(c); continue; }
      if (RT.up) { /* 搭電梯下來，從車站正門走出來 */ c.place(...this.w.nav.near(RT.front[0] + N[0] * .6 + (i - 1.5) * .4, RT.front[1] + N[1] * .6 + (i - 1.5) * .2), Math.atan2(-N[0], -N[1])); this.w.scene.add(a.root); this.w.npcs.push(c); c.mood = 'script'; a.root.visible = false; setTimeout(() => { if (my !== this.seq) return; a.root.visible = true; a.pop(); this.w.fx.emit('puff', c.x, c.y + .1, c.z, { n: 4, c: '#fff', s: .8, life: .8 }); c.go(to[0], to[1], { then: () => { c.mood = 'free'; c.t = 1 + i * .5; } }); }, 1200 + i * 500); continue; }
      const up = RT.y + .22 - this.w.nav.height(dx, dz); c.place(dx + N[0] * .3, dz + N[1] * .3, Math.atan2(-N[0], -N[1])); c.lift = up; c.apply(); c.mood = 'script'; this.w.scene.add(a.root); a.pop(); this.w.npcs.push(c); this.w.fx.emit('puff', dx + N[0] * .4, RT.y + .5, dz + N[1] * .4, { n: 4, c: '#fff', s: .8, life: .8 }); setTimeout(() => { if (my !== this.seq) return; c.jump(dx - N[0] * .3, dz - N[1] * .3, up, () => { /* 繞過車站走出來 */ const e = this.w.nav.near(dx - N[0] * .4 - RT.h[0] * 2.2, dz - N[1] * .4 - RT.h[1] * 2.2); c.jump(e[0], e[1], 0, () => c.go(to[0], to[1], { then: () => { c.mood = 'free'; c.t = 1 + i * .5; } }), .2); }, .05); }, 500 + i * 380); }
  }
  private unboard() { this.seq++; for (const c of this.riders) { const i = this.w.npcs.indexOf(c); if (i >= 0) this.w.npcs.splice(i, 1); c.leave(); c.a.dispose(); } this.riders = []; }
  // ── 天燈 ──
  lantern(x: number, z: number, y = .5) { const t = this.w.town.add('fest-lantern', x, y, z, { s: 1.15 + Math.random() * .35, sway: .07, lit: 1, tag: 'scene' }); this.lan.push({ t, v: .35 + Math.random() * .25, a: Math.random() * 6 }); }
  private float(dt: number) { for (let i = this.lan.length - 1; i >= 0; i--) { const l = this.lan[i]; l.a += dt; l.t.p.y += l.v * dt * (1 + l.t.p.y * .12); l.t.p.x += Math.sin(l.a * .8) * .1 * dt; l.t.ry += dt * .3; if (Math.random() < dt * 3) this.w.fx.emit('spark', l.t.p.x, l.t.p.y - .05, l.t.p.z, { c: '#ffd98a', s: .8, up: -.12, v: .04, life: 1.1 }); if (l.t.p.y > 9) l.t.s = Math.max(0, l.t.s - dt * .5); if (l.t.s <= 0) { this.w.town.remove(l.t); this.lan.splice(i, 1); } } }
}
