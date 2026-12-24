-- Made by Claude — 貓咪小鎮：Cloudflare D1（SQLite）資料表
-- 資料庫只有後端程式連得到；玩家一律透過 backend/worker.ts，由它確認身分後才讀寫。
-- 時間欄位都是伺服器時間（毫秒）。

create table users (
  id text primary key,
  name text not null unique,          -- 帳號，統一成小寫
  hash text not null,                 -- PBKDF2-SHA256，不存明文密碼
  salt text not null,
  created_at integer not null
);
create table sessions (
  token text primary key,             -- 只存登入權杖的雜湊
  user_id text not null references users (id) on delete cascade,
  until integer not null
);
create index sessions_user on sessions (user_id);
-- 登入與註冊的次數限制；k 是雜湊，不存原始 IP
create table attempts (
  k text primary key,
  n integer not null,
  until integer not null
);
create table saves (
  user_id text primary key references users (id) on delete cascade,
  data text not null,
  ver integer not null default 1,
  tag text not null default '',       -- 每次寫入的隨機記號，確認名片只跟著成功的存檔更新
  updated_at integer not null
);
create table profiles (
  user_id text primary key references users (id) on delete cascade,
  name text not null default '',
  level integer not null default 1,
  friend_code text not null unique,
  visit_enabled integer not null default 0, -- 預設不開放，由玩家自己打開
  saved_at integer not null
);
-- a 為提出邀請的人，b 為收到邀請的人；accepted 代表雙方同意
create table friendships (
  a text not null references users (id) on delete cascade,
  b text not null references users (id) on delete cascade,
  accepted integer not null default 0,
  created_at integer not null,
  primary key (a, b),
  check (a <> b)
);
create unique index friendships_pair on friendships (min(a, b), max(a, b));
create index friendships_b on friendships (b);
create table stamps (
  owner text not null references users (id) on delete cascade,
  visitor text not null references users (id) on delete cascade,
  day text not null,
  kind integer not null check (kind between 0 and 3),
  at integer not null,
  primary key (owner, visitor, day)
);
