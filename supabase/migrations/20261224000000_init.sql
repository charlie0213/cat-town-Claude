-- Made by Claude — 貓咪小鎮：資料表、存取規則與後端函式
-- 原則：玩家端只能讀自己的資料，不能直接寫入任何資料表；所有變更都由 Edge Function 以伺服器時間與規則計算後寫入。

create table public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  ver integer not null default 1,
  updated_at timestamptz not null default now()
);
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  level integer not null default 1,
  friend_code text not null unique,
  visit_enabled boolean not null default false, -- 預設不開放，由玩家自己打開
  saved_at timestamptz not null default now()
);
-- a 為提出邀請的人，b 為收到邀請的人；accepted 代表雙方同意
create table public.friendships (
  a uuid not null references auth.users (id) on delete cascade,
  b uuid not null references auth.users (id) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
create unique index friendships_pair on public.friendships (least(a, b), greatest(a, b));
create index friendships_b on public.friendships (b);
create table public.stamps (
  owner uuid not null references auth.users (id) on delete cascade,
  visitor uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  kind smallint not null check (kind between 0 and 3),
  at timestamptz not null default now(),
  primary key (owner, visitor, day)
);

-- ── 存取規則（RLS）──
alter table public.saves enable row level security;
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.stamps enable row level security;
revoke all on public.saves, public.profiles, public.friendships, public.stamps from anon, authenticated;
grant select on public.saves, public.profiles, public.friendships, public.stamps to authenticated;
grant all on public.saves, public.profiles, public.friendships, public.stamps to service_role;
create policy "只能讀自己的存檔" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "只能讀自己的名片" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "只能讀與自己有關的好友關係" on public.friendships for select to authenticated using ((select auth.uid()) in (a, b));
create policy "只能讀留給自己的印章" on public.stamps for select to authenticated using ((select auth.uid()) = owner);

-- ── 後端函式：只有 Edge Function 使用的 service_role 可以執行 ──
create function public.new_friend_code() returns text language plpgsql volatile set search_path = '' as $$
declare abc constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; h bytea; c text;
begin
  loop
    h := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex'); c := '';
    for i in 0..15 loop continue when i in (6, 8); exit when length(c) = 8; c := c || substr(abc, (get_byte(h, i) % 32) + 1, 1); end loop;
    exit when not exists (select 1 from public.profiles where friend_code = c);
  end loop;
  return c;
end $$;

create function public.game_load(p_user uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('data', s.data, 'ver', s.ver) from public.saves s where s.user_id = p_user
$$;

create function public.game_create(p_user uuid, p_data jsonb) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  insert into public.saves (user_id, data) values (p_user, p_data) on conflict (user_id) do nothing;
  insert into public.profiles (user_id, friend_code) values (p_user, public.new_friend_code()) on conflict (user_id) do nothing;
  return public.game_load(p_user);
end $$;

-- 版本相符才寫入；兩個裝置同時送出時，後到的會收到 null 並重新計算
create function public.game_commit(p_user uuid, p_ver integer, p_data jsonb, p_name text, p_level integer, p_visit boolean) returns integer language plpgsql volatile set search_path = '' as $$
declare v integer;
begin
  update public.saves set data = p_data, ver = ver + 1, updated_at = now() where user_id = p_user and ver = p_ver returning ver into v;
  if v is null then return null; end if;
  update public.profiles set name = left(p_name, 12), level = p_level, visit_enabled = p_visit, saved_at = now() where user_id = p_user;
  return v;
end $$;

create function public.are_friends(x uuid, y uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.friendships f where f.accepted and ((f.a = x and f.b = y) or (f.a = y and f.b = x)))
$$;

create function public.game_friends(p_user uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'code', (select friend_code from public.profiles where user_id = p_user),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'name', p.name, 'level', p.level, 'at', floor(extract(epoch from p.saved_at) * 1000), 'open', p.visit_enabled) order by p.saved_at desc)
      from public.friendships f join public.profiles p on p.user_id = case when f.a = p_user then f.b else f.a end where f.accepted and p_user in (f.a, f.b)), '[]'::jsonb),
    'incoming', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'name', p.name) order by f.created_at) from public.friendships f join public.profiles p on p.user_id = f.a where not f.accepted and f.b = p_user), '[]'::jsonb),
    'outgoing', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'name', p.name) order by f.created_at) from public.friendships f join public.profiles p on p.user_id = f.b where not f.accepted and f.a = p_user), '[]'::jsonb),
    'stamps', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('name', p.name, 'kind', s.kind, 'at', floor(extract(epoch from s.at) * 1000)) j from public.stamps s join public.profiles p on p.user_id = s.visitor where s.owner = p_user order by s.at desc limit 30) x), '[]'::jsonb))
$$;

create function public.game_friend_add(p_user uuid, p_code text) returns text language plpgsql volatile set search_path = '' as $$
declare t uuid; r public.friendships;
begin
  select user_id into t from public.profiles where friend_code = upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
  if t is null then return '找不到這個好友代碼'; end if;
  if t = p_user then return '這是你自己的代碼'; end if;
  select * into r from public.friendships f where (f.a = p_user and f.b = t) or (f.a = t and f.b = p_user);
  if found then
    if r.accepted then return '你們已經是好友了'; end if;
    if r.b = p_user then update public.friendships set accepted = true where a = r.a and b = r.b; return null; end if;
    return '已經送出邀請，等對方同意';
  end if;
  if (select count(*) from public.friendships f where p_user in (f.a, f.b)) >= 60 then return '好友名單滿了'; end if;
  insert into public.friendships (a, b) values (p_user, t) on conflict do nothing;
  return null;
end $$;

create function public.game_friend_accept(p_user uuid, p_id uuid) returns text language plpgsql volatile set search_path = '' as $$
begin
  update public.friendships set accepted = true where a = p_id and b = p_user;
  if not found then return '這個邀請已經不在了'; end if;
  return null;
end $$;

create function public.game_friend_remove(p_user uuid, p_id uuid) returns text language plpgsql volatile set search_path = '' as $$
begin
  delete from public.friendships where (a = p_user and b = p_id) or (a = p_id and b = p_user);
  delete from public.stamps where (owner = p_user and visitor = p_id) or (owner = p_id and visitor = p_user);
  return null;
end $$;

-- 只有雙方同意、且對方開放參觀時，才會回傳存檔；公開欄位再由 Edge Function 過濾
create function public.game_visit(p_user uuid, p_id uuid) returns jsonb language plpgsql stable set search_path = '' as $$
begin
  if not public.are_friends(p_user, p_id) then return null; end if;
  return (select jsonb_build_object('data', s.data, 'name', p.name, 'at', floor(extract(epoch from s.updated_at) * 1000)) from public.saves s join public.profiles p using (user_id) where s.user_id = p_id and p.visit_enabled);
end $$;

create function public.game_stamp(p_user uuid, p_id uuid, p_kind integer) returns text language plpgsql volatile set search_path = '' as $$
begin
  if p_kind not between 0 and 3 then return '沒有這種印章'; end if;
  if not public.are_friends(p_user, p_id) or not exists (select 1 from public.profiles where user_id = p_id and visit_enabled) then return '目前不能參觀這座小鎮'; end if;
  insert into public.stamps (owner, visitor, kind) values (p_id, p_user, p_kind) on conflict (owner, visitor, day) do update set kind = excluded.kind, at = now();
  return null;
end $$;

do $$ declare f text; begin
  foreach f in array array['new_friend_code()', 'game_load(uuid)', 'game_create(uuid, jsonb)', 'game_commit(uuid, integer, jsonb, text, integer, boolean)', 'are_friends(uuid, uuid)', 'game_friends(uuid)', 'game_friend_add(uuid, text)', 'game_friend_accept(uuid, uuid)', 'game_friend_remove(uuid, uuid)', 'game_visit(uuid, uuid)', 'game_stamp(uuid, uuid, integer)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated'; execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;
