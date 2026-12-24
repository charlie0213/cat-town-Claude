// Made by Claude — 自動更新：網頁一直開著也會定時檢查新版，存好進度後在不打擾的時候換上
import { registerSW } from 'virtual:pwa-register';
import type { Game } from './game';
export function autoUpdate(g: Game) {
  let ready = false; const swap = async () => { if (!ready) return; const calm = g.mode === 'title' || (g.mode === 'town' && !g.lock && !g.mini && !g.hold && !g.tour && !g.edit.on && !g.st.s.focus), busy = document.visibilityState === 'visible' && (!calm || !!document.querySelector('.sheet, .modal')); if (busy) return; ready = false; if (document.visibilityState === 'visible') { g.ui.toast('小鎮有新版本，馬上幫你換上', 'check'); await new Promise(r => setTimeout(r, 2200)); } try { await g.st.flush(); } catch { /* 離線時，還沒同步的動作會留在這台裝置，重新開啟後補送 */ } location.reload(); };
  registerSW({ immediate: true, onNeedReload: () => { ready = true; swap(); setInterval(swap, 3000); }, onRegisteredSW: (_u, r) => { if (!r) return; const look = () => { if (navigator.onLine) r.update().catch(() => { }); }; setInterval(look, 10 * 60000); addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') look(); else swap(); }); } });
}
