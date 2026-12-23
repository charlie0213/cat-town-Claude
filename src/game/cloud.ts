// Made by Claude — 雲端連線：Supabase 登入與遊戲後端函式
// 這裡只使用可公開的專案網址與 publishable key；資料安全由資料庫存取規則與後端函式負責。
import type { SupabaseClient, Session } from '@supabase/supabase-js';
const env = (import.meta as any).env ?? {};
const url: string = env.VITE_SUPABASE_URL ?? '', key: string = env.VITE_SUPABASE_KEY ?? '';
const mock = env.DEV && new URLSearchParams(location.search).has('mock');
class Cloud {
  c: SupabaseClient | null = null; session: Session | null = null; on: (() => void)[] = []; private mockUser = mock ? sessionStorage.getItem('mock-user') : null;
  get enabled() { return mock || !!(url && key); }
  get user(): { id: string; email: string } | null { if (mock) return this.mockUser ? { id: this.mockUser, email: this.mockUser + '@test.localhost' } : null; const u = this.session?.user; return u ? { id: u.id, email: u.email ?? '' } : null; }
  async init() { if (mock || !this.enabled) return; const { createClient } = await import('@supabase/supabase-js'); this.c = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } }); const { data } = await this.c.auth.getSession(); this.session = data.session; this.c.auth.onAuthStateChange((_e, s) => { const was = this.session?.user.id; this.session = s; if (was !== s?.user.id) for (const f of this.on) f(); }); if (location.search.includes('code=') || location.hash.includes('access_token')) history.replaceState(null, '', location.pathname); }
  async google() { if (mock) return this.mockIn('google-tester'); const { error } = await this.c!.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }); if (error) throw new Error('Google 登入沒有成功，請再試一次'); }
  /** 寄出 6 位數驗證碼，不需要密碼 */
  async emailCode(email: string) { if (mock) return; const { error } = await this.c!.auth.signInWithOtp({ email, options: { shouldCreateUser: true } }); if (error) throw new Error(/rate|limit/i.test(error.message) ? '寄信太頻繁了，請過一會兒再試' : '驗證碼寄送失敗，請確認信箱是否正確'); }
  async verify(email: string, token: string) { if (mock) return this.mockIn(email.split('@')[0]); const { error } = await this.c!.auth.verifyOtp({ email, token, type: 'email' }); if (error) throw new Error('驗證碼不正確或已過期'); }
  private mockIn(u: string) { this.mockUser = u; sessionStorage.setItem('mock-user', u); for (const f of this.on) f(); }
  async logout() { if (mock) { this.mockUser = null; sessionStorage.removeItem('mock-user'); } else await this.c?.auth.signOut(); this.session = null; for (const f of this.on) f(); }
  async call(op: string, body: Record<string, unknown> = {}): Promise<any> { const p = JSON.stringify({ op, ...body }); let r: Response; if (mock) r = await fetch('/__mock/game', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + this.mockUser }, body: p }); else { const { data } = await this.c!.auth.getSession(); if (!data.session) throw new Error('請重新登入'); r = await fetch(url + '/functions/v1/game', { method: 'POST', headers: { 'content-type': 'application/json', apikey: key, authorization: 'Bearer ' + data.session.access_token }, body: p }); } const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error ?? '雲端暫時沒有回應'); return j; }
}
export const cloud = new Cloud();
