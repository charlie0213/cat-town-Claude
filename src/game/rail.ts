// Made by Claude — 列車來的時候：進站運鏡、列車面板、旅客任務與祭典
import { EVENTS, Stop, TRAIN, TRAINS, TrainDef, costOf, hasStation, timetable, trainNow } from '../data/trains';
import { DECOR } from '../data/decor';
import { Kid, btn, h, ico, thumb } from '../ui/dom';
import { Game, sleep } from './game';
import * as panels from './panels';
import { outside } from './indoor';

const seen = new Set<number>();
/** 目前的班次；還沒蓋車站、或在別人的小鎮時沒有列車 */
export const here = (g: Game): Stop | null => g.visiting ? null : trainNow(g.st.s, g.now);
const live = (g: Game) => (g.st.s.rv ?? 1) >= 2;
const done = (g: Game, T: Stop | null) => { const R = g.st.s.rail; return T && R?.n === T.n ? R.ev : []; };
const mins = (ms: number) => Math.max(1, Math.ceil(ms / 60000));
const clock = (at: number, tz: number) => { const d = new Date(at + tz * 60000); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
/** 哪一天到站：今天、明天，或日期加星期 */
const day = (at: number, now: number, tz: number) => { const f = (t: number) => Math.floor((t + tz * 60000) / 864e5), k = f(at) - f(now), d = new Date(at + tz * 60000); return k === 0 ? '今天' : k === 1 ? '明天' : `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${'日一二三四五六'[d.getUTCDay()]}）`; };
/** 列車按鈕上的提示數字：還有幾個活動 */
export const left = (g: Game) => { const T = here(g); return T && live(g) ? EVENTS.length - done(g, T).length : 0; };
export const saleText = (T: Stop) => `${TRAIN[T.id].hotName}半價，其他八折`;

let loading = -1, ready = -1;
/** 每半秒看一次：該進站、停著、還是該開走 */
export function tick(g: Game) {
  const w = g.w, R = w.rail; if (g.mode !== 'town' || g.visiting || w.isle || !R.on) return; const T = here(g);
  if (!T) { if (R.state === 'here' || R.state === 'in') { endPlay(g); g.ui.toast(`${R.def!.name}開走了。下一班：${nextText(g)}`, 'train'); R.depart(); g.changedHud(); } return; }
  if (R.n === T.n && R.state) return; if (R.state === 'out') return; if (R.state) { R.depart(); return; }
  if (seen.has(T.n)) { R.park(T.id, T.n); return; } if (g.lock || g.ui.busy || g.edit.on || g.mini) return; /* 等玩家忙完再進站，才看得到動畫 */ /* 先把列車與攤位的模型載好，才不會對著空空的雲 */ if (ready !== T.n) { if (loading !== T.n) { loading = T.n; const D = TRAIN[T.id]; Promise.race([w.preload([...new Set(D.cars.map(c => c[0])), ...Object.values(TRAIN).map(t => t.stall), 'fest-drum']), sleep(15000)]).then(() => { ready = T.n; }); } return; }
  seen.add(T.n); arrival(g, T);
}
export async function arrival(g: Game, T: Stop) {
  const w = g.w, R = w.rail, D = TRAIN[T.id]; R.arrive(T.id, T.n); g.changedHud(); const watch = !g.focus.full && !w.room && !g.carry && !g.ui.sheet && !g.ui.reduce; if (!watch) { g.ui.toast(`${D.name}要進站了！${live(g) ? saleText(T) : ''}`, 'train'); return; }
  await g.scene(async () => {
    let skip = false; const el = h('div.full', { style: { pointerEvents: 'none' } }, h('div.skip', { style: { pointerEvents: 'auto' } }, btn('跳過', () => { skip = true; }, { i: 'next' }))); g.ui.over.append(el); const tall = innerWidth < innerHeight; let t = 0, shot = -1, V = { yaw: 0, pitch: 0, dist: 0 }; const hold = g.onFrame;
    /* 一：在雲上迎面看它滑下來；二：站在鐵軌盡頭看它越開越近；三：貼著車頭看它煞車停好；四：回到車站正面，旅客下車、攤位擺出來 */
    const RT = R.route!, S0 = w.rig, F = Math.atan2(-RT.n[0], -RT.n[1]), CUT = [0, 5.2, 9.3, 13.7], go = (p: number[], yaw: number, pitch: number, dist: number, fov: number, k: number, cut: boolean) => { S0.cine = { x: p[0], y: p[1], z: p[2], yaw, pitch, dist, fov }; S0.cineK = k; if (cut) S0.cur = { ...S0.cine }; };
    g.onFrame = dt => { t += dt; let n = 0; while (n < 3 && t >= CUT[n + 1]) n++; const cut = n !== shot, k = t - CUT[n]; shot = n;
      if (n === 0) { const H = R.head, q = k / 5.2; go([H.x, H.y + .6, H.z], H.ry + (tall ? .46 : .62) - q * .22, .1 + q * .08, (tall ? 10.5 : 6.6) - q * 1.2, 42, 14, cut); }
      else if (n === 1) { const u = Math.min(18, 1.4 + R.left * .66), d = tall ? 9.5 : 7.5; if (cut) V = R.view([R.spot(18), R.spot(10), R.spot(6), R.spot(2.8)], [[R.out(.24), .15, d], [R.out(.42), .2, d], [R.out(.65), .22, d], [R.out(-.35), .24, d], [R.out(.9), .26, d]]); go(R.spot(u, .75), V.yaw - k * .012, V.pitch, V.dist, 42, 9, cut); }
      else if (n === 2) { const d = tall ? 11.5 : 7.6; if (cut) V = R.view([R.spot(1.8), R.spot(4.5)], [[R.out(.6), .16, d], [R.out(.85), .2, d], [R.out(.42), .2, d], [R.out(1.15), .24, d], [R.out(-.5), .26, d]]); go(R.spot(R.left + (tall ? 1.5 : 1.9), .72), V.yaw + k * .035, V.pitch, V.dist - k * .12, 40, 9, cut); }
      else { const d = (tall ? 15.5 : 11.5) + RT.up * 1.2, p = [RT.front[0] + RT.n[0] * .4, RT.y + .9 + RT.up * .4, RT.front[1] + RT.n[1] * .4]; if (cut) V = R.view([[p[0], RT.y + .9, p[2]]], [[F + .38, .3, d], [F - .38, .3, d], [F + .1, .34, d], [F + .75, .36, d], [F - .75, .36, d]]); go(p, V.yaw - k * .03, V.pitch, V.dist, 40, 6, cut); } };
    g.onFrame(0); setTimeout(() => { if (!skip) g.ui.banner(D.name, D.kind); }, 1200); const end = 17400; for (let k = 0; k < end && !skip && (R.state === 'in' || R.state === 'here'); k += 80) await sleep(80); g.onFrame = hold; el.remove();
  }); w.rig.release(); const G = w.rig.god; G.x = R.mid.x * .5 + R.route!.front[0] * .5; G.z = R.mid.z * .5 + R.route!.front[1] * .5; if (G.dist > 18) G.dist = 15; g.ui.toast(live(g) ? `${D.fest}開始了！${saleText(T)}，停到 ${clock(T.end, g.st.s.opt.tz)}` : `${D.name}停靠中`, 'train'); }

// ── 列車面板 ──
export function openTrain(g: Game) {
  g.ui.open('train', '雲上鐵道', () => {
    const s = g.st.s, tz = s.opt.tz, T = here(g), D = T ? TRAIN[T.id] : null, ev = done(g, T), tix = s.rail?.tix ?? {}, ok = live(g); const sec = (i: string, t: string, r?: Kid) => h('div.sec', null, ico(i), t, r ? h('small', null, r) : null);
    const step = (k: number, title: string, text: string, act: string, on: () => void) => { const fin = ev.length > k, now = ev.length === k; return h('div.box', { class: fin ? 'fin' : now ? '' : 'wait' }, h('h4', null, ico(fin ? 'check' : ['cat', D!.play.icon, 'firework'][k]), title), h('p.mut', null, text), now ? h('div.row', null, btn(act, on, { c: 'main sm', i: 'paw' })) : null); };
    const next = timetable(g.now, tz, 7).filter(t => t.n !== T?.n).slice(0, 5);
    return [
      T && D ? [h('div.tcard', { style: { background: D.color } }, thumb(D.cars[0][0]), h('div', null, h('b', null, D.name), h('small', null, `${D.kind}・${D.fest}`), h('span', null, `停靠中，還有 ${mins(T.end - g.now)} 分鐘`))),
        ok ? h('div.box.sale', null, h('h4', null, ico('coin'), saleText(T)), h('p.mut', null, `限定品「${DECOR[D.gift].name}」也只有現在買得到。`), h('div.row', null, btn('去逛逛', () => panels.openBuild(g, D.hot[0]), { c: 'main sm', i: 'plus' }))) : h('p.mut', { style: { margin: '10px 2px' } }, '雲端還在更新，折扣和活動要等更新完成才會開始。'),
        ok ? [sec('firework', D.fest, `${ev.length}／3`), step(0, '迎接旅客', '下車的旅客想和鎮長打聲招呼。', '去打招呼', () => greet(g, T)), step(1, D.play.title, D.play.ask, g.railPlay ? '繼續幫忙' : '交給我', () => play(g, T)), step(2, D.fest, `${D.festText}。參加就能拿到今天的車票。`, '開始祭典', () => festival(g, T))] : null] : hasStation(s) ? h('p.mut', { style: { margin: '2px 2px 10px', lineHeight: '1.7' } }, `現在月台很安靜。下一班是${nextText(g)}。列車停靠時，裝飾會打折，還有祭典。`) : h('p.mut', null, '先把車站蓋好，列車才有地方停。'),
      sec('clock', '時刻表', '每週兩班，各停 2 小時'), h('div.tt', null, next.map(t => h('div', null, h('b', null, day(t.at, g.now, tz), h('small', null, clock(t.at, tz))), h('span', null, TRAIN[t.id].name, h('small', null, TRAIN[t.id].hotName + '半價'))))), h('p.mut', { style: { margin: '8px 2px 0' } }, '專注時列車剛好來了也不用急，結束後它會再等你 15 分鐘。'),
      ok ? [sec('quest', '車票', `共 ${Object.values(tix).reduce((a, b) => a + b, 0)} 張・每 5 張送扭蛋券`), h('div.grid', null, TRAINS.map(t => h('div.cell.tk', { style: tix[t.id] ? { borderColor: t.color } : {} }, thumb(t.cars[0][0], tix[t.id] ? '' : 'sil'), t.name, h('small', null, tix[t.id] ? '第一張送過紀念品' : `送${DECOR[t.gift].name}`), tix[t.id] ? h('span.n', null, '×' + tix[t.id]) : null)))] : null,
      T && g.w.isle === 0 && g.w.rail.on && g.w.rail.state === 'here' ? h('div.row', { style: { marginTop: '14px' } }, btn('再看一次進站', () => { g.ui.close(true); endPlay(g); g.w.rail.depart(); g.w.rail.clearTrain(); arrival(g, T); }, { i: 'eye', c: 'wide' })) : null];
  }, { c: 'tall' });
}
async function toStation(g: Game) { if (g.w.isle) await g.travel(0); if (g.w.room) await outside(g); const T = here(g), R = g.w.rail; for (let i = 0; i < 80 && T && R.state !== 'here'; i++) { if (!R.state) { seen.add(T.n); R.park(T.id, T.n); } await sleep(200); } return R.state === 'here'; }
const claim = async (g: Game, T: Stop, e: string) => g.do({ t: 'rail', n: T.n, e });
/** 活動一：跟下車的旅客打招呼 */
async function greet(g: Game, T: Stop) {
  g.ui.close(true); if (!await toStation(g) || g.lock) return; const w = g.w, D = TRAIN[T.id]; for (let i = 0; i < 24 && w.rail.riders.length < 3; i++) await sleep(150); const L = w.rail.riders.slice(0, 3), m = w.mayor;
  await g.scene(async () => { m.cancel(); const [x, z] = w.nav.near(...w.rail.clearing(.62, w.rail.route!.front)); m.place(...w.nav.near(x + .4, z + .1), -Math.PI / 2 + .5); L.forEach((c, i) => { c.hold(); const p = w.nav.near(x - .5 + i * .34, z + .15 + i * .3); c.place(p[0], p[1]); c.toward(x + .4, z + .1); c.a.pop(); }); w.rig.play({ x: x - .02, y: .42, z: z + .3, yaw: .62, pitch: .2, dist: innerWidth < innerHeight ? 5.4 : 3.9, fov: 36 }, 2.4); await sleep(700); m.act('bow'); await g.talk('stationmaster', [D.hello]); for (const [i, c] of L.entries()) { c.a.play('happy'); w.sound('meow', c, .7); await g.talk(c.id, [D.talk[i % D.talk.length]]); w.fx.hearts(c.pos.clone().setY(c.y + .36), 2); c.a.play('sit'); } m.act('wave'); await sleep(500); for (const c of L) c.release(); });
  w.rig.release(); const r = await claim(g, T, 'hello'); if (r) { g.au.play('quest'); if (r.coins) g.ui.toast(`旅客塞給你 ${r.coins} 枚金幣`, 'coin'); g.changedHud(); openTrain(g); } }
/** 活動二：在小鎮裡幫忙，每款列車不一樣 */
export async function play(g: Game, T: Stop) {
  g.ui.close(true); if (!await toStation(g)) return; const w = g.w, P = TRAIN[T.id].play; if (!g.railPlay) { g.railPlay = { n: T.n, got: [] }; const c = w.rail.riders[0]; await g.talk(c?.id ?? 'stationmaster', [P.ask]); } if (g.railPlay.n !== T.n) g.railPlay = { n: T.n, got: [] }; setPlay(g, T); const f = w.markers.find(m => m.id.startsWith('rail-')); if (f) g.look(f, 12); g.ui.toast(`${P.title}：點一點發亮的地方`, P.icon); }
function setPlay(g: Game, T: Stop) {
  const w = g.w, P = TRAIN[T.id].play, S = g.railPlay!; if (w.markers.some(m => m.id.startsWith('rail-'))) return; w.spread(P.n, { near: w.rail.route!.front, r: 9, gap: 1.5 }).forEach((p, k) => { if (S.got.includes(k)) return; let used = false; w.addMarker({ id: 'rail-' + k, model: P.from, x: p[0], z: p[1], y: 0, label: P.label, icon: P.icon, r: .45, bub: P.icon, s: P.from === 'prop-cushion' ? 1.2 : 1, act: async () => {
    if (used) return; used = true; const m = w.mayor; m.face = Math.atan2(p[0] - m.x, p[1] - m.z); m.act(P.act, P.act === 'water' ? { hold: 'prop-watering-can' } : {}); g.au.play(P.snd, .8); await sleep(650); w.rmMarker('rail-' + k); const y = w.nav.height(p[0], p[1]); if (T.id === 'night') { w.rail.lantern(p[0], p[1], y + .4); w.fx.sparkle(m.pos.clone().setY(y + .6), 10); } else if (P.to) { const t = w.town.add(P.to, p[0], y, p[1], { lit: 1, tag: 'scene', ry: Math.random() * 6 }); w.pop(t); w.fx.sparkle(t.p.clone().setY(y + .3), 10); if (T.id === 'leaf') w.fx.emit('petal', p[0], y + .4, p[1], { n: 12, c: ['#f8c9d2', '#fff0b8'], v: .6, up: 1, g: 1, life: 1.8 }); if (T.id === 'neko') { const c = [...w.rail.riders].sort((a, b) => a.dist(t.p as any) - b.dist(t.p as any))[0]; if (c && c.mood === 'free') { c.hold(); c.go(p[0] + .2, p[1] + .1, { then: () => { c.a.play('eat'); setTimeout(() => c.release(), 3500); } }); } } setTimeout(() => { w.fx.dust(t.p, 6); w.town.remove(t); }, 9000); }
    S.got.push(k); if (S.got.length < P.n) { g.ui.toast(`${P.title}　${S.got.length}／${P.n}`, P.icon); return; } g.railPlay = null; const r = await claim(g, T, 'play'); if (!r) return; g.au.play('done'); const c = w.rail.riders[0]; await g.talk(c?.id ?? 'stationmaster', [P.done]); if (r.coins) g.ui.toast(`收到 ${r.coins} 枚金幣，祭典可以開始了`, 'coin'); g.changedHud(); openTrain(g); } }); }); }
/** 去別的島再回來時，沒做完的繼續 */
export function resume(g: Game) { const T = here(g); if (g.railPlay && T && g.railPlay.n === T.n && g.w.isle === 0) setPlay(g, T); }
export function endPlay(g: Game) { g.w.clearMarkers('rail-'); g.railPlay = null; }
/** 活動三：祭典 */
export async function festival(g: Game, T: Stop) {
  g.ui.close(true); if (!await toStation(g) || g.lock) return; const w = g.w, R = w.rail, D: TrainDef = TRAIN[T.id], night = T.id === 'sl' || T.id === 'night'; let r: any;
  await g.held(async () => { await g.scene(async () => {
    const keep = g.timeHold; g.timeHold = w.env.hold = night ? .82 : T.id === 'cargo' ? .64 : .4; g.festival = true; const at = R.stall?.p ?? { x: R.route!.front[0], y: 0, z: R.route!.front[1] }, cx = at.x, cz = at.z + 1.2, tall = innerWidth < innerHeight; const L = [...R.riders, ...w.cats.values(), ...w.npcs.filter(n => !R.riders.includes(n))].filter((c, i, a) => a.indexOf(c) === i && !c.held).slice(0, 10); const parade = T.id === 'neko';
    L.forEach((c, i) => { c.hold(); const p = parade ? w.nav.near(cx - 2.6 + i * .5, cz + .5) : w.nav.near(cx + Math.sin(-1.2 + (i % 5) * .6) * (1 + Math.floor(i / 5) * .6), cz + .1 + Math.cos(-1.2 + (i % 5) * .6) * (.8 + Math.floor(i / 5) * .6)); c.place(p[0], p[1], parade ? Math.PI / 2 : Math.atan2(at.x - p[0], at.z - p[1])); c.a.pop(); }); const mp = w.nav.near(cx + (parade ? 2.4 : .1), cz + (parade ? .5 : 1.7)); w.mayor.cancel(); w.mayor.place(mp[0], mp[1], parade ? Math.PI / 2 : Math.PI);
    w.rig.play({ x: cx * .6 + R.mid.x * .4 + .4, y: w.nav.height(cx, cz) + .55, z: cz * .6 + R.mid.z * .4 + .5, yaw: .5, pitch: .25, dist: tall ? 16 : 11, fov: 40 }, 1.5); g.ui.banner(D.fest, D.festText); g.au.play('taiko'); await sleep(2000); const C = { sl: ['#ffd98a', '#ffb27a', '#fff3cf'], leaf: ['#f8c9d2', '#fff0b8', '#dccaf0', '#b7cc88'], neko: ['#ffb27a', '#f59a9f', '#a9cfd6', '#f3d488'], night: ['#cfe0ff', '#ffe9a8', '#dccaf0'], cargo: ['#f3d488', '#e9a08f', '#b7cc88'] }[T.id]; let stop = false, boost = 0; const boom = () => { w.fx.firework(cx - 9 + Math.random() * 11, .3, cz - 8 - Math.random() * 7, 5.5 + Math.random() * 3, C[boost++ % C.length], night); };
    const bt = h('div.actn.keep', { style: { position: 'absolute', bottom: '32px', display: 'flex', gap: '8px' } }, btn(T.id === 'night' ? '再放一盞' : '一起歡呼', () => { w.mayor.act('cheer'); g.au.play(T.id === 'night' ? 'shine' : 'whistle'); if (T.id === 'night') R.lantern(cx + (Math.random() - .5) * 3, cz + (Math.random() - .5) * 2, .8); else boom(); }, { i: 'firework', c: 'main big' }), btn('結束', () => { stop = true; }, { c: 'big' })); g.ui.root.append(bt); w.mayor.a.play('cheer');
    if (parade) { const go = (c: any, i: number) => { const lap = [[cx + 3, cz + .5], [cx + 3, cz + 2.2], [cx - 2.4, cz + 2.2], [cx - 2.4, cz + .5]], n = (k: number) => { if (stop || c.mood !== 'script') return; const p = w.nav.near(lap[k % 4][0], lap[k % 4][1]); c.go(p[0], p[1], { speed: .62, then: () => n(k + 1) }); }; setTimeout(() => n(0), i * 60); }; L.forEach(go); }
    for (let i = 0; i < 32 && !stop; i++) { if (!parade) L.forEach((c, k) => { if ((i + k) % 5 === 0) c.a.play(['happy', 'sit', 'happy', 'eat', 'happy'][(i + k) % 5]); }); if (i % 2 === 0) { g.au.play('taiko', .7); if (R.drum) w.pop(R.drum, .06); } if (i % 8 === 4) g.au.play('trainhorn', .45);
      if (T.id === 'night') { if (i % 2 === 0) R.lantern(cx - 3 + Math.random() * 6, cz - 1.5 + Math.random() * 3, .7); if (i % 9 === 3) boom(); } else if (T.id === 'sl') { if (i % 3 === 1) boom(); } else { if (i % 5 === 2) boom(); w.fx.emit(parade ? 'paw' : 'petal', cx + (Math.random() - .5) * 6, 2.8, cz + (Math.random() - .5) * 4, { n: parade ? 3 : 8, c: C, v: .4, up: -.15, life: 3.2 }); if (T.id === 'cargo' && i % 6 === 0) w.fx.confetti(at instanceof Object && 'clone' in at ? (at as any).clone().setY(1.5) : w.mayor.pos.clone().setY(1.2), 30); }
      if (w.rig.cine) w.rig.cine.yaw += .009; await sleep(540); }
    stop = true; bt.remove(); g.festival = false; for (const c of L) { c.stop(); if (c.id === 'stationmaster') { const p = w.masterSpot(); c.place(p[0], p[1], .3); c.mood = 'script'; c.a.play('sit'); } else c.release(); } w.mayor.cancel(); g.timeHold = keep; w.env.hold = keep; }); r = await claim(g, T, 'fest'); }); w.rig.release(); if (r && !r.again) { await g.ui.reward(`${D.name}的車票`, r, r.decor ? `第 1 張車票！附上紀念品「${DECOR[D.gift].name}」。` : `第 ${r.n} 張車票，收好了。`); } g.changedHud(); }
export const nextText = (g: Game) => { const t = timetable(g.now, g.st.s.opt.tz, 1)[0]; const tz = g.st.s.opt.tz; return `${day(t.at, g.now, tz)} ${clock(t.at, tz)} 的${TRAIN[t.id].name}`; };
export const priceOf = (g: Game, id: string) => costOf(g.st.s, id, g.now);
