// Made by Claude — 進度存取：訪客存在這台裝置，登入後由雲端結算；兩者使用同一套規則
import { Act, RuleError, applyOnce, importSave } from '../engine/rules';
import { Save, newSave } from '../engine/state';
import { cloud } from './cloud';

const KEY = 'cat-town-claude/guest', QKEY = 'cat-town-claude/queue/', CKEY = 'cat-town-claude/cache/';
/** 需要雲端確認結果才算數的動作 */
const STRICT = new Set(['focus', 'focusEnd', 'gacha', 'claim', 'sideClaim', 'find', 'discover', 'collect', 'catDone', 'festival', 'seasonDone']);
export const uuid = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
export const tzNow = () => -new Date().getTimezoneOffset();
interface Item { a: string; t: Act; n: number }
export type Status = 'guest' | 'ok' | 'saving' | 'offline';
export class Store {
  s: Save; mode: 'guest' | 'cloud' = 'guest'; ver = 0; skew = 0; queue: Item[] = []; status: Status = 'guest'; on: (() => void)[] = []; onStatus: () => void = () => { }; onDropped: (m: string) => void = () => { }; private sending: Promise<void> | null = null; private wait = 0; uid = ''; fresh = false;
  constructor() { const g = Store.guest(); this.s = g ?? newSave(Date.now(), Math.floor(rnd() * 1e9), tzNow()); this.fresh = !g; }
  static guest(): Save | null { try { const t = localStorage.getItem(KEY); return t ? JSON.parse(t) : null; } catch { return null; } }
  now() { return Date.now() + this.skew; }
  private keep() { try { if (this.mode === 'guest') localStorage.setItem(KEY, JSON.stringify(this.s)); else { localStorage.setItem(CKEY + this.uid, JSON.stringify({ s: this.s, v: this.ver })); localStorage.setItem(QKEY + this.uid, JSON.stringify(this.queue)); } } catch { /* 儲存空間不足時仍可繼續遊玩 */ } }
  private emit() { this.keep(); for (const f of this.on) f(); } private stat(s: Status) { if (s !== this.status) { this.status = s; this.onStatus(); } }
  async act(t: Act): Promise<any> {
    const a = uuid(); if (this.mode === 'guest') { const o = applyOnce(this.s, a, t, { now: this.now(), rng: rnd, up: true }); this.s = o.s; this.emit(); return o.r; }
    if (STRICT.has(t.t)) { await this.flush(); if (this.queue.length) throw new RuleError('目前連不上雲端，請確認網路後再試一次'); const it = [{ a, t, n: 0 }]; const r = await this.send(it).catch(() => new Promise(f => setTimeout(f, 1200)).then(() => this.send(it))).catch(() => { throw new RuleError('目前連不上雲端，請確認網路後再試一次'); }); const x = r.results[0]; this.emit(); if (x.err) throw new RuleError(x.err); return x.r; }
    const o = applyOnce(this.s, a, t, { now: this.now(), rng: rnd }); this.s = o.s; this.queue.push({ a, t, n: 0 }); this.emit(); clearTimeout(this.wait); this.wait = window.setTimeout(() => this.flush(), this.queue.length > 12 ? 0 : 900); return o.r;
  }
  private async send(items: Item[]) { this.stat('saving'); try { const t0 = Date.now(); const r = await cloud.call('act', { items: items.map(i => ({ a: i.a, t: i.t })), ver: this.ver }); this.skew = r.now - (t0 + Date.now()) / 2; this.s = r.save; this.ver = r.ver; this.stat('ok'); return r as { results: { r?: any; err?: string }[] }; } catch (e) { this.stat('offline'); throw e; } }
  /** 依序送出尚未同步的動作；失敗會保留並稍後重試 */
  flush(): Promise<void> { if (this.mode !== 'cloud' || !this.queue.length) return this.sending ?? Promise.resolve(); if (this.sending) return this.sending.then(() => this.flush()); const run = async () => { while (this.queue.length) { const b = this.queue.slice(0, 20); try { const r = await this.send(b); this.queue.splice(0, b.length); const bad = r.results.find(x => x.err); if (bad) this.onDropped(bad.err!); for (const q of this.queue) try { this.s = applyOnce(this.s, q.a, q.t, { now: this.now(), rng: rnd }).s; } catch { /* 由雲端決定 */ } this.emit(); } catch { clearTimeout(this.wait); this.wait = window.setTimeout(() => this.flush(), 8000); break; } } }; this.sending = run().finally(() => { this.sending = null; }); return this.sending; }
  /** 登入：讀取雲端；若兩邊都有進度，交由玩家選擇 */
  async login(uid: string, choose: (g: Save, c: Save) => Promise<'guest' | 'cloud'>) { this.uid = uid; const t0 = Date.now(); const r = await cloud.call('load', { tz: tzNow() }); this.skew = r.now - (t0 + Date.now()) / 2; const g = Store.guest(); const played = g && g.intro; let s: Save = r.save, v: number = r.ver; if (played) { const has = r.save.intro; const pick = has ? await choose(g!, r.save) : 'guest'; if (pick === 'guest') { const x = await cloud.call('import', { save: { ...importSave(g, this.now()), rv: /* 後端還是舊規則時，存檔也要照舊規則走 */ r.save.rv }, ver: r.ver }); s = x.save; v = x.ver; } localStorage.setItem(KEY + '-backup', JSON.stringify(g)); localStorage.removeItem(KEY); } this.mode = 'cloud'; this.s = s; this.ver = v; try { this.queue = JSON.parse(localStorage.getItem(QKEY + uid) ?? '[]'); } catch { this.queue = []; } this.stat('ok'); this.emit(); await this.flush(); }
  /** 離線開啟時先顯示上次同步的畫面 */
  cached(uid: string) { try { const c = JSON.parse(localStorage.getItem(CKEY + uid) ?? 'null'); if (!c) return false; this.uid = uid; this.mode = 'cloud'; this.s = c.s; this.ver = c.v; this.queue = JSON.parse(localStorage.getItem(QKEY + uid) ?? '[]'); this.stat('offline'); return true; } catch { return false; } }
  async refresh() { if (this.mode !== 'cloud' || this.sending || this.queue.length) return; const v = this.ver, u = this.uid; try { const r = await cloud.call('load', { tz: tzNow() }); /* 等待時這台又有新動作，這份就是舊的，不能蓋上去 */ if (this.uid !== u || this.ver !== v || this.sending || this.queue.length) return; if (r.ver !== this.ver) { this.s = r.save; this.ver = r.ver; this.emit(); } this.stat('ok'); } catch { this.stat('offline'); } }
  /** keep：登入過期時保留還沒同步的動作，重新登入後會補送 */
  logout(keep = false) { try { for (const k of keep ? [CKEY] : [QKEY, CKEY]) localStorage.removeItem(k + this.uid); } catch { /* 無 */ } this.mode = 'guest'; this.queue = []; this.uid = ''; this.ver = 0; this.skew = 0; this.s = Store.guest() ?? newSave(Date.now(), Math.floor(rnd() * 1e9), tzNow()); this.fresh = !Store.guest(); this.stat('guest'); for (const f of this.on) f(); }
  wipeGuest() { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-backup'); this.s = newSave(Date.now(), Math.floor(rnd() * 1e9), tzNow()); this.fresh = true; for (const f of this.on) f(); }
}
