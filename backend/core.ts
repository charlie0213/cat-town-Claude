// Made by Claude — 雲端後端核心：以伺服器時間執行與前端相同的規則，並處理好友與參觀
import { Act, RuleError, applyOnce, importSave, upgrade, visitView } from '../src/engine/rules';
import { Save, levelOf, newSave } from '../src/engine/state';

/** 呼叫資料庫函式；正式環境是 Cloudflare D1，測試環境是 SQLite */
export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<any>;
export interface Env { rpc: Rpc; now: () => number; rng: () => number; remove: (uid: string) => Promise<void>; log?: (e: unknown) => void }
export class Reject extends Error { constructor(public status: number, message: string) { super(message); } }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i; const idOf = (x: unknown) => { if (typeof x !== 'string' || !UUID.test(x)) throw new Reject(400, '找不到這位朋友'); return x; };
const tzOf = (x: unknown) => typeof x === 'number' && Math.abs(x) <= 840 ? Math.round(x) : 480;
interface Row { data: Save; ver: number }

export async function handle(e: Env, uid: string, body: any): Promise<any> {
  const own = async (tz?: unknown): Promise<Row> => { const r = await e.rpc('game_load', { p_user: uid }); if (r) return r; return await e.rpc('game_create', { p_user: uid, p_data: newSave(e.now(), Math.floor(e.rng() * 1e9), tzOf(tz)) }); };
  const commit = (ver: number, s: Save): Promise<number | null> => e.rpc('game_commit', { p_user: uid, p_ver: ver, p_data: s, p_name: s.name || '鎮長', p_level: levelOf(s.exp), p_visit: s.opt.visit === true });
  const said = (m: string | null) => { if (m) throw new Reject(409, m); return { ok: true }; };
  switch (body?.op) {
    /* 舊存檔一打開就換成新規則，商店看到的價格才會和實際扣的一樣；剛好有別的裝置在存檔時，留給下一次 */
    case 'load': { const r = await own(body.tz); if ((r.data.rv ?? 1) < 2) { const s = upgrade(structuredClone(r.data)), v = await commit(r.ver, s); if (v !== null) return { save: s, ver: v, now: e.now() }; } return { save: r.data, ver: r.ver, now: e.now() }; }
    case 'act': {
      const items = body.items as { a: string; t: Act }[]; if (!Array.isArray(items) || !items.length || items.length > 30 || items.some(i => typeof i?.a !== 'string' || i.a.length > 64 || typeof i.t !== 'object' || typeof i.t?.t !== 'string')) throw new Reject(400, '動作格式不正確');
      for (let tries = 0; tries < 6; tries++) {
        const row = await own(), now = e.now(); let s = row.data, dirty = false; const results = items.map(i => { try { const o = applyOnce(s, i.a, i.t, { now, rng: e.rng, up: true }); if (!o.dup) { s = o.s; dirty = true; } return { r: o.r }; } catch (x) { if (!(x instanceof RuleError)) e.log?.(x); return { err: x instanceof RuleError ? x.message : '這個動作沒有成功' }; } });
        const ver = dirty ? await commit(row.ver, s) : row.ver; if (ver !== null) return { save: s, ver, now, results };
      } throw new Reject(409, '另一台裝置正在存檔，請再試一次');
    }
    case 'import': { const row = await own(); if (row.ver !== body.ver) throw new Reject(409, '雲端進度剛剛更新過，請重新整理後再選擇'); let s: Save; try { s = importSave(body.save, e.now()); } catch (x) { throw new Reject(400, x instanceof RuleError ? x.message : '進度格式不正確'); } const ver = await commit(row.ver, s); if (ver === null) throw new Reject(409, '雲端進度剛剛更新過，請重新整理後再選擇'); return { save: s, ver }; }
    case 'friends': await own(); return await e.rpc('game_friends', { p_user: uid });
    case 'friendAdd': await own(); return said(await e.rpc('game_friend_add', { p_user: uid, p_code: String(body.code ?? '').slice(0, 24) }));
    case 'friendAccept': return said(await e.rpc('game_friend_accept', { p_user: uid, p_id: idOf(body.id) }));
    case 'friendRemove': return said(await e.rpc('game_friend_remove', { p_user: uid, p_id: idOf(body.id) }));
    case 'visit': { const r = await e.rpc('game_visit', { p_user: uid, p_id: idOf(body.id) }); if (!r) throw new Reject(403, '目前不能參觀這座小鎮'); return { view: visitView(r.data), name: r.name, at: r.at }; }
    case 'stamp': return said(await e.rpc('game_stamp', { p_user: uid, p_id: idOf(body.id), p_kind: Math.floor(Number(body.kind)) || 0 }));
    case 'delete': if (body.confirm !== '刪除') throw new Reject(400, '請輸入「刪除」確認'); await e.remove(uid); return { ok: true };
    default: throw new Reject(400, '沒有這個功能');
  }
}
