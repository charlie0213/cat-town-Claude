// Made by Claude — 本機測試用資料庫：用 Node 內建的 SQLite，在記憶體中執行與正式環境相同的 SQL
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import path from 'node:path';
import type { DB, Stmt } from './db';

export function openDb(root = process.cwd()): DB & { raw: DatabaseSync } {
  const raw = new DatabaseSync(':memory:'); raw.exec('pragma foreign_keys = on'); const dir = path.join(root, 'cloudflare/migrations'); for (const f of fs.readdirSync(dir).sort()) raw.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
  /** 有編號的參數（?1）可以重複使用，其餘依順序帶入 */
  const make = (sql: string, a: any[] = []): Stmt & { go: () => { meta: { changes: number } } } => {
    const st = raw.prepare(sql), go = () => ({ meta: { changes: Number(st.run(...a).changes) } });
    return { bind: (...b) => make(sql, b), first: async () => (st.get(...a) as any) ?? null, all: async () => ({ results: st.all(...a) as any[] }), run: async () => go(), go };
  };
  return { raw, prepare: sql => make(sql), batch: async l => { raw.exec('begin'); try { const r = l.map(s => (s as any).go()); raw.exec('commit'); return r; } catch (e) { raw.exec('rollback'); throw e; } } };
}
