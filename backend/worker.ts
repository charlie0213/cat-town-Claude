// Made by Claude — Cloudflare 後端入口：確認登入身分後，把要求交給後端核心
// 執行環境只需要 D1 資料庫（DB）與允許的網站來源（ORIGINS），沒有任何要保密的金鑰。
import { Reject, handle } from './core';
import { auth } from './auth';
import { DB, rpcOf } from './db';

export interface Bindings { DB: DB; ORIGINS: string }
export interface Clock { now: () => number; rng: () => number }
const real: Clock = { now: () => Date.now(), rng: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 };

export async function serve(req: Request, env: Bindings, c: Clock = real): Promise<Response> {
  const from = req.headers.get('origin') ?? '', ok = env.ORIGINS.split(',').includes(from);
  const H: Record<string, string> = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', vary: 'origin', ...(ok ? { 'access-control-allow-origin': from, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-max-age': '86400' } : {}) };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: H });
  if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: H });
  const path = new URL(req.url).pathname; if (req.method === 'GET' && path === '/') return reply(200, { name: '貓咪小鎮後端', by: 'Made by Claude' });
  if (req.method !== 'POST') return reply(405, { error: '只接受 POST' }); if (from && !ok) return reply(403, { error: '不接受這個網站的要求' });
  try {
    const max = path === '/game' ? 900000 : 2000; if (Number(req.headers.get('content-length') ?? 0) > max * 4) return reply(413, { error: '內容太大了' }); const text = await req.text(); if (text.length > max) return reply(413, { error: '內容太大了' });
    let body: any; try { body = JSON.parse(text || '{}'); } catch { return reply(400, { error: '格式不正確' }); }
    const A = auth(env.DB, c.now), ip = req.headers.get('cf-connecting-ip') ?? 'local';
    if (path === '/auth/register') return reply(200, await A.register(body, ip)); if (path === '/auth/login') return reply(200, await A.login(body, ip));
    const me = await A.who((req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')); if (!me) return reply(401, { error: '請重新登入' });
    if (path === '/auth/logout') { await A.logout(me.key); return reply(200, { ok: true }); } if (path === '/auth/password') { await A.password(me, body); return reply(200, { ok: true }); }
    if (path === '/game') return reply(200, await handle({ rpc: rpcOf(env.DB, c.now), now: c.now, rng: c.rng, remove: A.remove, log: e => console.error(e) }, me.id, body));
    return reply(404, { error: '沒有這個功能' });
  } catch (e) {
    if (e instanceof Reject) return reply(e.status, { error: e.message });
    console.error(e); return reply(500, { error: '雲端暫時沒有回應，請稍後再試' }); // 內部錯誤只記在伺服器，不回傳細節
  }
}
export default { fetch: (req: Request, env: Bindings) => serve(req, env) };
