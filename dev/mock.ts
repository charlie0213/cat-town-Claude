// Made by Claude — 開發用的本機雲端：同一份後端核心與 SQL，網址加上 ?mock 即可測試登入與多裝置
import { Reject, handle as run } from '../backend/core'; import { openDb, uuidOf } from '../backend/pglite';
const box = (globalThis as any).__catDb ??= openDb(); const st = (globalThis as any).__catMock ??= { shift: 0, down: false };
export async function handle(user: string, body: any): Promise<{ status: number; body: any }> {
  const d = await box; if (body.op === '__set') { Object.assign(st, body.set); return { status: 200, body: st }; } if (st.down) return { status: 503, body: { error: '模擬離線' } }; if (!user || user === 'null') return { status: 401, body: { error: '請重新登入' } }; const id = uuidOf(user); await d.addUser(id);
  try { return { status: 200, body: await run({ rpc: d.rpc, now: () => Date.now() + st.shift, rng: Math.random, remove: d.remove, log: console.error }, id, body) }; } catch (e) { return { status: e instanceof Reject ? e.status : 500, body: { error: (e as Error).message } }; }
}
