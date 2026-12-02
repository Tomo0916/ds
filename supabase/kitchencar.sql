-- キッチンカー大作戦（DS学科サイト）用のテーブルと関数
-- SQL練習サイトと同じ Supabase プロジェクトの SQL Editor に貼って Run してください。何度実行しても安全です。
--
-- 生徒は「名前」と「4桁のパスコード」で遊びます（メール不要）。
--  * パスコードは bcrypt のハッシュでだけ保存し、だれも直接は読めません（先生にも見えません）。
--  * 同じワールドコード・同じ名前・同じパスコードなら、別の端末でも続きから遊べます。
--  * パスコードを5回まちがえると、その名前は10分ロックされます。
--  * テーブルには直接アクセスできず、下の関数（kc_enter / kc_save / kc_ranking）だけが使えます。
--
-- 先生向けメモ（SQL Editor で実行）:
--  ・あるワールドの全員を見る:  select name, day, cash, updated_at from public.kc_players where world = 'DS2026' order by cash desc;
--  ・パスコードを忘れた生徒を消す（その生徒は同じ名前で新しく始められます）:
--      delete from public.kc_players where world = 'DS2026' and lower(name) = lower('なまえ');

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.kc_players (
  id           uuid primary key default gen_random_uuid(),
  world        text not null check (world ~ '^[A-Z0-9-]{1,16}$'),
  name         text not null check (char_length(name) between 1 and 12),
  pin_hash     text not null,
  fails        integer not null default 0,
  locked_until timestamptz,
  save         jsonb,
  cash         integer not null default 30000,
  day          integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create unique index if not exists kc_players_world_name on public.kc_players (world, lower(name));
alter table public.kc_players enable row level security;           -- no policies: no direct access at all
revoke all on public.kc_players from public, anon, authenticated;

/* Check name + passcode. Creates the player when p_create and the name is free.
 * Returns {"ok":true,"id":…,"new":bool} or {"ok":false,"error":"bad_world"|"bad_name"|"bad_pin"|"not_found"|"pin_wrong"|"pin_locked", "left":n, "minutes":n} */
create or replace function public.kc_auth(p_world text, p_name text, p_pin text, p_create boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  w text := upper(btrim(coalesce(p_world, '')));
  n text := btrim(coalesce(p_name, ''));
  r public.kc_players;
begin
  if w !~ '^[A-Z0-9-]{1,16}$' then return jsonb_build_object('ok', false, 'error', 'bad_world'); end if;
  if char_length(n) < 1 or char_length(n) > 12 then return jsonb_build_object('ok', false, 'error', 'bad_name'); end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then return jsonb_build_object('ok', false, 'error', 'bad_pin'); end if;
  select * into r from public.kc_players where world = w and lower(name) = lower(n) for update;
  if not found then
    if not p_create then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
    insert into public.kc_players (world, name, pin_hash) values (w, n, crypt(p_pin, gen_salt('bf'))) returning * into r;
    return jsonb_build_object('ok', true, 'id', r.id, 'new', true, 'name', r.name);
  end if;
  if r.locked_until is not null and r.locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'pin_locked', 'minutes', ceil(extract(epoch from r.locked_until - now()) / 60));
  end if;
  if crypt(p_pin, r.pin_hash) = r.pin_hash then
    update public.kc_players set fails = 0, locked_until = null where id = r.id;
    return jsonb_build_object('ok', true, 'id', r.id, 'new', false, 'name', r.name);
  end if;
  update public.kc_players set fails = fails + 1, locked_until = case when fails + 1 >= 5 then now() + interval '10 minutes' end
    where id = r.id returning * into r;
  if r.fails >= 5 then return jsonb_build_object('ok', false, 'error', 'pin_locked', 'minutes', 10); end if;
  return jsonb_build_object('ok', false, 'error', 'pin_wrong', 'left', 5 - r.fails);
end $$;
revoke all on function public.kc_auth(text, text, text, boolean) from public, anon, authenticated;   -- only for the functions below

/* Start or resume: returns the auth result plus the saved game (null for a new player). */
create or replace function public.kc_enter(p_world text, p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare a jsonb;
begin
  a := public.kc_auth(p_world, p_name, p_pin, true);
  if not (a->>'ok')::boolean then return a; end if;
  return a || jsonb_build_object('save', (select save from public.kc_players where id = (a->>'id')::uuid));
end $$;

/* Save the whole game (the client sends its save object; cash and day are copied out for the ranking). */
create or replace function public.kc_save(p_world text, p_name text, p_pin text, p_save jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare a jsonb;
begin
  if p_save is null or octet_length(p_save::text) > 200000 then return jsonb_build_object('ok', false, 'error', 'too_big'); end if;
  a := public.kc_auth(p_world, p_name, p_pin, false);
  if not (a->>'ok')::boolean then return a; end if;
  update public.kc_players set save = p_save,
    cash = coalesce(case when p_save->>'cash' ~ '^-?[0-9]{1,9}$' then (p_save->>'cash')::integer end, cash),
    day = coalesce(case when p_save->>'day' ~ '^[0-9]{1,3}$' then (p_save->>'day')::integer end, day),
    updated_at = now()
  where id = (a->>'id')::uuid;
  return jsonb_build_object('ok', true);
end $$;

/* Ranking of one world: players who have played at least one day. */
create or replace function public.kc_ranking(p_world text)
returns table (name text, cash integer, day integer)
language sql stable security definer set search_path = public as $$
  select p.name, p.cash, p.day from public.kc_players p
  where p.world = upper(btrim(coalesce(p_world, ''))) and p.day > 0
  order by p.cash desc, p.updated_at asc limit 100
$$;

revoke all on function public.kc_enter(text, text, text) from public;
revoke all on function public.kc_save(text, text, text, jsonb) from public;
revoke all on function public.kc_ranking(text) from public;
grant execute on function public.kc_enter(text, text, text) to anon, authenticated;
grant execute on function public.kc_save(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.kc_ranking(text) to anon, authenticated;
