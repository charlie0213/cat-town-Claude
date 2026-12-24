// Made by Claude — 資料庫存取：Cloudflare D1（SQLite）。測試時換成 Node 內建的 SQLite，執行同一份 SQL
import type { Rpc } from './core';

export interface Stmt { bind(...a: unknown[]): Stmt; first<T = any>(): Promise<T | null>; all<T = any>(): Promise<{ results: T[] }>; run(): Promise<{ meta: { changes: number } }> }
export interface DB { prepare(sql: string): Stmt; batch(l: Stmt[]): Promise<{ meta: { changes: number } }[]> }

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const friendCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => ABC[b % 32]).join('');
const PAIR = '((a = ?1 and b = ?2) or (a = ?2 and b = ?1))';

export function rpcOf(db: DB, now: () => number): Rpc {
  const q = (sql: string, ...a: unknown[]) => db.prepare(sql).bind(...a);
  const load = async (u: string) => { const r = await q('select data, ver from saves where user_id = ?', u).first(); return r ? { data: JSON.parse(r.data), ver: r.ver } : null; };
  const friends = async (x: string, y: string) => !!await q(`select 1 as v from friendships where accepted = 1 and ${PAIR}`, x, y).first();
  const fn: Record<string, (p: any) => Promise<any>> = {
    game_load: p => load(p.p_user),
    async game_create({ p_user, p_data }) {
      await q('insert into saves (user_id, data, updated_at) values (?, ?, ?) on conflict (user_id) do nothing', p_user, JSON.stringify(p_data), now()).run();
      for (let i = 0; i < 6; i++) { // 好友代碼撞到別人時換一組
        await q('insert or ignore into profiles (user_id, friend_code, saved_at) values (?, ?, ?)', p_user, friendCode(), now()).run();
        if (await q('select 1 as v from profiles where user_id = ?', p_user).first()) break;
      }
      return load(p_user);
    },
    /** 版本相符才寫入；兩個裝置同時送出時，後到的會收到 null 並重新計算 */
    async game_commit({ p_user, p_ver, p_data, p_name, p_level, p_visit }) {
      const tag = crypto.randomUUID(), r = await db.batch([
        q('update saves set data = ?, ver = ver + 1, tag = ?, updated_at = ? where user_id = ? and ver = ?', JSON.stringify(p_data), tag, now(), p_user, p_ver),
        q('update profiles set name = ?, level = ?, visit_enabled = ?, saved_at = ? where user_id = ? and exists (select 1 from saves where user_id = ? and tag = ?)', [...String(p_name)].slice(0, 12).join(''), p_level, p_visit ? 1 : 0, now(), p_user, p_user, tag),
      ]); return r[0].meta.changes ? p_ver + 1 : null;
    },
    async game_friends({ p_user: u }) {
      const [me, fr, inc, out, st] = await Promise.all([
        q('select friend_code from profiles where user_id = ?', u).first(),
        q('select p.user_id as id, p.name, p.level, p.saved_at as at, p.visit_enabled as open from friendships f join profiles p on p.user_id = case when f.a = ?1 then f.b else f.a end where f.accepted = 1 and ?1 in (f.a, f.b) order by p.saved_at desc', u).all(),
        q('select p.user_id as id, p.name from friendships f join profiles p on p.user_id = f.a where f.accepted = 0 and f.b = ? order by f.created_at', u).all(),
        q('select p.user_id as id, p.name from friendships f join profiles p on p.user_id = f.b where f.accepted = 0 and f.a = ? order by f.created_at', u).all(),
        q('select p.name, s.kind, s.at from stamps s join profiles p on p.user_id = s.visitor where s.owner = ? order by s.at desc limit 30', u).all(),
      ]); return { code: me?.friend_code ?? '', friends: fr.results.map(f => ({ ...f, open: !!f.open })), incoming: inc.results, outgoing: out.results, stamps: st.results };
    },
    async game_friend_add({ p_user: u, p_code }) {
      const t = (await q('select user_id from profiles where friend_code = ?', String(p_code).toUpperCase().replace(/[^A-Z0-9]/g, '')).first())?.user_id; if (!t) return '找不到這個好友代碼'; if (t === u) return '這是你自己的代碼';
      const r = await q(`select a, b, accepted from friendships where ${PAIR}`, u, t).first();
      if (r) { if (r.accepted) return '你們已經是好友了'; if (r.b !== u) return '已經送出邀請，等對方同意'; await q('update friendships set accepted = 1 where a = ? and b = ?', r.a, r.b).run(); return null; }
      if ((await q('select count(*) as n from friendships where ?1 in (a, b)', u).first()).n >= 60) return '好友名單滿了';
      await q('insert or ignore into friendships (a, b, created_at) values (?, ?, ?)', u, t, now()).run(); return null;
    },
    game_friend_accept: async ({ p_user, p_id }) => (await q('update friendships set accepted = 1 where a = ? and b = ?', p_id, p_user).run()).meta.changes ? null : '這個邀請已經不在了',
    async game_friend_remove({ p_user, p_id }) { await db.batch([q(`delete from friendships where ${PAIR}`, p_user, p_id), q('delete from stamps where (owner = ?1 and visitor = ?2) or (owner = ?2 and visitor = ?1)', p_user, p_id)]); return null; },
    /** 只有雙方同意、且對方開放參觀時，才會回傳存檔；公開欄位再由 core 過濾 */
    async game_visit({ p_user, p_id }) { if (!await friends(p_user, p_id)) return null; const r = await q('select s.data, p.name, s.updated_at as at from saves s join profiles p on p.user_id = s.user_id where s.user_id = ? and p.visit_enabled = 1', p_id).first(); return r ? { data: JSON.parse(r.data), name: r.name, at: r.at } : null; },
    async game_stamp({ p_user, p_id, p_kind }) {
      if (!(p_kind >= 0 && p_kind <= 3)) return '沒有這種印章'; if (!await friends(p_user, p_id) || !await q('select 1 as v from profiles where user_id = ? and visit_enabled = 1', p_id).first()) return '目前不能參觀這座小鎮';
      await q('insert into stamps (owner, visitor, day, kind, at) values (?, ?, ?, ?, ?) on conflict (owner, visitor, day) do update set kind = excluded.kind, at = excluded.at', p_id, p_user, new Date(now()).toISOString().slice(0, 10), p_kind, now()).run(); return null;
    },
  };
  return (name, args) => { if (!Object.hasOwn(fn, name)) throw new Error('沒有這個資料庫函式：' + name); return fn[name](args); };
}
/** 刪除帳號：所有資料表一起清掉 */
export const removeUser = async (db: DB, id: string) => { const d = (sql: string) => db.prepare(sql).bind(id); await db.batch([d('delete from stamps where ?1 in (owner, visitor)'), d('delete from friendships where ?1 in (a, b)'), d('delete from profiles where user_id = ?'), d('delete from saves where user_id = ?'), d('delete from sessions where user_id = ?'), d('delete from users where id = ?')]); };
