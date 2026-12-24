// Made by Claude — 進出房子，以及在屋裡能做的事
import * as THREE from 'three';
import { BUILDING } from '../data/buildings';
import { SHRINE } from '../data/shrines';
import { ROOM, turn } from '../data/rooms';
import { Bld, sizeOf } from '../engine/state';
import { OX, OZ, RoomView, liftOf } from '../world/room';
import { Solid, gap } from '../world/roomnav';
import { btn, h, ico } from '../ui/dom';
import type { Bub } from '../ui/ui';
import * as panels from './panels';
import * as scenes from './scenes';
import { Game, Todo, sleep } from './game';

const any = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)]; const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
let busy = false, using = false;
/** 店裡賣的東西拿在手上的樣子；吃的喝的才會送到嘴邊 */
const GOODS: Record<string, [string, string]> = { taiyaki: ['drink', 'prop-taiyaki'], fishstall: ['look', 'prop-fish'], bookshop: ['bookread', 'prop-old-book'], teahouse: ['drink', 'prop-tea-cup'], yatai: ['drink', 'prop-tea-cup'], kamakura: ['drink', 'prop-treat'], bamboohut: ['drink', 'prop-tea-cup'], observatory: ['bookread', 'prop-letter'] };
export const canEnter = (b?: Bld | null) => !!b && !!b.lv && !!ROOM[b.id];
/** 門口外側的位置與面向屋內的方向 */
export function porch(g: Game, b: Bld): [number, number, number, number] { const v = g.w.bv.get(b.k)!, D = BUILDING[b.id].door, [, d] = sizeOf('b', b.id, 0), p = g.w.local(v.cx, v.cz, v.ry, D[0], Math.max(d / 2 + .3, D[1] + .25)), n = g.w.nav.near(p[0], p[1]); return [n[0], n[1], v.ry + Math.PI, Math.hypot(n[0] - p[0], n[1] - p[1])]; }
/** 走到門口再進去；中途改走別處就不進去 */
export async function enter(g: Game, b: Bld) {
  const w = g.w; if (busy || g.lock || w.room || !canEnter(b) || !w.bv.has(b.k)) return; const load = RoomView.load(b.id, b.lv).catch(() => null); const [x, z, ry] = porch(g, b); if (!await g.reach(x, z, { near: .3 })) return; if (busy || g.lock || w.room) return; w.mayor.face = ry; await sleep(240); await into(g, b, load);
}
async function into(g: Game, b: Bld, load: Promise<string[] | null>) {
  const w = g.w; if (busy) return; busy = true; g.lock++; g.ui.close(true); const slow = setTimeout(() => g.ui.toast('正在開門，等一下下', 'door'), 1800);
  try { await g.ui.wipe(async () => { const r = await Promise.race([load, sleep(25000).then(() => null)]); clearTimeout(slow); const now = g.s.bld.find(x => x.k === b.k); if (!r || !now || !canEnter(now) || g.edit.on) { g.ui.toast('門打不開，請確認網路後再試一次', 'door', 'warn'); return; } w.enterRoom(now, r); const R = w.room as RoomView | null; for (let i = 0; i < 80 && R && (R.parts.some(p => !p.t.m) || R.def.host && !R.host); i++) await sleep(50); await sleep(260); }); } finally { clearTimeout(slow); busy = false; g.lock--; g.drawHud(); }
}
export async function leave(g: Game) { const w = g.w; if (!w.room || busy) return; busy = true; g.lock++; g.ui.close(true); try { await g.ui.wipe(async () => { w.leaveRoom(); await sleep(220); }); } finally { busy = false; g.lock--; g.drawHud(); } }
/** 需要在小鎮進行的事開始前，先回到門外 */
export async function outside(g: Game) { for (let i = 0; i < 300 && busy; i++) await sleep(100); if (g.w.room) await leave(g); }
/** 走出門口就離開 */
export function watch(g: Game) { const R = g.w.room, m = g.w.mayor; if (R && !busy && !g.lock && !g.ui.talking && m.v > .05 && R.nav.leaving(m.x, m.z)) leave(g); }
export function toDoor(g: Game) { const R = g.w.room; if (!R || g.lock) return; const p = R.nav.near(OX + R.def.door.x, OZ + R.nav.front - .02); g.goTo(p[0], p[1], () => leave(g)); }
const top = (o: Solid) => V(OX + o.p.x, o.y1, OZ + o.p.z);
function burst(g: Game, o: Solid, k: string) { const F = g.w.fx, p = top(o); if (k === 'steam') F.emit('puff', p.x, p.y + .05, p.z, { n: 6, c: ['#fffaf6', '#f1e9f2'], up: .3, v: .1, life: 2.2, grow: 1.8, s: .24 }); else if (k === 'note') F.emit('note', p.x, p.y + .22, p.z, { n: 3, c: ['#8472ad', '#d08a4b', '#7f9d5f'], up: .45, v: .25, life: 1.8 }); else if (k === 'heart') F.hearts(p, 3); else if (k === 'drop') F.emit('drop', p.x, p.y + .12, p.z, { n: 12, c: '#cfe8ee', up: .5, v: .3, g: 2.2, life: .9 }); else if (k === 'star') F.emit('star', p.x, p.y + .15, p.z, { n: 9, c: ['#ffe9a8', '#fff'], up: .5, v: .4 }); else F.sparkle(p.setY(p.y + .1), 10); }
/** 有貓佔著位子時，請牠讓一讓 */
async function shoo(g: Game, x: number, z: number, r: number) {
  const w = g.w, R = w.room!, l = [...w.cats.values()].filter(c => c.inside && !c.held && c.mood !== 'script' && Math.hypot(c.x - x, c.z - z) < r); if (!l.length) return true;
  for (const c of l) { let p = R.nav.random([c.x, c.z], 3); for (let i = 0; i < 12 && Math.hypot(p[0] - x, p[1] - z) < .7; i++) p = R.nav.random([c.x, c.z], 3); c.leave(); c.stop(); c.act = 'walk'; c.t = 12; c.react = 20; c.go(p[0], p[1], { then: () => { c.a.play('idle'); c.act = 'idle'; c.t = 2 + Math.random() * 3; } }); } w.sound('meow', l[0], .5); g.ui.toast('貓讓出了位子', 'cat'); for (let i = 0; i < 24 && l.some(c => c.hop || Math.hypot(c.x - x, c.z - z) < r + .06); i++) await sleep(100); return w.room === R && !g.lock;
}
/** 坐到家具上；坐好後才發出聲音與說話 */
async function sitOn(g: Game, o: Solid, then?: () => void) {
  const w = g.w, R = w.room!, m = w.mayor, a = o.f.act!, q = R.nav.seats(o).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0]; if (!R.seat(o) && q && !await shoo(g, q.x, q.z, .24)) return; const s = R.seat(o); if (!s) { g.ui.toast('有貓先坐在這裡了', 'cat'); return; } if (m.sitting && Math.hypot(m.x - s.x, m.z - s.z) < .1) return; const at = R.nav.approach(s);
  m.sit(s.x, liftOf(s.clip, s.y, R.nav.height(s.x, s.z)), s.z, s.ry, s.clip, { at, then: () => {
    const id = m.seq; g.ev('sit', 's'); if (a.hold) { m.hand = true; m.a.hold(a.hold); } if (a.snd) g.au.play(a.snd, .7); if (a.say) g.say(m, any(a.say), 3200); g.bubble();
    if (a.k === 'bath') { g.au.play('splash'); w.fx.emit('drop', s.x + Math.sin(s.ry) * .3, s.y + .02, s.z + Math.cos(s.ry) * .3, { n: 10, c: '#dff1f2', up: .7, v: .35, g: 2.4, life: .8 }); w.fx.emit('puff', s.x + Math.sin(s.ry) * .3, s.y + .1, s.z + Math.cos(s.ry) * .3, { n: 7, c: '#fffaf6', s: .24, up: .3, v: .1, life: 2.4, grow: 1.8 }); g.ui.toast('水溫剛剛好。點地面就會站起來', 'bath'); }
    if (a.fx === 'note') (async () => { while (m.sitting && m.seq === id && w.room === R) { g.au.play('chime', .8); burst(g, o, 'note'); await sleep(1500 + Math.random() * 1100); } })(); then?.();
  } });
}
/** 鑽進被窩：躺好後蓋上被子 */
async function lieOn(g: Game, o: Solid) {
  const w = g.w, R = w.room!, m = w.mayor, a = o.f.act!, [x, z] = turn(o.p, 0, -.07), y = o.y0 + (o.p.m === 'bunk' ? .262 : .035), X = OX + x, Z = OZ + z, ry = o.p.r * Math.PI / 180; if (m.sitting && Math.hypot(m.x - X, m.z - Z) < .1) return; if ([...w.cats.values()].some(c => c.inside && !c.held && Math.hypot(c.x - X, c.z - Z) < .5 && c.lift > .02) && !await shoo(g, X, Z, .5)) return; const at = R.nav.approach({ x: X, z: Z, ry, o });
  m.sit(X, y - R.nav.height(X, Z), Z, ry, 'lie', { at, then: () => { const id = m.seq; R.cover(o); g.ev('sit', 's'); if (a.say) g.say(m, any(a.say), 3400); (async () => { while (m.sitting && m.seq === id && w.room === R) { await sleep(2600); if (m.sitting && m.seq === id && w.room === R) { const p = m.eye; w.fx.emit('zzz', p.x, p.y + .16, p.z, { n: 1, c: '#fffaf2', up: .28, v: .05, life: 2.4, s: .9 }); } } })(); } });
}
/** 參拜：鞠躬、拍手兩下、合掌許願；每座神社的聲音、光點與願望都不同 */
export async function worship(g: Game, id: string, still: () => boolean, at: [number, number, number]) {
  const S = SHRINE[id], m = g.w.mayor, F = g.w.fx, [x, y, z] = at; g.au.play('gong'); await m.act('bow'); if (!still()) return; m.act('pray'); const seq = m.seq; for (const t of [1150, 1750]) setTimeout(() => { if (still() && m.seq === seq) g.au.play('clap'); }, t); await sleep(2600); if (!still() || m.seq !== seq) return; if (S && S.snd !== 'gong') g.au.play(S.snd, .8);
  const k = S?.fx ?? 'star'; if (k === 'heart') F.hearts(new THREE.Vector3(x, y, z), 6); else if (k === 'drop') { F.emit('drop', x, y, z, { n: 18, c: ['#cfe8ee', '#a9d8e2'], up: .7, v: .5, g: 2, life: 1.1 }); F.emit('spark', x, y, z, { n: 10, c: ['#e6fbff', '#fff'], up: .4, v: .4, life: 1.6 }); } else if (k === 'spark') F.emit('spark', x, y, z, { n: 22, c: ['#ffd27a', '#ffe9a8', '#ffb38a'], up: .6, v: .55, life: 1.7, s: 1.6 }); else F.emit('star', x, y, z, { n: 14, c: ['#ffe9a8', '#fff', '#d9ccf2'], up: .5, v: .5 });
  g.say(m, any(S?.wish ?? ['希望今天也能慢慢來。', '希望大家都睡得好。', '希望下一次專注，也有貓陪。']), 3600); await sleep(1500);
}
/** 走近家具，做它能做的事 */
export async function use(g: Game, o: Solid) {
  const w = g.w, R = w.room, a = o.f.act, m = w.mayor; if (!R || !a || g.lock || g.ui.talking || using || busy) return; using = true;
  try {
    if (g.carry) { g.putDown(); await sleep(650); } if (a.k === 'sit' || a.k === 'bath') return await sitOn(g, o); if (a.k === 'lie') return await lieOn(g, o); if (a.k === 'talk') return void await hostTap(g);
    if (a.k === 'study') { if (g.visiting) return await sitOn(g, o); if (g.st.s.focus) return void g.focus.show(); return await sitOn(g, o, () => { if (w.room === R && !g.lock && !g.ui.sheet) panels.openFocus(g); }); }
    const p = R.nav.stand(o); if (!await g.reach(p.x, p.z, { near: .14 }) || w.room !== R || g.lock) return; m.face = Math.atan2(OX + o.p.x - m.x, OZ + o.p.z - m.z); if (o.f.w > .9 && !o.f.round) m.face = p.ry; await sleep(330); if (w.room !== R) return; const D = BUILDING[R.def.id];
    switch (a.k) {
      case 'buy': { if (!g.visiting) { const r = await g.do({ t: 'buy', k: R.k }); if (r) { g.au.play('coin'); g.ui.toast(`買了${D.goods}，點心 +${r.snack}`, 'fish'); } else return; } R.host?.greet(); if (R.host) g.say(R.host, any(['謝謝光臨！', '慢用喔。', '多給你一點。']), 2400); await m.act('bow', { speed: 1.4 }); if (w.room !== R) return; const G = GOODS[R.def.id]; if (G) { m.act(G[0], { hold: G[1] }); g.au.play(G[0] === 'drink' ? 'eat' : 'page'); } else m.act('cheer', { speed: 1.2 }); break; }
      case 'hotel': if (g.visiting) await hostTap(g); else panels.openHotel(g); break;
      case 'ride': await outside(g); await scenes.flight(g); break;
      case 'up': case 'star': { const b = g.s.bld.find(x => x.k === R.k), v = w.bv.get(R.k); if (!b || !v) return; await leave(g); await scenes.vista(g, v, a.k === 'star'); await into(g, b, RoomView.load(b.id, b.lv).catch(() => null)); const N = w.room as RoomView | null; if (N) { const q = N.nav.near(p.x, p.z); m.place(q[0], q[1], p.ry); } break; }
      case 'pray': { const q = top(o); await worship(g, R.def.id, () => w.room === R, [q.x, q.y + .1, q.z]); break; }
      default: { const t = o.p.m === 'food-bar' ? R : null; if (a.snd) g.au.play(a.snd, .9); if (a.fx) burst(g, o, a.fx); if (a.say) g.say(m, any(a.say), 3400); if (a.times) for (let i = 1; i < a.times; i++) setTimeout(() => { if (w.room === R && a.snd) g.au.play(a.snd, .8); }, i * 1500); if (t) for (const c of w.cats.values()) if (c.inside && c.mood === 'free' && Math.random() < .7) c.a.look = m.eye; await m.act(a.clip ?? 'look', { hold: a.hold, times: a.times }); }
    }
  } finally { using = false; }
}
export async function hostTap(g: Game) {
  const w = g.w, R = w.room, H = R?.host, m = w.mayor; if (!R || !H || g.lock || g.ui.talking) return; const p = R.nav.facing(H.x, H.z, H.ry); if (!await g.reach(p[0], p[1], { near: .14 }) || w.room !== R || g.lock) return; m.face = Math.atan2(H.x - m.x, H.z - m.z); H.greet(); if (!H.human) w.sound('meow', H); await sleep(240); await g.ui.talk(H.h.n, H.h.cat ? 'cat-' + H.h.cat : 'host-' + R.def.id, [any(H.h.say)]);
}
/** 俯瞰時，在重點家具上方顯示小提示 */
export function hints(g: Game) { const R = g.w.room, m = g.w.mayor; if (!R || g.w.rig.mode === 'walk' || m.sitting) return []; const L: (Bub & { h?: number })[] = [{ id: 'rmexit', x: OX + R.def.door.x, y: .55, z: OZ + R.nav.front + .1, icon: 'door', text: '出去', c: 'soft', on: () => toDoor(g) }]; return [...L, ...R.acts().filter(o => o.f.act!.hint).map(o => { const p = top(o); return { id: 'rm' + o.p.m + o.p.x + o.p.z, x: p.x, y: Math.min(R.def.h - .2, p.y + .16), z: p.z, icon: o.f.act!.i, c: 'soft', on: () => { use(g, o); } }; })]; }
/** 散步時，離自己最近、又在面前的那件事 */
export function todo(g: Game): Todo | null {
  const w = g.w, R = w.room, m = w.mayor; if (!R) return null; if (m.sitting) return { label: '站起來', icon: 'up', d: 0, act: () => m.stand() }; let b: Todo | null = null; const add = (label: string, icon: string, x: number, z: number, d: number, r: number, act: () => void) => { const a = Math.atan2(x - m.x, z - m.z) - m.ry, k = d - .16 * Math.cos(a); if (d < r && (!b || k < b.d)) b = { label, icon, d: k, act }; };
  for (const c of w.cats.values()) if (c.inside && !c.held) add(g.who(c.id).name, 'cat', c.x, c.z, Math.hypot(c.x - m.x, c.z - m.z) - .06, .62, () => g.touch({ kind: 'cat', id: c.id, x: c.x, z: c.z })); const H = R.host; if (H) add(H.h.n, H.human ? 'person' : 'cat', H.x, H.z, Math.hypot(H.x - m.x, H.z - m.z) - .45, .7, () => { hostTap(g); });
  for (const o of R.acts()) { const x = OX + o.p.x, z = OZ + o.p.z; add(o.f.act!.n, o.f.act!.i, x, z, Math.max(0, gap(o, m.x - OX, m.z - OZ)), .46, () => { use(g, o); }); } add('出去', 'door', OX + R.def.door.x, OZ + R.nav.front, Math.hypot(OX + R.def.door.x - m.x, OZ + R.nav.front - m.z) - .1, .5, () => { leave(g); }); return b;
}
export function hud(g: Game, cam: HTMLElement, view: HTMLElement, tilt: HTMLElement) { const R = g.w.room!, b = g.s.bld.find(x => x.k === R.k), n = b?.lv ?? 1; return [h('div.chipbar.room', null, h('span', null, ico('door'), BUILDING[R.def.id].name), h('span.lvs', { 'aria-label': n + ' 級' }, Array.from({ length: n }, () => ico('star')))), h('div.vbtn', null, cam, tilt, btn('出去', () => { g.au.play('tap'); toDoorOrLeave(g); }, { i: 'door', c: 'main out' }), view)]; }
function toDoorOrLeave(g: Game) { const R = g.w.room, m = g.w.mayor; if (!R || g.lock) return; if (Math.hypot(m.x - OX - R.def.door.x, m.z - OZ - R.nav.front) < .9 || m.busy) leave(g); else toDoor(g); }
