-- ===== 팔열지옥 토벌 (일일 · 주간) =====
-- 앱: 일일 토벌 30초 전투 → 점수 0~100 → raid_hit(점수) 로 이번 주 대장에게 피해 · raid_state() 로 주간 현황
-- 서버가 막는 것: 한 번에 100점 넘게 X · 하루(한국 시간) raidN + raidAd 번 넘게 X · 밴/로그인 안 한 사람 X
-- 대장 체력 = 지난주 참여 인원 × raidWkHpPer(기본 300) · 최소 raidWkHpMin(기본 3000)
-- 월요일 raid_close(): 25 · 50 · 75% 단계마다 토벌패 raidWkSt(10) · 처치 raidWkKill(20) → 1점이라도 넣은 사람 모두에게 우편
--                      기여 1~3위 토벌패 30 / 20 / 10 + 칭호 「토벌대장」 (우편)
-- 운영자(admins) 점수는 기록만 되고 합계 · 순위 · 보상에서 빠져요.
-- Supabase → SQL Editor 에 이 파일 전체를 붙여 넣고 Run (한 번만). RLS 경고가 뜨면 "Run without RLS"

-- 1) 기록 표 (앱이 직접 못 건드림 · 함수로만)
create table if not exists public.raid_log (
  uid uuid not null, wk bigint not null, day date not null, n int not null default 0, pts int not null default 0,
  at timestamptz not null default now(), primary key (uid, wk, day));
create table if not exists public.raid_week (wk bigint primary key, hp bigint not null, done boolean not null default false, made timestamptz not null default now());
alter table public.raid_log enable row level security;
alter table public.raid_week enable row level security;
revoke all on public.raid_log, public.raid_week from anon, authenticated;

-- 원격 밸런스 숫자 읽기 (config/balance 에 없으면 기본값)
create or replace function public.raid_bal(k text, d numeric) returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce((select (data ->> k)::numeric from docs where path = 'config/balance' and jsonb_typeof(data -> k) = 'number'), d)
$$;
revoke all on function public.raid_bal(text, numeric) from public, anon, authenticated;

-- 이번 주 대장 체력 (처음 부를 때 정함)
create or replace function public.raid_hp(w bigint) returns bigint
language plpgsql security definer set search_path = public as $$
declare h bigint; last_n int;
begin
  select hp into h from raid_week where wk = w; if h is not null then return h; end if;
  select count(distinct uid) into last_n from raid_log l where l.wk = w - 1 and l.pts > 0 and not exists (select 1 from admins y where y.user_id::text = l.uid::text);
  h := greatest(public.raid_bal('raidWkHpMin', 3000), last_n * public.raid_bal('raidWkHpPer', 300))::bigint;
  insert into raid_week (wk, hp) values (w, h) on conflict (wk) do nothing;
  select hp into h from raid_week where wk = w; return h;
end $$;
revoke all on function public.raid_hp(bigint) from public, anon, authenticated;

-- 2) 주간 현황
create or replace function public.raid_state() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w bigint := public.week_id(now()); me uuid := auth.uid(); h bigint; tot bigint; n int; my int; top jsonb;
begin
  h := public.raid_hp(w);
  select coalesce(sum(l.pts), 0), count(distinct l.uid) into tot, n from raid_log l
    where l.wk = w and l.pts > 0 and not exists (select 1 from admins y where y.user_id::text = l.uid::text) and not exists (select 1 from bans x where x.user_id::text = l.uid::text);
  select coalesce(sum(pts), 0) into my from raid_log where wk = w and uid = me;
  select coalesce(jsonb_agg(jsonb_build_object('nick', t.nick, 'pts', t.p) order by t.p desc), '[]'::jsonb) into top from (
    select coalesce((select data ->> 'nick' from docs where col = 'rank' and doc_id = l.uid::text), (select data ->> 'name' from saves s where s.user_id::text = l.uid::text), '?') nick, sum(l.pts) p, min(l.at) a
    from raid_log l where l.wk = w and l.pts > 0 and not exists (select 1 from admins y where y.user_id::text = l.uid::text) and not exists (select 1 from bans x where x.user_id::text = l.uid::text)
    group by l.uid order by sum(l.pts) desc, min(l.at) asc limit 3) t;
  return jsonb_build_object('wk', w, 'hp', h, 'total', tot, 'n', n, 'my', my, 'top', top,
    'st', public.raid_bal('raidWkSt', 10), 'sk', public.raid_bal('raidWkKill', 20));
end $$;
revoke all on function public.raid_state() from public, anon;
grant execute on function public.raid_state() to authenticated;

-- 3) 점수 넣기 (앱이 전투 끝날 때 한 번)
create or replace function public.raid_hit(p_pts int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); w bigint := public.week_id(now()); d date := (now() at time zone 'Asia/Seoul')::date; cap int; used int;
begin
  if me is null or exists (select 1 from bans where user_id::text = me::text) then return null; end if;
  if public.raid_bal('raidOn', 1) <= 0 then return public.raid_state(); end if;
  cap := (public.raid_bal('raidN', 1) + public.raid_bal('raidAd', 1))::int;
  select n into used from raid_log where uid = me and wk = w and day = d;
  if coalesce(used, 0) >= cap then return public.raid_state(); end if;   -- 오늘 횟수 다 씀 → 점수는 안 넣고 현황만
  insert into raid_log (uid, wk, day, n, pts) values (me, w, d, 1, least(greatest(coalesce(p_pts, 0), 0), 100))
    on conflict (uid, wk, day) do update set n = raid_log.n + 1, pts = raid_log.pts + excluded.pts, at = now();
  return public.raid_state();
end $$;
revoke all on function public.raid_hit(int) from public, anon;
grant execute on function public.raid_hit(int) to authenticated;

-- 4) 지난주 마감 → 토벌패 우편 (같은 주는 한 번만)
create or replace function public.raid_close(p_wk bigint default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  w bigint := coalesce(p_wk, public.week_id(now()) - 1); h bigint; tot bigint; pct numeric; stages int; kill boolean; tok int;
  uids jsonb; r record; i int := 0; v_at bigint; top_tok int[] := array[30, 20, 10]; n_mail int := 0;
begin
  if exists (select 1 from raid_week where wk = w and done) then return '이미 마감한 주예요: ' || w; end if;
  h := public.raid_hp(w);
  select coalesce(sum(l.pts), 0), jsonb_agg(distinct l.uid::text) into tot, uids from raid_log l
    where l.wk = w and l.pts > 0 and not exists (select 1 from admins y where y.user_id::text = l.uid::text) and not exists (select 1 from bans x where x.user_id::text = l.uid::text);
  pct := least(1, tot::numeric / greatest(h, 1)); kill := pct >= 1;
  stages := case when pct >= .75 then 3 when pct >= .5 then 2 when pct >= .25 then 1 else 0 end;
  tok := (stages * public.raid_bal('raidWkSt', 10) + case when kill then public.raid_bal('raidWkKill', 20) else 0 end)::int;
  if tok > 0 and uids is not null then
    v_at := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
    insert into docs (path, col, doc_id, owner, data) values ('mail/m' || v_at, 'mail', 'm' || v_at, null, jsonb_build_object(
      'at', v_at, 'title', case when kill then '⚔️ 주간 토벌 성공!' else '⚔️ 주간 토벌 보상' end,
      'body', '지난주 팔열지옥 대장을 ' || round(pct * 100) || '% 토벌했어요' || case when kill then ' (처치!)' else '' end || ' · 함께해 주셔서 고마워요!',
      'raid', tok, 'until', v_at + 14 * 86400000::bigint, 'to', 'user', 'uids', uids));
    n_mail := n_mail + 1; perform pg_sleep(0.005);
  end if;
  for r in
    select l.uid, sum(l.pts) p from raid_log l where l.wk = w and l.pts > 0
      and not exists (select 1 from admins y where y.user_id::text = l.uid::text) and not exists (select 1 from bans x where x.user_id::text = l.uid::text)
    group by l.uid order by sum(l.pts) desc, min(l.at) asc limit 3
  loop
    i := i + 1; v_at := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
    insert into docs (path, col, doc_id, owner, data) values ('mail/m' || v_at, 'mail', 'm' || v_at, null, jsonb_build_object(
      'at', v_at, 'title', '👑 토벌대장 ' || i || '위', 'body', '지난주 토벌 기여 ' || i || '위 (' || r.p || '점)! 칭호 「토벌대장」을 드려요.',
      'raid', top_tok[i], 'until', v_at + 14 * 86400000::bigint, 'to', 'user', 'uids', jsonb_build_array(r.uid::text)));
    n_mail := n_mail + 1; perform pg_sleep(0.005);
  end loop;
  update raid_week set done = true where wk = w;
  return '토벌 주 ' || w || ' 마감 · ' || round(pct * 100) || '% · 1인당 토벌패 ' || tok || ' · 우편 ' || n_mail || '통 · 참여 ' || coalesce(jsonb_array_length(uids), 0) || '명';
end $$;
revoke all on function public.raid_close(bigint) from public, anon, authenticated;

-- 5) 매주 월요일 0시 10분(한국 시간) 자동 마감 (pg_cron 이 켜져 있어야 해요)
select cron.schedule('raid-close', '10 15 * * 0', $c$select public.raid_close()$c$);   -- UTC 일요일 15:10 = 한국 월요일 00:10

-- ===== 보기 =====
-- 이번 주 현황:      select public.raid_state();
-- 이번 주 기여 순위: select coalesce(r.data ->> 'nick', '?') 닉네임, sum(l.pts) 점수, sum(l.n) 횟수 from raid_log l left join docs r on r.col = 'rank' and r.doc_id = l.uid::text where l.wk = public.week_id() group by 1 order by 2 desc limit 20;
-- 대장 체력 바꾸기:  update raid_week set hp = 5000 where wk = public.week_id();
-- 직접 마감:         select public.raid_close();
