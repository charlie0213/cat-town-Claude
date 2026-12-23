// Made by Claude — Edge Function 外層測試：身分驗證、跨來源設定、錯誤訊息不外洩
import { beforeAll, expect, it, vi } from 'vitest';
import { openDb, uuidOf } from '../backend/pglite';
const box = vi.hoisted(() => ({ d: null as any, key: '', fail: false }));
vi.mock('@supabase/supabase-js', () => ({ createClient: (_u: string, key: string) => { box.key = key; return { rpc: async (f: string, a: any) => { if (box.fail) return { data: null, error: { message: '內部細節 secret-table' } }; return { data: await box.d.rpc(f, a), error: null }; }, auth: { getUser: async (t: string) => t.startsWith('ok-') ? { data: { user: { id: uuidOf(t.slice(3)), is_anonymous: t === 'ok-anon' } }, error: null } : { data: { user: null }, error: { message: 'bad' } }, admin: { deleteUser: async (id: string) => { await box.d.remove(id); return { error: null }; } } } }; } }));
let serve: (r: Request) => Promise<Response>;
const post = (token: string | null, body: unknown, raw = false) => serve(new Request('http://x/game', { method: 'POST', headers: token ? { authorization: 'Bearer ' + token } : {}, body: raw ? body as string : JSON.stringify(body) }));
beforeAll(async () => { box.d = await openDb(); (globalThis as any).Deno = { env: { get: (k: string) => ({ SUPABASE_URL: 'http://x', SUPABASE_SECRET_KEYS: '{"default":"fake-server-key-test"}', SUPABASE_SERVICE_ROLE_KEY: 'legacy' } as any)[k] }, serve: (f: any) => { serve = f; } }; await import('../backend/edge'); await box.d.addUser(uuidOf('amy')); }, 60000);

it('優先使用新版金鑰', () => expect(box.key).toBe('fake-server-key-test'));
it('沒有登入、權杖無效或匿名身分都會被拒絕', async () => { for (const t of [null, 'bad', 'ok-anon']) expect((await post(t, { op: 'load' })).status).toBe(401); });
it('瀏覽器預檢可以通過', async () => { const r = await serve(new Request('http://x/game', { method: 'OPTIONS' })); expect(r.status).toBe(204); expect(r.headers.get('access-control-allow-headers')).toContain('authorization'); });
it('登入後可以讀取自己的進度', async () => { const r = await post('ok-amy', { op: 'load', tz: 480 }); expect(r.status).toBe(200); expect((await r.json()).ver).toBe(1); });
it('格式錯誤與沒有權限會回傳對應狀態', async () => { expect((await post('ok-amy', '{', true)).status).toBe(400); expect((await post('ok-amy', { op: 'nope' })).status).toBe(400); expect((await post('ok-amy', { op: 'visit', id: uuidOf('ben') })).status).toBe(403); });
it('內部錯誤不會洩漏細節', async () => { const log = vi.spyOn(console, 'error').mockImplementation(() => { }); box.fail = true; const r = await post('ok-amy', { op: 'load' }); box.fail = false; log.mockRestore(); expect(r.status).toBe(500); expect(await r.text()).not.toContain('secret-table'); });
