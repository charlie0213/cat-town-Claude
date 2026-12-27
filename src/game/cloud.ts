// Made by Claude — 雲端連線：帳號密碼登入與遊戲後端
// 這裡只有公開的後端網址；身分確認、時間與規則都由後端負責，密碼不會存在這台裝置。
const env = (import.meta as any).env ?? {};
const mock = env.DEV && new URLSearchParams(location.search).has('mock');
/** 開發時只有加上 ?mock 才會連線，而且連的是本機測試資料庫 */
const base: string = mock ? '/__mock' : env.VITE_CLOUD_URL || (env.PROD ? 'https://cat-town-claude-api.pages.dev' : '');
const KEY = 'cat-town-claude/login';
interface Me { token: string; id: string; name: string }
class Cloud {
  private me: Me | null = Cloud.read(); on: (() => void)[] = []; /** 登入過期而登出，不是玩家自己登出 */ expired = false;
  private static read(): Me | null { try { const m = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return m?.token && m.id ? m : null; } catch { return null; } }
  private set(m: Me | null) { this.me = m; try { if (m) localStorage.setItem(KEY, JSON.stringify(m)); else localStorage.removeItem(KEY); } catch { /* 無法儲存時，關掉網頁後要重新登入 */ } }
  private tell() { for (const f of this.on) f(); }
  get enabled() { return !!base; }
  get user(): { id: string; name: string } | null { return this.enabled ? this.me : null; }
  /** 其他分頁登入或登出時，跟著更新 */
  init() { addEventListener('storage', e => { if (e.key !== KEY) return; const was = this.me?.id; this.me = Cloud.read(); if (was !== this.me?.id) this.tell(); }); }
  private async post(path: string, body: unknown, token = ''): Promise<any> {
    /* 讀進度最多等 15 秒，連線卡住時才能先開啟上次的小鎮 */ const stop = (body as any)?.op === 'load' ? new AbortController() : null, late = stop && setTimeout(() => stop.abort(), 15000);
    let r: Response; try { r = await fetch(base + path, { method: 'POST', signal: stop?.signal, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) }); } catch { if (late) clearTimeout(late); throw new Error('連不上雲端，請確認網路後再試一次'); }
    const j = await r.json().catch(() => null); if (late) clearTimeout(late); if (r.ok) { if (j) return j; throw new Error('連不上雲端，請確認網路後再試一次'); }
    if (r.status === 401 && token && token === this.me?.token) { this.set(null); this.expired = true; this.tell(); } throw new Error(j?.error ?? '雲端暫時沒有回應');
  }
  private async enter(path: string, name: string, pass: string) { const m = await this.post(path, { name, pass }); this.expired = false; this.set({ token: m.token, id: m.id, name: m.name }); this.tell(); }
  login(name: string, pass: string) { return this.enter('/auth/login', name, pass); }
  register(name: string, pass: string) { return this.enter('/auth/register', name, pass); }
  async password(pass: string, next: string) { if (!this.me) throw new Error('請重新登入'); await this.post('/auth/password', { pass, next }, this.me.token); }
  async logout() { const t = this.me?.token; this.expired = false; this.set(null); if (t) await this.post('/auth/logout', {}, t).catch(() => { /* 離線時，雲端的登入紀錄會自己到期 */ }); this.tell(); }
  async call(op: string, body: Record<string, unknown> = {}): Promise<any> { if (!this.me) throw new Error('請重新登入'); return this.post('/game', { op, ...body }, this.me.token); }
}
export const cloud = new Cloud();
