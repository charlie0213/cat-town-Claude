// Made by Claude — 室內場景：外殼、家具、店主、來作客的貓，加上會自己讓開視線的牆與家具、窗光與燈光
import * as THREE from 'three';
import { Host, Put, ROOM, RoomDef, Side, itemsAt, walkR } from '../data/rooms';
import { CatActor, HumanActor } from '../gfx/actor';
import { roomModel, townModel } from '../gfx/assets';
import type { Thing } from '../gfx/batch';
import { U } from '../gfx/toon';
import { Agent } from './agent';
import { Perch, RoomNav, Seat, Solid, gap } from './roomnav';
import type { Hit, World } from './world';

/** 房間擺在離小鎮很遠的地方：鏡頭、燈光與角色都不會互相干擾 */
export const OX = 640, OZ = 640;
/** 坐在椅子上的動作，骨盆離腳底的高度；其餘坐姿直接坐在地板或坐墊上 */
const HIP = .24, CHAIR = new Set(['sit', 'tea', 'read', 'write', 'soak', 'sleep']);
export const liftOf = (clip: string, seatY: number, floor: number) => seatY - floor - (CHAIR.has(clip) ? HIP : 0);
type Fade = (c: THREE.Vector3) => boolean;
interface Piece { t: Thing; o?: Solid; /** 這面牆或天花板是否擋在鏡頭前 */ hide?: Fade; door?: boolean }

/** 店主：待在自己的位置，偶爾換動作；人走近時會抬頭看 */
export class HostAgent extends Agent {
  t = 1; k = 0; busy = false; inside = true; id: string;
  constructor(w: World, a: CatActor | HumanActor, public h: Host) { super(w, a); this.id = 'host'; this.radius = h.cat ? .12 : .15; }
  get human() { return this.a instanceof HumanActor; }
  /** 有客人來：人鞠躬，貓叫一聲 */
  greet() { if (this.busy) return; this.busy = true; this.a.lookK = 1; const back = () => { this.a.play('idle', { fade: .4 }); if (!this.human) this.a.play('sit'); this.busy = false; this.t = 5; }; if (this.human && this.a.cur === 'sit') { this.busy = false; return; } this.a.once(this.human ? 'bow' : 'meow', back); }
  tick(dt: number) { this.step(dt); const m = this.w.mayor; this.a.look = this.dist(m) < 3.2 ? m.eye : null; if (this.busy) return; this.t -= dt; if (this.t > 0) return; const c = this.h.clips[this.k++ % this.h.clips.length]; if (['wave', 'bow', 'cheer', 'meow'].includes(c)) { this.t = 9; this.a.once(c, () => { this.a.play('idle'); this.t = 4 + Math.random() * 5; }); } else { this.a.play(c, { fade: .4 }); this.a.lookK = c === 'sleep' ? 0 : c === 'groom' ? .2 : 1; this.t = 6 + Math.random() * 9; } }
}

export class RoomView {
  nav: RoomNav; parts: Piece[] = []; host: HostAgent | null = null; private lights: { x: number; y: number; z: number; R: number }[] = []; private tmp = new THREE.Color(); private cam = new THREE.Vector3(); private quilt: Thing | null = null; private gone = false; private groups: string[] = []; steam = 0;
  constructor(public w: World, public def: RoomDef, public lv: number, public k: number, groups: string[]) { this.nav = new RoomNav(def, lv, OX, OZ); this.groups = groups; this.shell(); this.furnish(); this.meet(); }
  /** 先把外殼與家具都載入好，進門時不會看到東西一件件冒出來 */
  static async load(id: string, lv: number) { const d = ROOM[id]; const l = [...new Set(itemsAt(d, lv).map(p => p.out ? p.m : 'in-' + p.m)), 'in-quilt']; const [g] = await Promise.all([roomModel(id), ...l.map(m => townModel(m).catch(() => null))]); return g; }
  get x() { return OX; } get z() { return OZ; }
  // ── 搭建 ──
  private wallHide(k: string): Fade { const d = this.def, e = .02; switch (k) { case 'N': return c => c.z < -d.d / 2 + e; case 'S': return c => c.z > d.d / 2 - e; case 'E': return c => c.x > d.w / 2 - e; case 'W': return c => c.x < -d.w / 2 + e; default: { const a = +k.slice(1) * Math.PI / 6, sx = Math.sin(a), cz = Math.cos(a), R = d.w / 2; return c => c.x * sx + c.z * cz > R * .9; } } }
  /** 天花板：鏡頭高過它，或已經退到房間外面時收起來 */
  private ceilHide: Fade = c => { const d = this.def; return c.y > (d.dome ? d.h * .92 : d.h - .03) || (d.round ? Math.hypot(c.x, c.z) > d.w / 2 - .06 : false); };
  private shell() { const T = this.w.town; for (const g of this.groups) { const pane = g.endsWith('p'), k = pane ? g.slice(0, -1) : g; const t = T.add(`room-${this.def.id}~${g}`, OX, 0, OZ, { tag: 'room', indoor: k === 'Y' ? 0 : 1, lit: pane ? 0 : 1 }); this.parts.push({ t, hide: k === 'F' || k === 'Y' || k === 'D' ? undefined : k === 'T' ? this.ceilHide : this.wallHide(k), door: k === 'D' }); } }
  /** 掛在牆上的東西跟著那面牆一起淡出；吊在空中的跟著天花板 */
  private hangs(p: Put): Fade { const d = this.def; if (d.round) return this.ceilHide; const l: [Side, number][] = [['N', p.z + d.d / 2], ['S', d.d / 2 - p.z], ['E', d.w / 2 - p.x], ['W', p.x + d.w / 2]]; l.sort((a, b) => a[1] - b[1]); return l[0][1] < .16 ? this.wallHide(l[0][0]) : this.ceilHide; }
  private furnish() {
    const T = this.w.town; for (const o of this.nav.solids) { const p = o.p; this.parts.push({ t: T.add('in-' + p.m, OX + p.x, o.y0, OZ + p.z, { ry: p.r * Math.PI / 180, s: p.s ?? 1, tag: 'room', indoor: 1, lit: 1 }), o, hide: o.f.wall ? this.hangs(p) : undefined }); }
    for (const p of itemsAt(this.def, this.lv)) if (p.out) this.parts.push({ t: T.add(p.m, OX + p.x, p.y ?? 0, OZ + p.z, { ry: p.r * Math.PI / 180, s: p.s ?? 1, tag: 'room', lit: 1 }) }); this.sun();
  }
  /** 窗邊的日光：白天從窗戶往屋裡照 */
  private sun() { const d = this.def; this.lights = []; const add = (x: number, y: number, z: number, w: number) => this.lights.push({ x: OX + x, y, z: OZ + z, R: 1.5 + w * .75 }); for (const [k, l] of Object.entries(d.win) as [Side, { x: number; w: number; y: number; h: number; t: string }[]][]) for (const w of l) { const y = w.t === 'round' ? w.y : w.y + w.h / 2, i = .5; if (k === 'N') add(w.x, y, -d.d / 2 + i, w.w); else if (k === 'S') add(w.x, y, d.d / 2 - i, w.w); else if (k === 'E') add(d.w / 2 - i, y, w.x, w.w); else add(-d.w / 2 + i, y, w.x, w.w); } for (const w of d.rwin ?? []) { const a = w.a * Math.PI / 180, r = d.w / 2 - .5; add(Math.sin(a) * r, w.y + w.h / 2, Math.cos(a) * r, w.w); } add(d.door.x, .7, (d.round ? walkR(d) : d.d / 2) - .4, .8); if (d.dome === 'snow') add(0, 1.5, 0, 1.6); }
  private async meet() { const h = this.def.host; if (!h) return; const a = h.cat ? new CatActor(h.cat) : new HumanActor(h.look ? 'mayor' : h.img.replace('visitor-', '')); try { if (h.cat) await (a as CatActor).load(h.wear ?? []); else await (a as HumanActor).load(h.look); } catch { return; } if (this.gone) { a.dispose(); return; } const g = new HostAgent(this.w, a, h); this.host = g; g.place(OX + h.x, OZ + h.z, h.r * Math.PI / 180); g.lift = h.y ?? 0; g.apply(); this.w.scene.add(a.root); }
  /** 房子升級：換上新等級的家具 */
  relevel(lv: number) { if (lv === this.lv) return; this.lv = lv; const T = this.w.town; this.parts = this.parts.filter(p => { if (p.t.id.startsWith('room-')) return true; T.remove(p.t); return false; }); this.nav = new RoomNav(this.def, lv, OX, OZ); this.furnish(); }
  // ── 每一幀 ──
  update(dt: number) {
    this.host?.tick(dt); const w = this.w, c = this.cam.copy(w.cam.position); c.x -= OX; c.z -= OZ; const m = w.mayor, W = w.rig.mode === 'walk' && !w.rig.cine && !w.rig.photo; const e = 1 - Math.exp(-dt * 11), mx = m.x - OX, mz = m.z - OZ, my = m.y + .5;
    for (const p of this.parts) { let v = p.hide?.(c) ? 1 : 0; const o = p.o; if (!v && o && !o.f.flat && o.y1 - o.y0 > .3) { if (c.y < o.y1 + .1 && c.y > o.y0 - .1 && gap(o, c.x, c.z) < .12) v = .88; else if (o.y1 > .55 && this.blocks(o, c, mx, my, mz)) v = W ? .7 : .62; } if (p.door && c.z > this.nav.front - .45) v = 1; if (!o && !p.hide && !p.door && p.t.id[0] !== 'r') { const d = Math.hypot(w.cam.position.x - p.t.p.x, w.cam.position.z - p.t.p.z); if (d < .9) v = .9; } const t = p.t; t.fade += (v - t.fade) * e; if (Math.abs(t.fade - v) < .015) t.fade = v; }
    const q = this.quilt; if (q && !m.sitting) { w.town.remove(q); this.quilt = null; }
    this.steam -= dt; if (this.steam < 0) { this.steam = .5 + Math.random() * .5; const S: Record<string, [number, number]> = { ofuro: [.3, 1.1], hinoki: [.42, .3], 'tea-hearth': [.5, .05], stove: [1.1, .05], irori: [.42, .06], 'ramen-pot': [.62, .2], 'bean-stove': [.72, .1], kamado: [.66, .2], hibachi: [.4, .06] }; for (const p of this.parts) { const s = p.o && S[p.o.p.m]; if (!s || Math.random() < .35) continue; const f = p.o!.f.w > 1 ? s[1] : s[1]; w.fx.emit('puff', p.t.p.x + (Math.random() - .5) * f * 1.6, p.t.p.y + s[0], p.t.p.z + (Math.random() - .5) * Math.min(.5, f), { n: 2, c: U.uNight.value > .5 ? ['#ffe9c8', '#ffdfb4'] : ['#fffaf6', '#fbf1e6'], s: .16 + f * .1, up: .2, v: .05, life: 2.2, grow: 2 }); } }
  }
  /** 線段是否被家具擋住（轉到家具自己的方向再算） */
  private blocks(o: Solid, c: THREE.Vector3, mx: number, my: number, mz: number) { const L = (x: number, z: number): [number, number] => { const dx = x - o.p.x, dz = z - o.p.z; return [dx * o.c - dz * o.s, dx * o.s + dz * o.c]; }; const [ax, az] = L(c.x, c.z), [bx, bz] = L(mx, mz); let t0 = 0, t1 = .97; for (const [a, b, lo, hi] of [[ax, bx, -o.hw, o.hw], [c.y, my, o.y0, o.y1], [az, bz, -o.hd, o.hd]]) { const d = b - a; if (Math.abs(d) < 1e-6) { if (a < lo || a > hi) return false; continue; } let u = (lo - a) / d, v = (hi - a) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 >= t1) return false; } return true; }
  /** 室內的光：積雲影子不進屋；燈一直亮著，白天由窗光補足 */
  light(night: number) {
    this.w.fx.haze(true, night);
    const w = this.w, e = w.env, L = w.post.look, G = w.fx.glow, M = w.lm, n = Math.min(1, night * 1.25); U.uClS.value.w = 0; U.uNight.value = .5 + .5 * n; const glass = this.def.ceil === 'glass'; e.hemi.intensity *= glass ? 1 : 1.04 + n * .25; e.hemi.color.lerp(this.tmp.set('#ffe9cf'), .35 + n * .15); e.hemi.groundColor.lerp(this.tmp.set('#d9b48c'), .5);
    U.uLampC.value.setRGB(1, .84 - n * .22, .62 - n * .32); const day = 1 - n; U.uPane.value.copy(U.uSkyH.value).lerp(this.tmp.set('#fff4dd'), .55).multiplyScalar(.16 + .5 * day); U.uFill.value.set(glass ? '#a9b8a6' : '#fff0d0').multiplyScalar(this.def.dome === 'snow' ? .2 + .12 * day : .13 + .6 * day); L.shaft = Math.max(L.shaft, .05 * day); L.shaftR = 11; L.bloom *= .85;
    G.begin(); M.begin(); for (const p of this.parts) { const t = p.t, m = t.m; if (!m?.lamps.length || t.fade > .9 && !p.hide) continue; const N = Math.min(m.lamps.length, p.o ? 3 : 2); for (let i = 0; i < N; i++) { const l = m.lamps[i], [x, z] = w.local(t.p.x, t.p.z, t.ry, l[0] * t.s, l[2] * t.s), y = t.p.y + l[1] * t.s; if (t.fade < .5) G.add(x, y, z, Math.max(.05, Math.min(.12, l[3])), this.nav.height(x, z) + .012, .35 + .5 * n); M.add(x, y, z, 2.5, (.3 + .62 * n) / Math.sqrt(N)); } } G.end(); if (day > .05) for (const l of this.lights) M.add(l.x, l.y, l.z, l.R, day * .4);
  }
  // ── 點選 ──
  pick(o: THREE.Vector3, d: THREE.Vector3, best: Hit | null, bt: number): Hit | null {
    const ox = o.x - OX, oz = o.z - OZ; const box = (s: Solid): number | null => { const r = (x: number, z: number): [number, number] => [x * s.c - z * s.s, x * s.s + z * s.c]; const [ax, az] = r(ox - s.p.x, oz - s.p.z), [dx, dz] = r(d.x, d.z), k = .02; let t0 = 0, t1 = 1e9; for (const [a, v, lo, hi] of [[ax, dx, -s.hw - k, s.hw + k], [o.y, d.y, s.y0 - k, s.y1 + k], [az, dz, -s.hd - k, s.hd + k]]) { if (Math.abs(v) < 1e-7) { if (a < lo || a > hi) return null; continue; } let u = (lo - a) / v, q = (hi - a) / v; if (u > q) [u, q] = [q, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, q); if (t0 > t1) return null; } return t0; };
    for (const p of this.parts) { const s = p.o; if (!s || s.f.flat || p.t.fade > .95) continue; const t = box(s); if (t === null || t >= bt) continue; if (s.f.act) { bt = t; best = { kind: 'furn', x: p.t.p.x, z: p.t.p.z, o: s }; } else if (!s.f.wall || s.hd > .1) { bt = t; const X = o.x + d.x * t, Z = o.z + d.z * t; best = { kind: 'ground', x: X, z: Z }; } }
    const D = this.def, f = this.nav.front, t = (f + .05 - oz) / d.z; if (t > 0 && t < bt + .3) { const x = ox + d.x * t, y = o.y + d.y * t; if (Math.abs(x - D.door.x) < D.door.w / 2 && y > -.05 && y < 1.08) best = { kind: 'exit', x: OX + D.door.x, z: OZ + f }; } return best;
  }
  // ── 座位與貓窩 ──
  /** 最近而且沒有人或貓的座位 */
  seat(o: Solid): Seat | null { const m = this.w.mayor, l = this.nav.seats(o).filter(s => ![...this.w.cats.values(), this.host].some(c => c && c.inside && Math.hypot(c.x - s.x, c.z - s.z) < .22 && !c.held)); l.sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z)); return l[0] ?? null; }
  perch(): Perch | null { const m = this.w.mayor, h = this.host, l = this.nav.perches().filter(p => !this.w.spots.has(p.key) && !(m.sitting && Math.hypot(m.x - p.x, m.z - p.z) < .34) && !(h && Math.hypot(h.x - p.x, h.z - p.z) < .26) && ![...this.w.cats.values()].some(c => c.inside && !c.moving && Math.hypot(c.x - p.x, c.z - p.z) < .24)); return l[Math.floor(Math.random() * l.length)] ?? null; }
  /** 請幾隻這座島的貓進來坐坐 */
  invite() { const w = this.w, l = [...w.cats.values()].filter(c => c.mood === 'free' && !c.inside && !c.held && c.a.loaded && c.id !== w.guest); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } for (const c of l.slice(0, this.def.cats)) { const p = this.perch(); c.leave(); c.stop(); c.hop = null; c.inside = true; if (p) { w.spots.set(p.key, c.id); c.spot = p.key; c.place(p.x, p.z, p.ry); c.lift = p.y - this.nav.height(p.x, p.z); c.apply(); c.act = 'spot'; const k = ['loaf', 'sit', 'sleep', 'groom'][Math.floor(Math.random() * 4)]; c.a.lookK = k === 'sleep' ? 0 : .5; c.a.play(k); c.t = 8 + Math.random() * 18; } else { const q = this.nav.random(); c.place(q[0], q[1], Math.random() * 6); c.act = 'idle'; c.t = 1; } } }
  /** 鑽進被窩：換上蓋著人的那一床被子 */
  cover(o: Solid) { this.uncover(); this.quilt = this.w.town.add('in-quilt', OX + o.p.x, o.y0 + (o.p.m === 'bunk' ? .24 : .03), OZ + o.p.z, { ry: o.p.r * Math.PI / 180, tag: 'room', indoor: 1 }); }
  uncover() { if (this.quilt) { this.w.town.remove(this.quilt); this.quilt = null; } }
  dispose() { this.gone = true; this.w.fx.haze(false); this.uncover(); for (const p of this.parts) this.w.town.remove(p.t); this.parts = []; this.host?.a.dispose(); this.host = null; U.uPane.value.setRGB(0, 0, 0); U.uFill.value.setRGB(0, 0, 0); U.uLampC.value.setRGB(1, .6, .28); }
  /** 可以互動的家具 */
  acts() { return this.nav.solids.filter(o => o.f.act); }
  /** 讓整個房間剛好放進畫面 */
  frame(aspect: number, pitch = .66) { const d = this.def, yaw = d.door.x > .3 ? -.42 : .42, s = Math.sin(.42), c = Math.cos(.42), W = d.w * c + d.d * s + .5, H = (d.w * s + d.d * c) * Math.sin(pitch) + d.h * Math.cos(pitch) + .5, k = 2 * Math.tan(15 * Math.PI / 180); return { x: OX, y: 0, z: OZ, yaw, pitch, dist: Math.max(H / k * 1.12, W / k / aspect / (aspect < .8 ? 1.35 : 1)), fov: 30 }; }
}
