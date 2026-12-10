-- キッチンカー大作戦（DS学科サイト）用のテーブルと関数
-- SQL練習サイトと同じ Supabase プロジェクトの SQL Editor に貼って Run してください。何度実行しても安全です。
--
-- 生徒は「名前」と「4桁のパスコード」で遊びます（メール不要）。
--  * パスコードは bcrypt のハッシュでだけ保存し、だれも直接は読めません（先生にも見えません）。
--  * 同じワールドコード・同じ名前・同じパスコードなら、別の端末でも続きから遊べます。
--  * パスコードを5回まちがえると、その名前は10分ロックされます。
--  * テーブルには直接アクセスできず、下の関数（kc_enter / kc_save / kc_ranking）だけが使えます。
--
-- クラス（下のほう）: 先生は SQL練習サイトと同じアカウント（public.teachers に載っているメール）で
--  先生用ページ sim/kitchencar/teacher.html に入り、クラスを作ります。生徒はクラスコードを入れて参加します。
--  クラスコードを入れると、そのクラスのワールドで遊びます（ワールドコードを直接入れて遊ぶこともできます）。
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

-- ---------- classes (the teacher makes them on teacher.html) ----------
create table if not exists public.kc_classes (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique check (code ~ '^[A-Z0-9]{4,12}$'),   -- the teacher can change it (kc_class_set_code)
  name       text not null check (char_length(btrim(name)) between 1 and 80),
  teacher_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  world      text not null check (world ~ '^[A-Z0-9-]{1,16}$'),
  old_codes  text[] not null default '{}',   -- earlier codes, still accepted
  open       boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists kc_classes_teacher on public.kc_classes (teacher_id);
alter table public.kc_classes enable row level security;
drop policy if exists kc_classes_select on public.kc_classes;
drop policy if exists kc_classes_update on public.kc_classes;
drop policy if exists kc_classes_delete on public.kc_classes;
create policy kc_classes_select on public.kc_classes for select to authenticated using (teacher_id = auth.uid() and public.is_teacher());
create policy kc_classes_update on public.kc_classes for update to authenticated using (teacher_id = auth.uid() and public.is_teacher()) with check (teacher_id = auth.uid());
create policy kc_classes_delete on public.kc_classes for delete to authenticated using (teacher_id = auth.uid() and public.is_teacher());
revoke all on public.kc_classes from public, anon, authenticated;
grant select, delete on public.kc_classes to authenticated;
grant update (name, open) on public.kc_classes to authenticated;   -- the world of a class never changes (students' days depend on it)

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

/* Start or resume. p_world is a class code (made on the teacher page) or a world code.
 * Returns the auth result plus the world actually played, the class ({code, name} or null) and the saved game (null for a new player). */
create or replace function public.kc_enter(p_world text, p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare a jsonb; c public.kc_classes; w text := upper(btrim(coalesce(p_world, ''))); cls jsonb := null;
begin
  select * into c from public.kc_classes where code = w;
  if not found then select * into c from public.kc_classes where w = any(old_codes) order by created_at desc limit 1; end if;
  if found then
    if not c.open and not exists (select 1 from public.kc_players p where p.world = c.world and lower(p.name) = lower(btrim(coalesce(p_name, '')))) then
      return jsonb_build_object('ok', false, 'error', 'class_closed');
    end if;
    w := c.world; cls := jsonb_build_object('code', c.code, 'name', c.name);
  end if;
  a := public.kc_auth(w, p_name, p_pin, true);
  if not (a->>'ok')::boolean then return a; end if;
  return a || jsonb_build_object('world', w, 'class', cls, 'save', (select save from public.kc_players where id = (a->>'id')::uuid));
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

-- =====================================================================
-- 先生用（teacher.html）: SQL練習サイトの先生アカウントでログインして使います（public.is_teacher() は schema.sql のもの）。
--  ・クラスを消しても、生徒のセーブは消えません（同じワールドで新しいクラスを作れば、また一覧に出ます）。
--  ・同じワールドを2つのクラスで使うと、両方に同じ生徒が出ます（ランキングも共通）。
-- =====================================================================

create or replace function public.kc_is_teacher_of(p_class uuid) returns boolean
  language sql stable security definer set search_path = public as
$$ select public.is_teacher() and exists (select 1 from public.kc_classes c where c.id = p_class and c.teacher_id = auth.uid()) $$;

/* New class: the server picks an easy-to-read code. The world is p_world (an existing world code, e.g. to keep students who
 * already play there) or, when empty, the code itself, with a theme prefix (HEAT / RAIN / FES / COLD) when p_theme says so. */
create or replace function public.kc_create_class(p_name text, p_world text default null, p_theme text default null)
returns public.kc_classes language plpgsql security definer set search_path = public as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  new_code text; w text := upper(btrim(coalesce(p_world, ''))); th text := upper(btrim(coalesce(p_theme, ''))); c public.kc_classes;
begin
  if not public.is_teacher() then raise exception 'not_teacher' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_name, ''))) < 1 then raise exception 'bad_name' using errcode = '22023'; end if;
  if w <> '' and w !~ '^[A-Z0-9-]{1,16}$' then raise exception 'bad_world' using errcode = '22023'; end if;
  if th not in ('', 'HEAT', 'RAIN', 'FES', 'COLD') then raise exception 'bad_theme' using errcode = '22023'; end if;
  loop
    new_code := '';
    for i in 1..6 loop new_code := new_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists (select 1 from public.kc_classes where code = new_code or new_code = any(old_codes));
  end loop;
  if w = '' then w := case when th = '' then new_code else th || '-' || new_code end; end if;
  insert into public.kc_classes (code, name, teacher_id, world) values (new_code, left(btrim(p_name), 80), auth.uid(), w) returning * into c;
  return c;
end $$;

/* The teacher's classes with how many students play in each. */
create or replace function public.kc_my_classes()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'not_teacher' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'code', c.code, 'name', c.name, 'world', c.world, 'old_codes', c.old_codes, 'open', c.open, 'created', c.created_at,
      'players', (select count(*) from public.kc_players p where p.world = c.world),
      'active', (select count(*) from public.kc_players p where p.world = c.world and p.day > 0),
      'last', (select max(p.updated_at) from public.kc_players p where p.world = c.world)) order by c.created_at desc)
    from public.kc_classes c where c.teacher_id = auth.uid()), '[]'::jsonb);
end $$;

/* Every student of a class with the whole save (decisions, results, memos). The passcode hash is never returned. */
create or replace function public.kc_class_players(p_class uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c public.kc_classes;
begin
  if not public.kc_is_teacher_of(p_class) then raise exception 'not_teacher' using errcode = '42501'; end if;
  select * into c from public.kc_classes where id = p_class;
  return jsonb_build_object('now', now(), 'players', coalesce((
    select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'day', p.day, 'cash', p.cash, 'created', p.created_at, 'updated', p.updated_at,
      'locked', coalesce(p.locked_until > now(), false), 'save', p.save) order by p.cash desc, p.updated_at asc)
    from public.kc_players p where p.world = c.world), '[]'::jsonb));
end $$;

/* A new 4-digit passcode for a student who forgot it (progress is kept). */
create or replace function public.kc_class_set_pin(p_class uuid, p_player uuid, p_pin text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.kc_is_teacher_of(p_class) then raise exception 'not_teacher' using errcode = '42501'; end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then raise exception 'bad_pin' using errcode = '22023'; end if;
  update public.kc_players p set pin_hash = crypt(p_pin, gen_salt('bf')), fails = 0, locked_until = null
    where p.id = p_player and p.world = (select world from public.kc_classes where id = p_class);
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  return true;
end $$;

/* Remove a student (a test entry, a typo in the name). */
create or replace function public.kc_class_remove(p_class uuid, p_player uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.kc_is_teacher_of(p_class) then raise exception 'not_teacher' using errcode = '42501'; end if;
  delete from public.kc_players p where p.id = p_player and p.world = (select world from public.kc_classes where id = p_class);
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  return true;
end $$;

revoke all on function public.kc_is_teacher_of(uuid) from public, anon;
revoke all on function public.kc_create_class(text, text, text) from public, anon;
revoke all on function public.kc_my_classes() from public, anon;
revoke all on function public.kc_class_players(uuid) from public, anon;
revoke all on function public.kc_class_set_pin(uuid, uuid, text) from public, anon;
revoke all on function public.kc_class_remove(uuid, uuid) from public, anon;
grant execute on function public.kc_is_teacher_of(uuid) to authenticated;
grant execute on function public.kc_create_class(text, text, text) to authenticated;
grant execute on function public.kc_my_classes() to authenticated;
grant execute on function public.kc_class_players(uuid) to authenticated;
grant execute on function public.kc_class_set_pin(uuid, uuid, text) to authenticated;
grant execute on function public.kc_class_remove(uuid, uuid) to authenticated;

-- ---------- editable class codes (teacher.html → 設定) ----------
-- A class code can be changed by the teacher (4-12 letters A-Z / digits). Old codes keep working as aliases, so students
-- who saved the old code (or an old QR / URL) still land in the same class. Saves are tied to the world, never to the code.
alter table public.kc_classes add column if not exists old_codes text[] not null default '{}';   -- for databases made before this column
alter table public.kc_classes drop constraint if exists kc_classes_code_check;
alter table public.kc_classes add constraint kc_classes_code_check check (code ~ '^[A-Z0-9]{4,12}$');

create or replace function public.kc_class_set_code(p_class uuid, p_code text)
returns public.kc_classes language plpgsql security definer set search_path = public as $$
declare c public.kc_classes; v text := upper(btrim(coalesce(p_code, '')));
begin
  if not public.kc_is_teacher_of(p_class) then raise exception 'not_teacher' using errcode = '42501'; end if;
  if v !~ '^[A-Z0-9]{4,12}$' then raise exception 'bad_code' using errcode = '22023'; end if;
  select * into c from public.kc_classes where id = p_class;
  if v = c.code then return c; end if;
  -- the new code must not point anywhere else: another class (or its old codes), or a world that is not this class's world
  if exists (select 1 from public.kc_classes x where x.id <> c.id and (x.code = v or v = any(x.old_codes)))
     or (v <> c.world and (exists (select 1 from public.kc_players p where p.world = v)
                           or exists (select 1 from public.kc_classes x where x.world = v))) then
    raise exception 'code_taken' using errcode = '23505';
  end if;
  update public.kc_classes set old_codes = array_append(array_remove(old_codes, v), code), code = v where id = c.id returning * into c;
  return c;
end $$;
revoke all on function public.kc_class_set_code(uuid, text) from public, anon;
grant execute on function public.kc_class_set_code(uuid, text) to authenticated;

