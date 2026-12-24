// Made by Claude — 帳號與密碼：密碼只存加鹽雜湊，登入權杖只存雜湊，連續輸錯會暫時鎖住
import { Reject } from './core';
import { DB, removeUser } from './db';

const DAY = 86400000, MIN = 60000, TTL = 180 * DAY;
/** Cloudflare 的 PBKDF2 上限是十萬次 */
const ROUNDS = 100000;
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer), x => x.toString(16).padStart(2, '0')).join('');
const random = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
const enc = new TextEncoder(), sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const derive = async (pass: string, salt: string) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ROUNDS }, await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']), 256));
/** 比較時間固定，不因前幾個字相同而變慢 */
const same = (a: string, b: string) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };

export const nameOf = (x: unknown) => { const n = typeof x === 'string' ? x.normalize('NFKC').trim().toLowerCase() : ''; if (!/^[\p{L}\p{N}_.-]{2,16}$/u.test(n)) throw new Reject(400, '帳號請用 2 到 16 個字，可以用中文、英文、數字、底線、點和減號'); return n; };
const passOf = (x: unknown) => { if (typeof x !== 'string' || x.length < 6 || x.length > 64) throw new Reject(400, '密碼請用 6 到 64 個字'); return x; };
/** 同一個網路的 IPv6 位址會一直變，只看前半段 */
const netOf = (ip: string) => ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;

export interface Session { token: string; id: string; name: string }
export function auth(db: DB, now: () => number) {
  const q = (sql: string, ...a: unknown[]) => db.prepare(sql).bind(...a);
  /** 先記一次再檢查，同時送出很多次也繞不過去 */
  const count = async (key: string, max: number, ms: number) => {
    const k = await sha(key), t = now(), r = await q('insert into attempts (k, n, until) values (?1, 1, ?2) on conflict (k) do update set n = case when until <= ?3 then 1 else n + 1 end, until = case when until <= ?3 then excluded.until else until end returning n, until', k, t + ms, t).first();
    if (r.n > max) throw new Reject(429, `試太多次了，請 ${Math.max(1, Math.ceil((r.until - t) / MIN))} 分鐘後再試`); return k;
  };
  const clear = (...k: string[]) => db.batch(k.map(x => q('delete from attempts where k = ?', x)));
  const open = async (id: string, name: string): Promise<Session> => { const token = random(32); await db.batch([q('insert into sessions (token, user_id, until) values (?, ?, ?)', await sha(token), id, now() + TTL), q('delete from sessions where until < ?', now()), q('delete from attempts where until < ?', now())]); return { token, id, name }; };
  return {
    async register(body: any, ip: string): Promise<Session> {
      const name = nameOf(body?.name), pass = passOf(body?.pass); if (pass.toLowerCase() === name) throw new Reject(400, '密碼不能和帳號一樣'); await count('new|' + netOf(ip), 20, 60 * MIN);
      if (await q('select 1 as v from users where name = ?', name).first()) throw new Reject(409, '這個帳號有人用了，換一個試試'); const id = crypto.randomUUID(), salt = random(16);
      const r = await q('insert or ignore into users (id, name, hash, salt, created_at) values (?, ?, ?, ?, ?)', id, name, await derive(pass, salt), salt, now()).run(); if (!r.meta.changes) throw new Reject(409, '這個帳號有人用了，換一個試試'); return open(id, name);
    },
    async login(body: any, ip: string): Promise<Session> {
      const wrong = () => new Reject(401, '帳號或密碼不對'); let name: string; try { name = nameOf(body?.name); } catch { throw wrong(); } const pass = typeof body?.pass === 'string' ? body.pass.slice(0, 64) : ''; const net = netOf(ip);
      await count('net|' + net, 80, 10 * MIN); const a = await count(`one|${name}|${net}`, 5, 10 * MIN), b = await count('all|' + name, 60, 60 * MIN);
      const u = await q('select id, hash, salt from users where name = ?', name).first(); const h = await derive(pass, u?.salt ?? 'no-such-user'); if (!u || !same(h, u.hash)) throw wrong(); await clear(a, b); return open(u.id, name);
    },
    /** 確認登入權杖；快到期時自動延長 */
    async who(token: string): Promise<{ id: string; name: string; key: string } | null> { if (!/^[0-9a-f]{64}$/.test(token)) return null; const key = await sha(token), r = await q('select s.user_id as id, s.until, u.name from sessions s join users u on u.id = s.user_id where s.token = ? and s.until > ?', key, now()).first(); if (!r) return null; if (r.until - now() < TTL / 2) await q('update sessions set until = ? where token = ?', now() + TTL, key).run(); return { id: r.id, name: r.name, key }; },
    logout: async (key: string) => { await q('delete from sessions where token = ?', key).run(); },
    /** 改密碼後，其他裝置都要重新登入 */
    async password(me: { id: string; name: string; key: string }, body: any) { const next = passOf(body?.next); if (next.toLowerCase() === me.name) throw new Reject(400, '密碼不能和帳號一樣'); const k = await count('pw|' + me.id, 5, 10 * MIN), u = await q('select hash, salt from users where id = ?', me.id).first(); if (!u || !same(await derive(String(body?.pass ?? '').slice(0, 64), u.salt), u.hash)) throw new Reject(403, '目前的密碼不對'); const salt = random(16), hash = await derive(next, salt); await db.batch([q('update users set hash = ?, salt = ? where id = ?', hash, salt, me.id), q('delete from sessions where user_id = ? and token <> ?', me.id, me.key)]); await clear(k); },
    remove: (id: string) => removeUser(db, id),
  };
}
