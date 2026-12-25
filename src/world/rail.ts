// Made by Claude — 雲上鐵道：鐵橋、月台、列車的行駛與進出站、祭典攤位與下車的旅客貓
import * as THREE from 'three';
import type { Thing } from '../gfx/batch';
import { CatActor } from '../gfx/actor';
import { CATS } from '../data/cats';
import { TRAIN, TrainDef, TrainId, hasStation } from '../data/trains';
import { Save, landAt, occupy } from '../engine/state';
import { CatAgent } from './agent';
import type { World } from './world';

/** 軌道中心、月台中心 */
export const TX = -2.05, PX = -.72, PZ = 2.55;
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
/** 從北方雲海滑下來、經過月台、再往南方的雲裡去 */
const LINE = new THREE.CatmullRomCurve3([[-56, 11, -72], [-38, 8.6, -60], [-22, 5.8, -48], [-10, 3.2, -36], [-4.6, 1.2, -25.5], [-2.5, .22, -18], [TX, 0, -12], [TX, 0, -6], [TX, 0, 2], [TX, 0, 9], [TX, 0, 14.5], [-3.2, .5, 21], [-7.6, 2, 30], [-18, 4.8, 41], [-34, 8.2, 51], [-54, 11.5, 60]].map(V), false, 'centripetal');
LINE.arcLengthDivisions = 900; const LEN = LINE.getLength();
/** 直線段上某個 z 對應的弧長 */
const arcAt = (() => { const T: [number, number][] = []; for (let i = 0; i <= 900; i++) { const p = LINE.getPointAt(i / 900); if (p.z > -13 && p.z < 16) T.push([p.z, i / 900 * LEN]); } return (z: number) => { let k = T.findIndex(t => t[0] >= z); if (k < 1) k = 1; const [a, s] = T[k - 1], [b, e] = T[k]; return s + (e - s) * (z - a) / (b - a); }; })();
interface Car { t: Thing; off: number; len: number; back: boolean }
interface Lantern { t: Thing; v: number; a: number }
const Q0 = new THREE.Quaternion(), E0 = new THREE.Euler(0, 0, 0, 'YXZ');
export class Rail {
  private base: Thing[] = []; private cars: Car[] = []; private deco: Thing[] = []; private spots: { t: Thing; cells: [number, number][] }[] = []; private lan: Lantern[] = []; def: TrainDef | null = null; n = 0; /** in 進站中、here 停靠、out 離站 */ state: '' | 'in' | 'here' | 'out' = ''; private s = 0; private t = 0; private len = 0; private v = 0; private chuff = 0; private smoke = 0; private whistled = 0; private seq = 0; riders: CatAgent[] = []; onStop: () => void = () => { };
  /** 進站動畫幾秒 */ static IN = 12.5; static OUT = 12;
  constructor(private w: World) { }
  get on() { return this.base.length > 0; }
  clear() { this.seq++; this.base = []; this.cars = []; this.deco = []; this.spots = []; this.lan = []; this.def = null; this.state = ''; this.riders = []; this.w.nav.extra = []; }
  /** 蓋好車站後，鐵橋和月台才會出現 */
  sync(s: Save, first: boolean) {
    if (this.w.isle || !hasStation(s)) return; const T = this.w.town; if (!this.base.length) { const add = (id: string, x: number, y: number, z: number, ry = 0) => { const t = T.add(id, x, y, z, { ry, tag: 'scene' }); this.base.push(t); if (!first) this.w.rise(t, y, .1 + Math.abs(z - PZ) * .09); }; for (const z of [-8, -4, 0, 4, 8, 12]) add('rail-bridge', TX, 0, z); add('rail-end', TX, 0, 15.5); add('rail-end', TX, 0, -11.5, Math.PI); add('rail-platform', PX, 0, PZ); }
    this.fit(s);
  }
  /** 祭典攤位讓位給玩家後來擺的東西 */
  private fit(s: Save) { if (!this.spots.length) return; const o = occupy(s, 0); for (const p of [...this.spots]) if (p.cells.some(([x, z]) => o.solid.has(x * 1000 + z) || o.over.has(x * 1000 + z))) { this.w.town.remove(p.t); this.spots.splice(this.spots.indexOf(p), 1); } this.w.nav.extra = this.spots.filter(p => p.t.id !== 'fest-arch').map(p => [p.t.p.x, p.t.p.z, p.cells.length > 1 ? .62 : .5]); }
  // ── 列車 ──
  private build(id: TrainId) { const D = this.def = TRAIN[id]; let off = 0; this.cars = D.cars.map(([m, len, back]) => { const c: Car = { t: this.w.town.add(m, 0, -90, 0, { tag: 'scene', roll: 0, /* 整列車同時亮燈 */ v: 0, q: new THREE.Quaternion(), hide: true }), off: off + len / 2, len, back: !!back }; off += len; return c; }); this.len = off; }
  private drop() { for (const c of this.cars) this.w.town.remove(c.t); this.cars = []; }
  /** 立刻撤掉列車（重播進站時） */ clearTrain() { this.drop(); this.def = null; this.state = ''; this.s = 0; }
  private get home() { return arcAt(PZ + this.len / 2); }
  /** 讓列車從雲裡開進來 */
  arrive(id: TrainId, n: number) { if (!this.on) return; this.drop(); this.leaveDeco(); this.build(id); this.n = n; this.state = 'in'; this.t = 0; this.whistled = 0; this.pose(0); }
  /** 直接停在月台（回到主島或重新整理時） */
  park(id: TrainId, n: number) { if (!this.on) return; this.drop(); this.leaveDeco(); this.build(id); this.n = n; this.state = 'here'; this.pose(this.home); this.festive(false); this.board(false); }
  depart() { if (this.state !== 'here' && this.state !== 'in') return; this.pose(this.home); this.state = 'out'; this.t = 0; this.whistled = 0; for (const c of this.riders) this.w.fx.emit('puff', c.x, c.y + .1, c.z, { n: 6, c: '#fffaf2', s: 1, up: .3, life: .9 }); this.unboard(); this.leaveDeco(); }
  /** 車頭現在的位置，給鏡頭用 */
  get head() { const u = Math.max(0, Math.min(1, (this.s - 1) / LEN)), p = LINE.getPointAt(u), d = LINE.getTangentAt(u); return { x: p.x, y: p.y, z: p.z, ry: Math.atan2(d.x, d.z), v: this.v }; }
  get mid() { return { x: TX, y: .7, z: PZ }; }
  private pose(s: number) { const ds = s - this.s; this.s = s; for (const c of this.cars) { const m = s - c.off, k = c.len * .32, a = m - k, b = m + k; const vis = b > .5 && a < LEN - .5; c.t.hide = !vis; if (!vis) continue; const A = LINE.getPointAt(Math.max(0, a) / LEN), B = LINE.getPointAt(Math.min(LEN, b) / LEN), dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, h = Math.hypot(dx, dz); c.t.p.copy(A).add(B).multiplyScalar(.5); const bank = Math.max(-.12, Math.min(.12, dx / (h || 1) * .12)) * (Math.abs(A.x - TX) > .05 ? 1 : 0); const jolt = this.v > .4 && c.t.p.y < .05 ? Math.sin(m * 5.2) * .0035 : 0; c.t.p.y += jolt; E0.set(Math.atan2(-dy, h) * (c.back ? -1 : 1), Math.atan2(dx, dz) + (c.back ? Math.PI : 0), -bank); c.t.q!.copy(Q0.setFromEuler(E0)); c.t.ry = E0.y; c.t.roll = (c.t.roll ?? 0) + (Math.abs(ds) < 8 ? ds : 0) * (c.back ? -1 : 1); /* 從雲裡漸漸現身、再漸漸隱去 */ c.t.s = Math.min(1, Math.max(.02, Math.min(m / 9, (LEN - m) / 9))); } }
  update(dt: number, sound: (n: string, a: { x: number; z: number } | null, v?: number) => void) {
    if (!this.def) { this.float(dt); return; } const H = this.home; const was = this.s;
    if (this.state === 'in') { this.t += dt; const u = Math.min(1, this.t / Rail.IN); this.pose(H * (1 - Math.pow(1 - u, 2.15))); if (!this.whistled && u > .16) { this.whistled = 1; sound('trainhorn', null, .8); } if (this.whistled < 2 && u > .72) { this.whistled = 2; sound('trainbrake', { x: TX, z: PZ }, .8); } if (u >= 1) { this.state = 'here'; this.v = 0; sound('traindoor', { x: TX, z: PZ }, 1); for (const c of this.cars) for (const q of [-1, 1]) this.w.fx.emit('puff', c.t.p.x + .55, .1, c.t.p.z + q * c.len * .3, { n: 5, c: '#ffffff', s: 1.1, up: .12, v: .45, life: 1.3, grow: 1.2 }); this.festive(true); this.board(true); this.onStop(); } }
    else if (this.state === 'out') { this.t += dt; const u = Math.min(1, this.t / Rail.OUT); this.pose(H + (LEN + this.len - H) * Math.pow(u, 2.5)); if (!this.whistled) { this.whistled = 1; sound('trainhorn', null, .7); } if (u >= 1) { this.drop(); this.def = null; this.state = ''; } }
    this.v = dt > 0 ? (this.s - was) / dt : 0; if (this.state && this.def) this.trail(dt, sound); this.float(dt);
  }
  /** 煙、火花與雲上的星光軌道 */
  private trail(dt: number, sound: (n: string, a: { x: number; z: number } | null, v?: number) => void) {
    const D = this.def!, F = this.w.fx, c = this.cars[0]; if (!c || c.t.hide) return; const st = D.steam; if (st) { this.smoke -= dt; if (this.smoke < 0) { const run = this.v > .5; this.smoke = run ? .075 : .55; const p = V([0, st[0], st[1]]).applyQuaternion(c.t.q!).add(c.t.p); F.emit('puff', p.x, p.y, p.z, { n: run ? 2 : 1, c: D.id === 'sl' ? ['#fffaf6', '#efe9f2', '#dcd6e4'] : ['#fffaf6', '#f1ebe4'], s: run ? 1.9 : 1, up: run ? .75 : .5, v: .12, life: run ? 2.6 : 2, grow: 1.7, spread: .05 }); } if (this.v > .4) { this.chuff -= dt * Math.min(9, 2 + this.v); if (this.chuff < 0) { this.chuff = 1; sound('chuff', { x: c.t.p.x, z: c.t.p.z }, .55); } } } else if (this.v > .4) { this.chuff -= dt * Math.min(5, 1 + this.v * .5); if (this.chuff < 0) { this.chuff = 1; sound('clack', { x: c.t.p.x, z: c.t.p.z }, .5); } }
    if (this.v > .6) for (const k of this.cars) { if (k.t.hide || k.t.p.y < .06 || Math.random() > dt * 16) continue; F.emit('star', k.t.p.x + (Math.random() - .5) * .8, k.t.p.y - .02, k.t.p.z + (Math.random() - .5) * k.len, { n: 1, c: ['#ffe9a8', '#fff6da', '#cfe0ff'], v: .1, up: -.05, s: .7, life: 1.5 }); }
    if (D.id === 'leaf' && this.v > .5 && Math.random() < dt * 9) F.emit('petal', c.t.p.x, c.t.p.y + 1.5, c.t.p.z - 3, { n: 2, c: ['#f8c9d2', '#fff0b8', '#dccaf0'], v: .4, up: .3, life: 2.6 });
  }
  // ── 祭典布置 ──
  /** 找一塊沒有東西的空地，越靠近月台越好；攤位正面朝南或朝東，才看得到招牌 */
  private room(w: number, d: number, used: Set<number>): [number, number] | null { const s = this.w.save, o = occupy(s, 0), K = (x: number, z: number) => x * 1000 + z; let b: [number, number] | null = null, bv = 1e9; for (let x = 0; x < 20; x++) for (let z = 0; z < 16; z++) { let ok = true; for (let a = -0; a < w && ok; a++) for (let c = 0; c < d + 1 && ok; c++) { const k = K(x + a, z + c); if (c === d) { /* 正面留一格走路 */ if (!landAt(s, 0, x + a, z + c) || o.solid.has(k) || used.has(k)) ok = false; } else if (!landAt(s, 0, x + a, z + c) || o.solid.has(k) || o.path.has(k) || o.over.has(k) || used.has(k)) ok = false; } if (!ok) continue; let v = Math.hypot(x + w / 2 - 1.6, z + d / 2 - 3); /* 別排在另一攤的正前面或正後面 */ for (const u of used) { const ux = Math.floor(u / 1000), uz = u % 1000; if (ux >= x - 1 && ux <= x + w && Math.abs(uz - z) < 4) { v += 3.5; break; } } if (v < bv) { bv = v; b = [x, z]; } } return b && bv < 13 ? b : null; }
  private festive(pop: boolean) {
    this.leaveDeco(); const D = this.def!, used = new Set<number>(), T = this.w.town; const others = Object.values(TRAIN).map(t => t.stall).filter(x => x !== D.stall), L: [string, number, number][] = [[D.stall, 2, 1], ['fest-drum', 1, 1], [others[this.n % others.length], 2, 1]]; L.forEach(([id, w, d], i) => { const p = this.room(w, d, used); if (!p) return; const cells: [number, number][] = []; for (let a = 0; a < w; a++) for (let c = 0; c < d + 1; c++) { used.add((p[0] + a) * 1000 + p[1] + c); if (c < d) cells.push([p[0] + a, p[1] + c]); } const t = T.add(id, p[0] + w / 2, 0, p[1] + d / 2, { ry: 0, tag: 'scene', s: pop ? 0 : 1 }); this.spots.push({ t, cells }); if (pop) setTimeout(() => { t.s = 1; this.w.pop(t); this.w.fx.dust(t.p, 14, 1.8); }, 500 + i * 420); });
    for (const [x, z, id, s] of [[-.98, .62, 'nobori', .82], [-.98, 4.5, 'nobori', .82]] as const) { const t = T.add(id, x, .2, z, { tag: 'scene', s: pop ? 0 : s, ry: .4 }); this.deco.push(t); if (pop) setTimeout(() => { t.s = s; this.w.pop(t); }, 300); }
    this.fit(this.w.save); this.w.resync();
  }
  private leaveDeco() { for (const t of this.deco) this.w.town.remove(t); for (const p of this.spots) { this.w.fx.dust(p.t.p, 8, 1.4); this.w.town.remove(p.t); } const had = this.spots.length > 0; this.deco = []; this.spots = []; this.w.nav.extra = []; if (had) this.w.resync(); }
  /** 找一塊鏡頭看得清楚的空地：從 yaw 方向看過來，中間沒有房子或攤位 */
  clearing(yaw: number, near: [number, number], len = 5): [number, number] { const w = this.w, o = occupy(w.save, 0), S = new Set(this.spots.flatMap(p => p.cells.map(c => c[0] * 1000 + c[1]))), bad = (x: number, z: number) => { const k = Math.floor(x) * 1000 + Math.floor(z); return o.solid.has(k) || S.has(k); }; let b = near, bv = 1e9; for (const i of w.nav.free) { const x = w.nav.x0 + (i % w.nav.w + .5) / w.nav.res, z = w.nav.z0 + (Math.floor(i / w.nav.w) + .5) / w.nav.res, v = Math.hypot(x - near[0], z - near[1]); if (v >= bv) continue; let ok = z > 0; for (let t = 0; t <= len && ok; t += .4) for (const e of [-.7, 0, .7]) if (bad(x - .4 + Math.sin(yaw) * t + Math.cos(yaw) * e, z + Math.cos(yaw) * t - Math.sin(yaw) * e)) { ok = false; break; } if (ok) { bv = v; b = [x, z]; } } return b; }
  get stall() { return this.spots.find(p => p.t.id === this.def?.stall)?.t ?? null; } get drum() { return this.spots.find(p => p.t.id === 'fest-drum')?.t ?? null; }
  // ── 旅客貓：還沒住進小鎮的貓，先搭車來玩 ──
  private async board(walk: boolean) {
    const s = this.w.save, my = ++this.seq, pool = CATS.filter(c => !s.cats[c.id] && c.tier !== 'hidden'), ids: string[] = []; for (let i = 0; i < 4 && pool.length; i++) ids.push(pool.splice((this.n * 7 + i * 11) % pool.length, 1)[0].id);
    for (const [i, id] of ids.entries()) { const a = new CatActor(id); try { await a.load(); } catch { continue; } if (my !== this.seq || this.w.isle || this.w.npcs.some(n => n.id === id) || this.w.cats.has(id)) { a.dispose(); continue; } const c = new CatAgent(this.w, a, id, true), z = PZ - 1.5 + i; this.riders.push(c); const to = this.w.nav.near(1.2, z + (i % 2) * .6); if (!walk) { const p = this.w.nav.random([4, 4], 6); c.place(p[0], p[1], Math.random() * 6); this.w.scene.add(a.root); this.w.npcs.push(c); continue; }
      c.place(-1.15, z, Math.PI / 2); c.lift = .2; c.apply(); c.mood = 'script'; this.w.scene.add(a.root); a.pop(); this.w.npcs.push(c); this.w.fx.emit('puff', -1.3, .5, z, { n: 4, c: '#fff', s: .8, life: .8 }); setTimeout(() => { if (my !== this.seq) return; c.jump(-.35, z, .2, () => c.jump(to[0], to[1], 0, () => { c.mood = 'free'; c.t = 1 + i * .5; }, .3), .05); }, 500 + i * 380); }
  }
  private unboard() { this.seq++; for (const c of this.riders) { const i = this.w.npcs.indexOf(c); if (i >= 0) this.w.npcs.splice(i, 1); c.leave(); c.a.dispose(); } this.riders = []; }
  // ── 天燈 ──
  lantern(x: number, z: number, y = .5) { const t = this.w.town.add('fest-lantern', x, y, z, { s: 1.15 + Math.random() * .35, sway: .07, lit: 1, tag: 'scene' }); this.lan.push({ t, v: .35 + Math.random() * .25, a: Math.random() * 6 }); }
  private float(dt: number) { for (let i = this.lan.length - 1; i >= 0; i--) { const l = this.lan[i]; l.a += dt; l.t.p.y += l.v * dt * (1 + l.t.p.y * .12); l.t.p.x += Math.sin(l.a * .8) * .1 * dt; l.t.ry += dt * .3; if (Math.random() < dt * 3) this.w.fx.emit('spark', l.t.p.x, l.t.p.y - .05, l.t.p.z, { c: '#ffd98a', s: .8, up: -.12, v: .04, life: 1.1 }); if (l.t.p.y > 9) l.t.s = Math.max(0, l.t.s - dt * .5); if (l.t.s <= 0) { this.w.town.remove(l.t); this.lan.splice(i, 1); } } }
}
