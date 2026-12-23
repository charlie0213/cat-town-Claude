// Made by Claude — Supabase Edge Function「game」：確認登入身分後，把要求交給後端核心
// 管理員金鑰由 Supabase 在執行環境提供，不寫在程式裡。用 npm run build:edge 產生 supabase/functions/game/index.ts。
import { createClient } from '@supabase/supabase-js';
import { Env, Reject, handle } from './core';
declare const Deno: { env: { get(k: string): string | undefined }; serve(f: (r: Request) => Promise<Response>): void };

const secret = () => { try { const d = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); if (d.default) return d.default as string; } catch { /* 舊專案沒有這個變數 */ } return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''; };
const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', secret(), { auth: { persistSession: false, autoRefreshToken: false } });
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-max-age': '86400' };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const env: Env = {
  now: () => Date.now(),
  rng: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
  rpc: async (fn, args) => { const { data, error } = await db.rpc(fn, args); if (error) throw new Error(fn + ': ' + error.message); return data; },
  remove: async uid => { const { error } = await db.auth.admin.deleteUser(uid); if (error) throw new Error('deleteUser: ' + error.message); },
  log: e => console.error(e)
};

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: '只接受 POST' });
  try {
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, ''); if (!token) return reply(401, { error: '請重新登入' });
    const { data, error } = await db.auth.getUser(token); if (error || !data.user || data.user.is_anonymous) return reply(401, { error: '請重新登入' });
    const text = await req.text(); if (text.length > 900000) return reply(413, { error: '內容太大了' });
    let body: unknown; try { body = JSON.parse(text); } catch { return reply(400, { error: '格式不正確' }); }
    return reply(200, await handle(env, data.user.id, body));
  } catch (e) {
    if (e instanceof Reject) return reply(e.status, { error: e.message });
    console.error(e); return reply(500, { error: '雲端暫時沒有回應，請稍後再試' }); // 內部錯誤只記在伺服器，不回傳細節
  }
});
