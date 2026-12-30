// Made by Claude — 啟動：載入進度、登入狀態、標題、開場與遊戲迴圈
import './ui/style.css';
import { Save, dayOf, levelOf } from './engine/state';
import { Game } from './game/game';
import { Input } from './game/input';
import { cloud } from './game/cloud';
import { tzNow } from './game/store';
import { gachaScene } from './game/gacha';
import * as scenes from './game/scenes';
import * as panels from './game/panels';
import { h, hours } from './ui/dom';
import { initFit } from './ui/fit';

const load = document.querySelector('.load') as HTMLElement, prog = load.querySelector('i') as HTMLElement; const step = (v: number) => { prog.style.width = v * 100 + '%'; };
const g = new Game(document.getElementById('game') as HTMLCanvasElement);
/** 兩邊都有進度時，由玩家決定，不默默覆蓋 */
const choose = async (a: Save, b: Save): Promise<'guest' | 'cloud'> => { /* 開啟時就要選的話，載入畫面還在，視窗要移到它上面才看得到、按得到 */ document.body.classList.add('asking'); try { return await pick(a, b); } finally { document.body.classList.remove('asking'); } };
const pick = async (a: Save, b: Save): Promise<'guest' | 'cloud'> => { const row = (t: string, s: Save) => h('div.box', { style: { textAlign: 'left' } }, h('h4', null, t), h('p', null, `${s.name}・${levelOf(s.exp)} 級・${Object.keys(s.cats).length} 隻貓・${s.bld.filter(x => x.lv).length} 棟建築・專注 ${hours(s.exp)}`)); const r = await g.ui.ask('有兩份進度，要用哪一份？', [row('雲端的小鎮', b), row('這台裝置的小鎮', a), h('p.mut', { style: { marginTop: '10px', fontSize: '.92em' } }, '沒選到的那份會留一份備份在這台裝置。')], '用雲端的', '用這台裝置的'); if (r) return 'cloud'; return await g.ui.ask('確定嗎？', '雲端的小鎮會換成這台裝置的進度。', '確定', '改用雲端的') ? 'guest' : 'cloud'; };
let inGame = false;
/** 登入狀態改變時，讀取或離開雲端進度 */
async function account() { const u = cloud.user; if (u && g.st.uid !== u.id) { try { await g.st.login(u.id, choose); g.ui.toast('登入好了，進度會自動存到雲端', 'cloud'); } catch (e) { if (g.st.cached(u.id)) g.ui.toast('暫時連不上雲端，先顯示上次的小鎮', 'cloud', 'warn'); else g.ui.error(e); } g.ui.close(true); await enter(); } else if (!u && g.st.mode === 'cloud') { const old = cloud.expired; g.st.logout(old); if (old) await g.ui.ask('請重新登入', '這台裝置的登入已經失效。小鎮的進度還在雲端，重新登入就會回來。', '好', null); location.reload(); } }
/** 套用目前的存檔到世界；尚未開場者補上開場 */
async function enter() { if (!inGame) return; const s = g.st.s; if (!s.intro) { location.reload(); return; } g.w.save = s; await g.w.mayor.a.dress(s.look); g.w.setIsle(0); g.resetQuests(); g.begin(); await resume(); }
/** 領取尚未看過的成果與扭蛋 */
async function resume() { await g.do({ t: 'play' }, true); if (g.st.s.opt.tz !== tzNow()) await g.do({ t: 'opt', o: { tz: tzNow() } }, true); const s = g.st.s; if (s.report && !s.focus) await g.held(() => g.focus.report(g.st.s.report!, true)); for (const d of [...g.st.s.pend]) { await gachaScene(g, d); await g.do({ t: 'ackDraw', k: d.k }, true); } if (g.st.s.focus) { g.focus.tick(); if (g.st.s.focus && g.now < g.st.s.focus.start + g.st.s.focus.dur * 60000) { g.focus.notify(); await g.focus.show(); } } }
async function boot() {
  step(.15); cloud.init(); step(.3); const me = cloud.user; if (me) { try { await g.st.login(me.id, choose); } catch (e) { /* 登入已失效時回到訪客模式；連不上又沒有上次的進度時請玩家重試，不要默默開一個新的小鎮 */ if (cloud.user && !g.st.cached(me.id)) throw e; } } step(.45); const s = g.st.s; g.applyOpt(); let t = .45; const iv = setInterval(() => { t += (.95 - t) * .06; step(t); }, 120); await g.w.init(s.intro ? s : scenes.demoSave(s.look)); clearInterval(iv); g.season(); addEventListener('resize', () => { g.w.stale = true; }); new ResizeObserver(() => { g.w.stale = true; }).observe(g.w.canvas); g.w.stale = true; initFit(g); g.input = new Input(g); g.loop(); step(1); for (let i = 0; i < 80 && [...g.w.bv.values()].some(v => !v.t.m); i++) await new Promise(r => setTimeout(r, 60)); await new Promise(r => setTimeout(r, 250)); load.classList.add('out'); setTimeout(() => load.remove(), 700); cloud.on.push(() => { account(); });
  await scenes.titleScreen(g); inGame = true; const w = g.w; if (!g.st.s.intro) { await scenes.intro(g); await g.ui.wipe(async () => { w.visit = false; w.save = g.st.s; w.setIsle(0); w.env.hold = .3; await new Promise(r => setTimeout(r, 500)); }); document.body.classList.add('quiet'); await scenes.creator(g, true); document.body.classList.remove('quiet'); w.env.hold = null; w.env.tod = .22; g.begin(); w.rig.god.dist = innerWidth < innerHeight ? 13 : 12; await g.do({ t: 'play' }, true); await g.do({ t: 'opt', o: { tz: tzNow() } }, true); setTimeout(() => { if (!g.lock) g.questTap(); }, 1500); } else { w.env.hold = null; w.env.tod = .3; if (w.save !== g.st.s) { w.save = g.st.s; w.setIsle(0); } g.begin(); await resume(); }
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { g.st.flush(); g.au.setDuck(0); } else { g.au.setDuck(1); g.last = performance.now(); g.st.refresh(); g.focus.tick(); } }); /* 手機和平板同時開著時，定時看另一台有沒有新的變化 */ setInterval(() => { if (document.visibilityState === 'visible' && navigator.onLine && !g.hold && !g.lock && !g.edit.on && !g.fitting) g.st.refresh(); }, 10000); addEventListener('online', () => g.st.flush().then(() => g.st.refresh())); addEventListener('offline', () => { if (g.st.mode === 'cloud') g.ui.toast('目前離線，恢復後會自動同步', 'cloud'); }); addEventListener('storage', e => { if (g.st.mode === 'guest' && e.key === 'cat-town-claude/guest' && e.newValue) { try { g.st.s = JSON.parse(e.newValue); for (const f of g.st.on) f(); } catch { /* 忽略 */ } } }); addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('kb'); }); void dayOf; void panels;
boot().catch(e => { console.error(e); load.replaceChildren(h('div.in', null, h('p', { style: { textAlign: 'center', lineHeight: '1.8', padding: '0 24px' } }, /webgl/i.test(String(e)) ? '這個瀏覽器無法顯示 3D 畫面。請更新瀏覽器，或開啟硬體加速後再試一次。' : '載入時遇到問題，請確認網路後重新整理。'), h('button.btn.main', { onclick: () => location.reload() }, '重新整理'))); });
if (import.meta.env.PROD && 'caches' in window) caches.delete('cat-town-models').catch(() => { }); /* 舊版快取沒有版本標記，清掉 */
if (import.meta.env.PROD && 'serviceWorker' in navigator) import('./game/update').then(m => m.autoUpdate(g)).catch(() => { }); if (import.meta.env.DEV) (window as any).G = g;
