// Made by Claude — 本機測試用資料庫：在記憶體中執行與正式環境相同的 SQL
import { PGlite } from '@electric-sql/pglite'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import type { Rpc } from './core';
export const uuidOf = (name: string) => { const h = createHash('sha1').update('cat-town:' + name).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
export async function openDb(root = process.cwd()) {
  const db = new PGlite(); await db.exec(`create schema auth; create table auth.users (id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.sub', true), '')::uuid $$; create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; grant usage on schema public, auth to anon, authenticated, service_role;`);
  const dir = path.join(root, 'supabase/migrations'); for (const f of fs.readdirSync(dir).sort()) await db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
  const rpc: Rpc = async (fn, args) => { const k = Object.keys(args); const r = await db.query(`select public.${fn}(${k.map((x, i) => `${x} => $${i + 1}`).join(', ')}) as v`, k.map(x => typeof args[x] === 'object' && args[x] !== null ? JSON.stringify(args[x]) : args[x])); return (r.rows[0] as any).v; };
  const addUser = (id: string) => db.query('insert into auth.users (id) values ($1) on conflict do nothing', [id]); const remove = async (id: string) => { await db.query('delete from auth.users where id = $1', [id]); };
  /** 以玩家身分直接查詢資料表，用來驗證存取規則 */
  const as = async (role: 'anon' | 'authenticated', id: string | null, sql: string, args: unknown[] = []) => db.transaction(async t => { await t.query(`select set_config('request.jwt.sub', $1, true)`, [id ?? '']); await t.exec(`set local role ${role}`); return (await t.query(sql, args)).rows; });
  return { db, rpc, addUser, remove, as };
}
