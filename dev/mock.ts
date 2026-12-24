// Made by Claude — 開發用的本機雲端：與正式環境同一份後端程式與 SQL，網址加上 ?mock 即可測試登入與多裝置
import { serve } from '../backend/worker'; import { openDb } from '../backend/testdb';
const db = (globalThis as any).__catDb ??= openDb(), st = (globalThis as any).__catMock ??= { shift: 0, down: false };
export async function handle(path: string, headers: Record<string, string>, body: string): Promise<{ status: number; body: string }> {
  if (path === '/__set') { Object.assign(st, JSON.parse(body)); return { status: 200, body: JSON.stringify(st) }; } if (st.down) return { status: 503, body: JSON.stringify({ error: '模擬離線' }) };
  const r = await serve(new Request('http://mock' + path, { method: 'POST', headers, body }), { DB: db, ORIGINS: '' }, { now: () => Date.now() + st.shift, rng: Math.random }); return { status: r.status, body: await r.text() };
}
