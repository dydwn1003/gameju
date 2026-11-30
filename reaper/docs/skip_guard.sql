-- 광고 시간 단축 하루 12번 서버 막기 (2026-11-30) — 1.0.5 앱은 광고 단축 횟수 제한이 없어서, 새 앱(1.0.6)이 나오기 전까지 서버에서 막음
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전)
--
-- 하는 일
--  1) 오늘 광고 단축을 12번 넘게 쓴 저장이 올라오면: 서버 저장을 '넘기 직전' 그대로 두고 보류 목록(skip_hold)에 올림
--     → 보류 중에는 그 계정의 저장이 서버에 반영되지 않음 (정지는 아님 · 게임은 계속 할 수 있음)
--  2) 순위(rank) 문서의 윤회 횟수 · 계급이 서버 저장보다 높으면 서버 저장에 맞춰 낮춤 · 보류 중이면 순위를 고치지 못함
--
-- 운영자가 할 일 (하루 한 번)
--   select * from skip_hold_list;                 -- 보류된 계정 보기
--   select skip_release('회원코드8자리');          -- 서버 저장을 보류 직전 기록으로 두고 보류 풀기 (다음에 게임을 켜면 그 기록을 불러옴)

create table if not exists public.skip_hold (
  user_id uuid primary key references auth.users (id) on delete cascade,
  at      timestamptz not null default now(),
  skip    int,
  snap    jsonb          -- 보류 직전 서버 저장
);
alter table public.skip_hold enable row level security;
revoke all on public.skip_hold from anon, authenticated;

create or replace function public.skip_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  n jsonb := new.data; v_today text := to_char(now() at time zone 'Asia/Seoul', 'YYYY-MM-DD'); v_skip int := 0;
begin
  if auth.uid() is null then return new; end if;                                                  -- 운영자(SQL Editor) 작업은 통과
  if exists (select 1 from admins a where a.user_id = new.user_id) then return new; end if;       -- 운영자 계정은 통과
  if tg_op = 'INSERT' and exists (select 1 from saves x where x.user_id = new.user_id) then return new; end if;   -- upsert: 이어서 도는 UPDATE 에서 검사
  -- 보류 중: 저장을 반영하지 않음
  if exists (select 1 from skip_hold h where h.user_id = new.user_id) then
    if tg_op = 'UPDATE' then return old; end if; return null;
  end if;
  if (n -> 'ads' ->> 'day') = v_today and (n -> 'ads' ->> 'skip') ~ '^[0-9]+$' then v_skip := (n -> 'ads' ->> 'skip')::int; end if;
  if v_skip > 12 then
    insert into skip_hold (user_id, skip, snap) values (new.user_id, v_skip, case when tg_op = 'UPDATE' then old.data end)
      on conflict (user_id) do nothing;
    insert into anticheat_log (user_id, old_jade, new_jade, allowed, action, kind, note)
      values (new.user_id, case when tg_op = 'UPDATE' then (old.data ->> 'jade')::numeric end, (n ->> 'jade')::numeric, null, 'flag', 'skip', 'skip ' || v_skip);
    if tg_op = 'UPDATE' then return old; end if; return null;
  end if;
  return new;
end $$;

drop trigger if exists saves_skipguard on public.saves;
create trigger saves_skipguard before insert or update of data on public.saves
  for each row execute function public.skip_guard();

-- 순위 문서: 서버 저장보다 높은 윤회 · 계급은 서버 저장에 맞춤 · 보류 중이면 순위를 바꾸지 못함
create or replace function public.rank_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_rb int; v_rank int; d jsonb := new.data;
begin
  if new.col <> 'rank' or auth.uid() is null then return new; end if;
  if exists (select 1 from skip_hold h where h.user_id::text = new.doc_id) then
    if tg_op = 'UPDATE' then return old; end if; return null;
  end if;
  select coalesce((s.data ->> 'reborn')::int, 0), coalesce((s.data ->> 'rank')::int, 0) into v_rb, v_rank
    from saves s where s.user_id::text = new.doc_id;
  if not found then return new; end if;
  if coalesce((d ->> 'rb')::int, 0) > v_rb or (coalesce((d ->> 'rb')::int, 0) = v_rb and coalesce((d ->> 'rank')::int, 0) > v_rank) then
    d := d || jsonb_build_object('rb', v_rb, 'rank', v_rank,
           'lv', least(coalesce((d ->> 'lv')::int, 1), (array[19,38,59,68,82,88,95,98,99])[v_rank + 1]),
           'score', v_rb * 10000 + least(coalesce((d ->> 'lv')::int, 1), (array[19,38,59,68,82,88,95,98,99])[v_rank + 1]));
    new.data := d;
  end if;
  return new;
end $$;

drop trigger if exists docs_rankguard on public.docs;
create trigger docs_rankguard before insert or update on public.docs
  for each row execute function public.rank_guard();

-- 보류 목록 보기
create or replace view public.skip_hold_list as
  select upper(left(replace(h.user_id::text, '-', ''), 8)) as code, s.data ->> 'name' as nick, h.skip as 광고단축,
         h.at at time zone 'Asia/Seoul' as 보류시각,
         coalesce((h.snap ->> 'reborn')::int, 0) as 보류직전_윤회, (h.snap ->> 'rank')::int as 보류직전_계급, (h.snap ->> 'jade')::numeric as 보류직전_옥,
         coalesce((s.data ->> 'reborn')::int, 0) as 서버_윤회, (s.data ->> 'jade')::numeric as 서버_옥
  from skip_hold h left join saves s on s.user_id = h.user_id
  order by h.at desc;
revoke all on public.skip_hold_list from anon, authenticated;

-- 보류 풀기: 서버 저장을 보류 직전 기록으로 두고(광고 단축 횟수는 0으로) 보류 목록에서 빼기
create or replace function public.skip_release(p text) returns text
language plpgsql security definer set search_path = public, auth as $$
declare v uuid; v_snap jsonb;
begin
  select h.user_id, h.snap into v, v_snap from skip_hold h
   where replace(h.user_id::text, '-', '') ilike replace(trim(p), '-', '') || '%' limit 1;
  if v is null then return '보류 목록에 없는 계정이에요'; end if;
  delete from skip_hold where user_id = v;
  if v_snap is not null then
    update saves set data = v_snap || jsonb_build_object('ads', coalesce(v_snap -> 'ads', '{}'::jsonb) || jsonb_build_object('skip', 0)), updated_at = now()
     where user_id = v;
  end if;
  return '보류를 풀었어요 (서버 저장은 보류 직전 기록)';
end $$;
revoke all on function public.skip_release(text) from public, anon, authenticated;
