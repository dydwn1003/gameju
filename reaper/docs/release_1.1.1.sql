-- ===== 저승사자 키우기 1.1.1 서버 업데이트 (통합) =====
-- Supabase → SQL Editor 에 이 파일 전체를 붙여 넣고 Run. 여러 번 돌려도 안전해요. RLS 경고가 뜨면 "Run without RLS".
-- 먼저 Database → Extensions 에서 pg_cron · pg_net 이 켜져 있는지 확인 (낚시왕 자동 정산 · 출몰 알림에 필요)
-- 들어 있는 것: ① 입문 단계 기록(funnel) ② 링크 클릭 기록(link_click) ③ 돌아와요 우편 24시간(comeback_mail) ④ 낚시 경쟁(fishing_event)
-- 낚시 경쟁은 이 SQL을 돌려도 꺼져 있어요. 맨 아래 '낚시 켜기'는 상품 승인 + 1.1.1 배포 뒤에 따로 실행.

-- ================= ① 입문 단계 기록 (funnel.sql) =================
-- 입문 단계 기록 (2026-12-07): 새로 시작한 기기가 첫 10분 동안 어디까지 갔는지 (어디서 그만두는지 보기)
--   · 개인정보 없음: 앱이 만든 무작위 기기 번호(devId) · 단계 비트 · 플레이 초 · 시작한 날만
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전). RLS 경고가 뜨면 "Run without RLS"
--
-- 단계 비트: 1 혼령 터치 · 2 첫 강화 · 4 첫 소환 · 8 튜토리얼 완료 · 16 첫 원귀 · 32 첫 승진 · 64 두 번째 승진 · 128 입문 축제 끝(10분) · 256 다음 날 선물

create table if not exists public.fun_step (dev text primary key, bits int not null default 0, sec int not null default 0, first date, at timestamptz not null default now());
alter table public.fun_step enable row level security;
revoke all on public.fun_step from anon, authenticated;

create or replace function public.track_fun(p_dev text, p_bits int, p_sec int, p_first date) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_dev is null or length(p_dev) > 64 then return; end if;
  insert into fun_step (dev, bits, sec, first) values (p_dev, coalesce(p_bits, 0) & 511, least(greatest(coalesce(p_sec, 0), 0), 864000), p_first)
  on conflict (dev) do update set bits = fun_step.bits | (excluded.bits), sec = greatest(fun_step.sec, excluded.sec), at = now();
end $$;
revoke all on function public.track_fun(text, int, int, date) from public;
grant execute on function public.track_fun(text, int, int, date) to anon, authenticated;

-- ===== 보기 =====
-- 단계별 남은 비율 (시작한 날 기준 최근 7일):
-- select count(*) 시작, round(100.0*count(*) filter (where bits&1>0)/count(*),1) 터치, round(100.0*count(*) filter (where bits&2>0)/count(*),1) 강화, round(100.0*count(*) filter (where bits&4>0)/count(*),1) 소환, round(100.0*count(*) filter (where bits&8>0)/count(*),1) 튜토완료, round(100.0*count(*) filter (where bits&16>0)/count(*),1) 원귀, round(100.0*count(*) filter (where bits&32>0)/count(*),1) 승진1, round(100.0*count(*) filter (where bits&64>0)/count(*),1) 승진2, round(100.0*count(*) filter (where bits&128>0)/count(*),1) 축제끝, round(100.0*count(*) filter (where bits&256>0)/count(*),1) 다음날 from fun_step where first > (now() at time zone 'Asia/Seoul')::date - 7;
-- 날짜별:
-- select first 시작일, count(*) 시작, count(*) filter (where bits&32>0) 승진1, count(*) filter (where bits&128>0) 축제끝, count(*) filter (where bits&256>0) 다음날 from fun_step group by 1 order by 1 desc;

-- ================= ② 링크 클릭 기록 (link_click.sql) =================
-- 링크 클릭 세기 (2026-12-06): dydwn1003.github.io/get/?src=youtube 가 열릴 때마다 출처 · 기기 · 시각만 한 줄 기록
--   · 개인정보 없음 (IP · 기기 ID 안 남김) · 앱(로그인)과 상관없이 셈
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전). RLS 경고가 뜨면 "Run without RLS"

create table if not exists public.link_click (at timestamptz not null default now(), src text not null, os text not null);
create index if not exists link_click_at on public.link_click (at desc);
alter table public.link_click enable row level security;
revoke all on public.link_click from anon, authenticated;

create or replace function public.link_hit(p_src text, p_os text) returns void
language plpgsql security definer set search_path = public as $$
declare s text := lower(coalesce(p_src, ''));
begin
  if s !~ '^[a-z0-9_-]{1,20}$' then s := 'direct'; end if;
  insert into link_click (src, os) values (s, case when p_os in ('android', 'ios') then p_os else 'etc' end);
end $$;
revoke all on function public.link_hit(text, text) from public;
grant execute on function public.link_hit(text, text) to anon, authenticated;

-- ===== 보기 =====
-- 출처별 (최근 7일):  select src 출처, count(*) 전체, count(*) filter (where os='android') 안드, count(*) filter (where os='ios') 아이폰 from link_click where at > now() - interval '7 days' group by 1 order by 2 desc;
-- 날짜별:            select (at at time zone 'Asia/Seoul')::date 날짜, src 출처, count(*) from link_click group by 1, 2 order by 1 desc, 3 desc;

-- ================= ③ 돌아와요 우편: 24시간 미접속 (comeback_mail.sql) =================
-- 돌아와요 우편 (2026-12-04 · 12-06 24시간으로): 매일 한국 시간 20시에 24시간 넘게 접속하지 않은 로그인 계정에게 우편 + 푸시
--   · 같은 사람은 4일에 한 번만 (계속 안 들어오면 4일마다 다시)
--   · 우편은 4일 동안만 받을 수 있어서, 오래 안 들어온 사람이 돌아와도 한 번에 한 통만 받음 (겹쳐 받기 없음)
--   · 운영자 · 정지 계정 · 게스트(계정 없음)는 빠짐
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전)
--
-- 지금 바로 한 번 보내 보기:   select comeback_mail();
-- 보낸 기록:                    select * from comeback_list;
-- 매일 자동 보내기 끄기:        select cron.unschedule('comeback-mail');
-- 보상 바꾸기: 아래 함수의 jade · tickets · hours 숫자를 고쳐서 이 파일을 다시 Run

create table if not exists public.comeback_log (
  user_id uuid not null,
  sent_at timestamptz not null default now(),
  mail_id text
);
create index if not exists comeback_log_user on public.comeback_log (user_id, sent_at desc);
alter table public.comeback_log enable row level security;
revoke all on public.comeback_log from anon, authenticated;

create or replace function public.comeback_mail() returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uids text[]; v_nicks text[];
  v_at bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_id text := 'm' || v_at;
begin
  select array_agg(s.user_id::text), array_agg(coalesce(s.data ->> 'name', '?')) into v_uids, v_nicks
    from saves s
   where s.updated_at < now() - interval '24 hours'
     and s.data ->> 'kind' is not null
     and s.user_id not in (select user_id from admins)
     and s.user_id not in (select user_id from bans)
     and not exists (select 1 from comeback_log c where c.user_id = s.user_id and c.sent_at > now() - interval '4 days' + interval '1 hour');   -- 4일에 한 번 (매일 같은 시각에 돌아서 1시간 여유)
  if v_uids is null then return '보낼 사람이 없어요'; end if;
  insert into docs (path, col, doc_id, owner, data) values ('mail/' || v_id, 'mail', v_id, null, jsonb_build_object(
    'at', v_at, 'title', '보고 싶었어요, 차사님!',
    'body', '한동안 저승이 조용했어요. 차사님이 돌아오길 기다리며 작은 선물을 준비했어요. 혼 3시간치와 옥, 소환권으로 다시 힘차게 시작해 봐요!',
    'jade', 150, 'tickets', 10, 'hours', 3, 'souls', 0, 'decor', '',
    'until', v_at + 4::bigint * 86400000,                                     -- 4일 동안만 받을 수 있음 (다음 우편과 겹치지 않게)
    'to', 'user', 'uids', to_jsonb(v_uids), 'nicks', to_jsonb(v_nicks)));
  insert into comeback_log (user_id, mail_id) select u::uuid, v_id from unnest(v_uids) u;
  return array_length(v_uids, 1) || '명에게 보냈어요 (' || v_id || ')';
end $$;
revoke all on function public.comeback_mail() from public, anon, authenticated;

-- 보낸 기록 (최근 순)
drop view if exists public.comeback_list;
create view public.comeback_list with (security_invoker = true) as
  select to_char(c.sent_at at time zone 'Asia/Seoul', 'MM-DD HH24:MI') as 보낸시각, c.mail_id as 우편,
         count(*) as 사람수,
         count(*) filter (where exists (select 1 from saves s where s.user_id = c.user_id and s.updated_at > c.sent_at)) as 돌아온사람,
         count(*) filter (where exists (select 1 from saves s, docs m where s.user_id = c.user_id and m.col = 'mail' and m.doc_id = c.mail_id and coalesce(s.data -> 'mailGot', '{}'::jsonb) ? c.mail_id)) as 받은사람
    from comeback_log c group by c.sent_at, c.mail_id order by c.sent_at desc;
revoke all on public.comeback_list from anon, authenticated;

-- 오늘 손으로 보낸 '보고 싶었어요' 우편을 받은 사람은 기록에 넣어 둠 (오늘 20시에 또 받지 않게) · 기록이 비어 있을 때만
insert into comeback_log (user_id, sent_at, mail_id)
select u::uuid, to_timestamp((m.data ->> 'at')::bigint / 1000.0), m.doc_id
  from docs m, jsonb_array_elements_text(m.data -> 'uids') u
 where m.col = 'mail' and m.data ->> 'title' = '보고 싶었어요, 차사님!' and m.data ->> 'to' = 'user'
   and (m.data ->> 'at')::bigint > (extract(epoch from now() - interval '4 days') * 1000)::bigint
   and not exists (select 1 from comeback_log);

-- 매일 한국 시간 20:00 (UTC 11:00) 자동 실행
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'comeback-mail';
    perform cron.schedule('comeback-mail', '0 11 * * *', $c$select public.comeback_mail()$c$);
  end if;
end $$;

-- ================= ④ 낚시 경쟁 (fishing_event.sql) =================
-- ===== 낚시 경쟁 업데이트: 전설 출몰 · 오늘의 낚시왕 · 현상수배 · 금빛 미끼 (앱 1.1.1 이후) =====
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전).
-- 먼저 실행돼 있어야 하는 것: monthly_pass.sql(iap_receipts · iap_refunds), push.sql(push_cfg · 우편 알림), anticheat_relax.sql
--
-- 하는 일
--  1) 전설 출몰: 매일 한국 시간 22:00~22:30. 미끼 1개 = 1번 던지기 (하루 낚시 5번과 따로) · 한 번 출몰에 최대 50번
--     · 혼불 미끼(무료): 하루 5개 · 광고 +1 (하루 3번) · 원귀/백귀야행/저승탑에서 가끔 +1 (하루 3개까지) · 남은 혼불은 15개까지 이월
--     · 금빛 미끼(유료): 결제 기록(iap_receipts)으로 서버가 셈 · 남은 것은 기한 없이 이월
--     · 무엇이 잡힐지(이무기 · 등급 · 크기)는 서버가 정함 (fish_ev_cast)
--  2) 오늘의 낚시왕: 그날 출몰 중 가장 큰 한 마리로 순위 (이무기 > 다른 물고기) · 22:31 자동 정산 → 우편 · 1위에게 24시간 버프와 칭호
--  3) 현상수배: 매주 월요일 0시 자동으로 A · S · SS 한 종씩 (지난주와 겹치지 않음) · 그 물고기 상위 10% 크기 · 수배서마다 선착순 10명
--  4) 낚시왕 월정액: 바로 금빛 미끼 10개 + 30일 동안 매일 5개(접속해서 받기) + 현상금 옥 1.5배
--  5) 모든 보상(옥 · 소환권 · 혼)은 우편으로 → 저장 검사(check_save)가 새로 받은 우편 옥 · 소환권을 허용량에 더함 (anticheat_relax.sql 그대로 호환)
--
-- 운영자 쓰는 법 (한 줄씩)
--  · 켜기/끄기:            select set_balance('{"fishEvOn": 1}');   /   select set_balance('{"fishEvOn": 0}');
--  · 이번 주 수배서 직접 정하기: select fish_bounty_set('jangeo', 'cheolgap', 'imugi');   (A · S · SS 물고기 id, 다음 주는 다시 자동)
--  · 이번 주 수배서 보기:      select fish_bounty_of(fish_week());
--  · 오늘 순위 보기:          select * from fish_rank_today;
--  · 정산 다시 돌리기(안 됐을 때만): select fish_settle();   (같은 날은 두 번 정산되지 않음)
--  · 출몰 알림(푸시) 끄기:    insert into push_cfg (k, v) values ('fish_push', 'off') on conflict (k) do update set v = 'off';

-- ---------- 물고기 표 (게임 fish.js 와 같게) ----------
create or replace function public.fish_def() returns table (id text, g text, t text, c0 numeric, c1 numeric)
language sql immutable as $$
  values ('pirami','C','',6,14),('bungeo','C','',10,30),('mikku','C','',8,20),('songsa','C','d',3,6),('mangdung','C','n',8,18),
         ('megi','B','',30,80),('ingeo','B','',30,70),('gamul','B','',40,90),('napja','B','d',5,10),('gaja','B','n',20,45),
         ('ssogari','A','',25,50),('jangeo','A','',50,120),('bingeo','A','n',8,15),('bogeo','A','n',15,40),('bidan','A','d',40,90),
         ('euneo','S','n',15,30),('geumbung','S','',10,25),('cheolgap','S','',100,250),
         ('imugi','SS','',150,400),('goldking','SS','d',80,160)
$$;

-- ---------- 표 ----------
create table if not exists public.fish_bait (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  h        int  not null default 0,          -- 혼불 미끼 (무료)
  h_day    date,                             -- 하루 5개를 마지막으로 준 날
  ad_day   date, ad_n int not null default 0,       -- 광고로 받은 날 · 횟수
  drop_day date, drop_n int not null default 0,     -- 줍기로 받은 날 · 개수
  updated_at timestamptz not null default now()
);
create table if not exists public.fish_catch (
  id      bigserial primary key,
  day     date not null,                     -- 한국 날짜
  user_id uuid not null references auth.users (id) on delete cascade,
  bait    text not null,                     -- h 혼불 · y 금빛
  kind    text not null,                     -- im 이무기 · f 물고기 · t 보물
  fish    text not null,
  g       text not null,
  cm      numeric not null default 0,
  q       numeric not null default 0,
  score   numeric not null default 0,
  at      timestamptz not null default now()
);
create index if not exists fish_catch_day on public.fish_catch (day, score desc, at);
create index if not exists fish_catch_user on public.fish_catch (user_id, day);
create table if not exists public.fish_pass_claims (
  day date not null, user_id uuid not null references auth.users (id) on delete cascade, at timestamptz not null default now(),
  primary key (day, user_id)
);
create table if not exists public.fish_bounty_week (wk bigint primary key, a text not null, s text not null, ss text not null);   -- 운영자 지정 (없으면 자동)
create table if not exists public.fish_bounty_win (
  wk bigint not null, slot text not null, user_id uuid not null references auth.users (id) on delete cascade,
  nick text, fish text, cm numeric, at timestamptz not null default now(),
  primary key (wk, slot, user_id)
);
create table if not exists public.fish_king (day date primary key, user_id uuid, nick text, score numeric, until timestamptz not null);
create table if not exists public.fish_settled (day date primary key, at timestamptz not null default now(), note text);
do $$ declare t text; begin
  foreach t in array array['fish_bait','fish_catch','fish_pass_claims','fish_bounty_week','fish_bounty_win','fish_king','fish_settled'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------- 도우미 ----------
create or replace function public.fish_kday() returns date language sql stable as $$ select (now() at time zone 'Asia/Seoul')::date $$;
create or replace function public.fish_week() returns bigint language sql stable as $$
  select floor((extract(epoch from now()) * 1000 + 9 * 3600000 + 3 * 86400000) / (7 * 86400000))::bigint $$;
-- 출몰 중인지: 22:00:00 ~ 22:29:59 (한국 시간)
create or replace function public.fish_live() returns boolean language sql stable as $$
  select extract(hour from now() at time zone 'Asia/Seoul') = 22 and extract(minute from now() at time zone 'Asia/Seoul') < 30 $$;
create or replace function public.fish_on() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select (data ->> 'fishEvOn')::numeric from docs where path = 'config/balance' and jsonb_typeof(data -> 'fishEvOn') = 'number'), 0) > 0 $$;
create or replace function public.fish_nick(p uuid) returns text language sql stable security definer set search_path = public as $$
  select coalesce((select data ->> 'nick' from docs where col = 'rank' and doc_id = p::text), '이름 모를 차사') $$;
-- 결제 기록(환불 뺌): 이 계정(또는 로그인 전 이 기기)의 것
create or replace function public.fish_receipts(p_uid uuid, p_dev text) returns table (product text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select x.product, x.created_at from iap_receipts x
   where x.product in ('fish_bait_10', 'fish_bait_33', 'fish_bait_75', 'fish_king_pass')
     and (x.user_id = p_uid or (x.user_id is null and coalesce(p_dev, '') <> '' and x.dev = p_dev))
     and not exists (select 1 from iap_refunds f where f.store = x.store and f.tx_id = x.tx_id)
$$;
-- 낚시왕 월정액 끝나는 때 (이어 사면 30일씩 이어 붙임)
create or replace function public.fish_pass_until(p_uid uuid, p_dev text) returns timestamptz
language plpgsql stable security definer set search_path = public as $$
declare r record; u timestamptz := null;
begin
  for r in select created_at from fish_receipts(p_uid, p_dev) where product = 'fish_king_pass' order by created_at loop
    u := greatest(coalesce(u, r.created_at), r.created_at) + interval '30 days';
  end loop;
  return u;
end $$;
-- 남은 금빛 미끼 = 산 것 + 월정액(바로 10 · 매일 받은 5) − 쓴 것
create or replace function public.fish_y_left(p_uid uuid, p_dev text) returns int
language sql stable security definer set search_path = public as $$
  select greatest(0,
      coalesce((select sum(case product when 'fish_bait_10' then 10 when 'fish_bait_33' then 33 when 'fish_bait_75' then 75 when 'fish_king_pass' then 10 else 0 end) from fish_receipts(p_uid, p_dev)), 0)
    + 5 * (select count(*) from fish_pass_claims c where c.user_id = p_uid)
    - (select count(*) from fish_catch k where k.user_id = p_uid and k.bait = 'y'))::int
$$;
-- 오늘 혼불 하루치(5개) 주기: 이월은 15개까지 (이미 15개 넘게 있으면 그대로)
create or replace function public.fish_bait_row(p_uid uuid) returns fish_bait
language plpgsql security definer set search_path = public as $$
declare b fish_bait; d date := fish_kday();
begin
  insert into fish_bait (user_id) values (p_uid) on conflict (user_id) do nothing;
  select * into b from fish_bait where user_id = p_uid for update;
  if b.h_day is distinct from d then
    update fish_bait set h = greatest(h, least(h + 5, 15)), h_day = d, updated_at = now() where user_id = p_uid returning * into b;
  end if;
  return b;
end $$;
-- 지금 낚시왕 버프를 가진 사람 (어제 1위 · 정산 뒤 24시간)
create or replace function public.fish_king_now() returns fish_king language sql stable security definer set search_path = public as $$
  select * from fish_king where until > now() order by day desc limit 1 $$;

-- ---------- 현상수배 ----------
-- 자동: 주 번호로 정해짐 (같은 등급 안에서 매주 다른 물고기) · 지난주를 운영자가 정했으면 그것과도 안 겹치게
create or replace function public.fish_bounty_auto(w bigint, gr text) returns text
language plpgsql stable security definer set search_path = public as $$
declare ids text[]; n int; i int; prev text;
begin
  ids := case gr when 'A' then array['ssogari','jangeo','bingeo','bogeo','bidan'] when 'S' then array['euneo','geumbung','cheolgap'] else array['imugi','goldking'] end;
  n := array_length(ids, 1);
  i := case gr when 'A' then (w * 2) % n when 'S' then (w + 1) % n else w % n end;
  select case gr when 'A' then a when 'S' then s else ss end into prev from fish_bounty_week where wk = w - 1;
  if prev is not null and ids[i + 1] = prev then i := (i + 1) % n; end if;
  return ids[i + 1];
end $$;
create or replace function public.fish_bounty_of(w bigint) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o fish_bounty_week; a text; s text; ss text;
begin
  select * into o from fish_bounty_week where wk = w;
  a := coalesce(o.a, fish_bounty_auto(w, 'A')); s := coalesce(o.s, fish_bounty_auto(w, 'S')); ss := coalesce(o.ss, fish_bounty_auto(w, 'SS'));
  return jsonb_build_object('wk', w, 'A', a, 'S', s, 'SS', ss);
end $$;
-- 운영자: 이번 주 수배서 직접 정하기 (fish_def 의 id)
create or replace function public.fish_bounty_set(p_a text, p_s text, p_ss text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from fish_def() where id = p_a and g = 'A') or not exists (select 1 from fish_def() where id = p_s and g = 'S') or not exists (select 1 from fish_def() where id = p_ss and g = 'SS') then
    raise exception 'A · S · SS 등급 물고기 id 를 순서대로 넣어 주세요 (예: jangeo, cheolgap, imugi)'; end if;
  insert into fish_bounty_week (wk, a, s, ss) values (fish_week(), p_a, p_s, p_ss) on conflict (wk) do update set a = excluded.a, s = excluded.s, ss = excluded.ss;
  return fish_bounty_of(fish_week());
end $$;
-- 크기 기준: 상위 10% (게임의 '월척'과 같음)
create or replace function public.fish_bounty_min(p_fish text) returns numeric language sql stable as $$
  select round(c0 + (c1 - c0) * 0.9) from fish_def() where id = p_fish $$;
-- 이번 주 수배서 현황 (자리 · 잡은 사람)
create or replace function public.fish_bounty_info(p_uid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with b as (select fish_bounty_of(fish_week()) j)
  select (select j from b) || jsonb_build_object('win', jsonb_build_object(
    'A',  coalesce((select jsonb_agg(jsonb_build_object('nick', w.nick, 'cm', w.cm, 'me', w.user_id = p_uid) order by w.at) from fish_bounty_win w where w.wk = fish_week() and w.slot = 'A'), '[]'),
    'S',  coalesce((select jsonb_agg(jsonb_build_object('nick', w.nick, 'cm', w.cm, 'me', w.user_id = p_uid) order by w.at) from fish_bounty_win w where w.wk = fish_week() and w.slot = 'S'), '[]'),
    'SS', coalesce((select jsonb_agg(jsonb_build_object('nick', w.nick, 'cm', w.cm, 'me', w.user_id = p_uid) order by w.at) from fish_bounty_win w where w.wk = fish_week() and w.slot = 'SS'), '[]')))
$$;
-- 수배 물고기를 잡았을 때 자리 받기 (서버 안에서만 부름) → 우편으로 현상금
create or replace function public.fish_bounty_take(p_uid uuid, p_dev text, p_fish text, p_cm numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare w bigint := fish_week(); b jsonb := fish_bounty_of(w); v_slot text; n int; j int; v_at bigint; u timestamptz;
begin
  v_slot := case p_fish when b ->> 'A' then 'A' when b ->> 'S' then 'S' when b ->> 'SS' then 'SS' else null end;
  if v_slot is null or p_cm < fish_bounty_min(p_fish) then return null; end if;
  if exists (select 1 from admins a where a.user_id = p_uid) then return jsonb_build_object('slot', v_slot, 'admin', true); end if;   -- 운영자는 자리를 차지하지 않음
  perform pg_advisory_xact_lock(hashtext('fishbounty' || w || v_slot));
  if exists (select 1 from fish_bounty_win x where x.wk = w and x.slot = v_slot and x.user_id = p_uid) then return jsonb_build_object('slot', v_slot, 'dup', true); end if;
  select count(*) into n from fish_bounty_win x where x.wk = w and x.slot = v_slot;
  if n >= 10 then return jsonb_build_object('slot', v_slot, 'full', true); end if;
  insert into fish_bounty_win (wk, slot, user_id, nick, fish, cm) values (w, v_slot, p_uid, fish_nick(p_uid), p_fish, p_cm);
  u := fish_pass_until(p_uid, p_dev); j := case when u is not null and u > now() then 300 else 200 end;
  v_at := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  insert into docs (path, col, doc_id, owner, data) values ('mail/mfb' || v_at || left(replace(p_uid::text, '-', ''), 6), 'mail', 'mfb' || v_at || left(replace(p_uid::text, '-', ''), 6), null, jsonb_build_object(
    'at', v_at, 'title', '📜 현상금 도착!', 'body', '현상수배 ' || v_slot || '급 물고기를 낚았어요 (' || (n + 1) || '번째)' || case when j > 200 then ' · 낚시왕 월정액 1.5배' else '' end,
    'jade', j, 'tickets', 5, 'until', v_at + 14 * 86400000::bigint, 'to', 'user', 'uids', jsonb_build_array(p_uid::text)));
  return jsonb_build_object('slot', v_slot, 'ok', true, 'n', n + 1, 'jade', j);
end $$;
revoke all on function public.fish_bounty_take(uuid, text, text, numeric) from public, anon, authenticated;
-- 일반 낚시(하루 5번)로 잡은 수배 물고기: 게임이 부름 (크기 · 물고기 id 를 서버가 다시 확인 · 하루 낚시로 낚을 수 있는 물고기만)
create or replace function public.fish_bounty_claim(p_dev text, p_fish text, p_cm numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); r jsonb; c0 numeric; c1 numeric;
begin
  if v_uid is null or not fish_on() then return jsonb_build_object('ok', false); end if;
  if exists (select 1 from bans b where b.user_id = v_uid) then return jsonb_build_object('ok', false); end if;
  select z.c0, z.c1 into c0, c1 from fish_def() z where z.id = p_fish;
  if c0 is null or p_cm is null or p_cm > c1 or p_cm < c0 then return jsonb_build_object('ok', false, 'bad', true); end if;   -- 있을 수 없는 크기
  r := fish_bounty_take(v_uid, p_dev, p_fish, round(p_cm));
  return coalesce(r, jsonb_build_object('ok', false)) || jsonb_build_object('b', fish_bounty_info(v_uid));
end $$;
revoke all on function public.fish_bounty_claim(text, text, numeric) from public;
grant execute on function public.fish_bounty_claim(text, text, numeric) to authenticated;

-- ---------- 게임이 부르는 함수 ----------
-- 상태: 미끼 · 오늘 쓴 수 · 내 최고 · 낚시왕 · 월정액 · 수배서
create or replace function public.fish_ev_state(p_dev text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); b fish_bait; d date := fish_kday(); k fish_king; u timestamptz; used int; bj jsonb;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'login', true); end if;
  if not fish_on() then return jsonb_build_object('ok', false, 'off', true); end if;
  if exists (select 1 from bans x where x.user_id = v_uid) then return jsonb_build_object('ok', false); end if;
  b := fish_bait_row(v_uid); k := fish_king_now(); u := fish_pass_until(v_uid, p_dev);
  select count(*) into used from fish_catch c where c.user_id = v_uid and c.day = d;
  select jsonb_build_object('kind', c.kind, 'fish', c.fish, 'g', c.g, 'cm', c.cm, 'score', c.score) into bj from fish_catch c where c.user_id = v_uid and c.day = d order by c.score desc, c.at limit 1;
  return jsonb_build_object('ok', true, 'now', floor(extract(epoch from now()) * 1000), 'day', d, 'live', fish_live(),
    'h', b.h, 'y', fish_y_left(v_uid, p_dev), 'used', used, 'cap', 50,
    'adLeft', greatest(0, 3 - case when b.ad_day = d then b.ad_n else 0 end), 'dropLeft', greatest(0, 3 - case when b.drop_day = d then b.drop_n else 0 end),
    'best', bj,
    'king', case when k.user_id is null then null else jsonb_build_object('id', k.user_id, 'nick', k.nick, 'until', floor(extract(epoch from k.until) * 1000), 'me', k.user_id = v_uid) end,
    'pass', case when u is null then 0 else floor(extract(epoch from u) * 1000) end,
    'passGot', exists (select 1 from fish_pass_claims c where c.user_id = v_uid and c.day = d),
    'passLog', coalesce((select jsonb_agg(c.day order by c.day) from fish_pass_claims c where c.user_id = v_uid and c.day > d - 70), '[]'::jsonb),
    'b', fish_bounty_info(v_uid));
end $$;
revoke all on function public.fish_ev_state(text) from public;
grant execute on function public.fish_ev_state(text) to authenticated;

-- 던지기: 미끼 확인 → 이무기 · 보물 · 등급 · 물고기 · 크기를 서버가 정함 → 기록 (순위에 바로 반영)
create or replace function public.fish_ev_cast(p_dev text, p_bait text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); d date := fish_kday(); b fish_bait; used int; yl int; r numeric; q numeric; k fish_king; km numeric := 1;
  w_c numeric; w_b numeric; w_a numeric; w_s numeric; w_ss numeric; tot numeric; gr text; f_id text; f_c0 numeric; f_c1 numeric; v_kind text; hl int; v_fish text; v_cm numeric; v_sc numeric; bt jsonb; best numeric;
begin
  if v_uid is null or not fish_on() then return jsonb_build_object('ok', false, 'why', 'off'); end if;
  if exists (select 1 from bans x where x.user_id = v_uid) then return jsonb_build_object('ok', false, 'why', 'ban'); end if;
  if not fish_live() then return jsonb_build_object('ok', false, 'why', 'time'); end if;
  if p_bait not in ('h', 'y') then return jsonb_build_object('ok', false, 'why', 'bait'); end if;
  perform pg_advisory_xact_lock(hashtext('fishcast' || v_uid::text));   -- 같은 사람이 동시에 여러 번 던져도 하나씩
  b := fish_bait_row(v_uid);
  select count(*) into used from fish_catch c where c.user_id = v_uid and c.day = d;
  if used >= 50 then return jsonb_build_object('ok', false, 'why', 'cap'); end if;
  if p_bait = 'h' then
    if b.h <= 0 then return jsonb_build_object('ok', false, 'why', 'empty'); end if;
    update fish_bait set h = h - 1, updated_at = now() where user_id = v_uid;
  else
    yl := fish_y_left(v_uid, p_dev); if yl <= 0 then return jsonb_build_object('ok', false, 'why', 'empty'); end if;
  end if;
  k := fish_king_now(); if k.user_id = v_uid then km := 1.5; end if;   -- 오늘의 낚시왕: S · SS 확률 1.5배 (이무기 확률 · 크기는 그대로)
  q := case when p_bait = 'y' then power(random(), 0.8) else random() end;   -- 금빛 미끼: 크기가 조금 크게 (평균 50% → 56%, 상위 10% 확률 10% → 12.3%)
  if random() < (case when p_bait = 'y' then 0.045 else 0.015 end) then        -- 이무기: 혼불 1.5% · 금빛 4.5%
    v_kind := 'im'; v_fish := 'imugi_big'; gr := 'L'; v_cm := round(800 + 1200 * q); v_sc := 100000 + v_cm;
  elsif random() < 0.07 then                                                   -- 보물 7%
    v_kind := 't'; v_fish := case when random() < 0.6 then 'pouch' else 'box' end; gr := 'T'; v_cm := 0; v_sc := 0; q := 0;
  else
    if p_bait = 'y' then w_c := 30; w_b := 26; w_a := 23; w_s := 15; w_ss := 6; else w_c := 50; w_b := 28; w_a := 14; w_s := 6.5; w_ss := 1.5; end if;
    w_s := w_s * km; w_ss := w_ss * km; tot := w_c + w_b + w_a + w_s + w_ss; r := random() * tot;
    gr := case when r < w_c then 'C' when r < w_c + w_b then 'B' when r < w_c + w_b + w_a then 'A' when r < w_c + w_b + w_a + w_s then 'S' else 'SS' end;
    select z.id, z.c0, z.c1 into f_id, f_c0, f_c1 from fish_def() z where z.g = gr and z.t <> 'd' order by random() limit 1;   -- 출몰은 밤(22시) → 낮 물고기는 안 나옴
    v_kind := 'f'; v_fish := f_id; v_cm := round(f_c0 + (f_c1 - f_c0) * q);
    v_sc := (case gr when 'C' then 1 when 'B' then 2 when 'A' then 3 when 'S' then 4 else 5 end) * 1000 + round(q * 999);
  end if;
  insert into fish_catch (day, user_id, bait, kind, fish, g, cm, q, score) values (d, v_uid, p_bait, v_kind, v_fish, gr, v_cm, round(q, 4), v_sc);
  if v_kind = 'f' then bt := fish_bounty_take(v_uid, p_dev, v_fish, v_cm); end if;   -- 출몰에서 잡은 수배 물고기도 인정
  select max(score) into best from fish_catch c where c.user_id = v_uid and c.day = d;
  select h into hl from fish_bait where user_id = v_uid;
  return jsonb_build_object('ok', true, 'kind', v_kind, 'fish', v_fish, 'g', gr, 'cm', v_cm, 'q', round(q, 4), 'score', v_sc, 'best', best,
    'h', hl, 'y', fish_y_left(v_uid, p_dev), 'used', used + 1, 'king', km > 1, 'bounty', bt);
end $$;
revoke all on function public.fish_ev_cast(text, text) from public;
grant execute on function public.fish_ev_cast(text, text) to authenticated;

-- 광고 보고 혼불 +1 (하루 3번)
create or replace function public.fish_ev_ad(p_dev text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); d date := fish_kday(); b fish_bait;
begin
  if v_uid is null or not fish_on() then return jsonb_build_object('ok', false); end if;
  b := fish_bait_row(v_uid);
  if b.ad_day = d and b.ad_n >= 3 then return jsonb_build_object('ok', false, 'h', b.h, 'adLeft', 0); end if;
  update fish_bait set h = least(50, h + 1), ad_n = case when ad_day = d then ad_n + 1 else 1 end, ad_day = d, updated_at = now() where user_id = v_uid returning * into b;
  return jsonb_build_object('ok', true, 'h', b.h, 'adLeft', 3 - b.ad_n);
end $$;
revoke all on function public.fish_ev_ad(text) from public;
grant execute on function public.fish_ev_ad(text) to authenticated;

-- 원귀 · 백귀야행 · 저승탑에서 주운 혼불 +1 (확률은 게임이 굴림 · 서버는 하루 3개까지만)
create or replace function public.fish_ev_drop(p_dev text, p_src text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); d date := fish_kday(); b fish_bait;
begin
  if v_uid is null or not fish_on() or p_src not in ('w', 'p', 't') then return jsonb_build_object('ok', false); end if;
  b := fish_bait_row(v_uid);
  if b.drop_day = d and b.drop_n >= 3 then return jsonb_build_object('ok', false, 'dropLeft', 0); end if;
  update fish_bait set h = least(50, h + 1), drop_n = case when drop_day = d then drop_n + 1 else 1 end, drop_day = d, updated_at = now() where user_id = v_uid returning * into b;
  return jsonb_build_object('ok', true, 'h', b.h, 'dropLeft', 3 - b.drop_n);
end $$;
revoke all on function public.fish_ev_drop(text, text) from public;
grant execute on function public.fish_ev_drop(text, text) to authenticated;

-- 낚시왕 월정액: 오늘의 금빛 미끼 5개 받기 (게임 혜택 메뉴에서 직접 누름 · 한국 날짜로 하루 한 번 · 기간 안에서만 · 안 받은 날은 쌓이지 않음)
create or replace function public.fish_pass_claim(p_dev text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); d date := fish_kday(); u timestamptz; n int;
begin
  if v_uid is null then return jsonb_build_object('ok', false); end if;
  if exists (select 1 from bans x where x.user_id = v_uid) then return jsonb_build_object('ok', false, 'ban', true); end if;
  u := fish_pass_until(v_uid, p_dev);
  if u is null or d >= (u at time zone 'Asia/Seoul')::date then return jsonb_build_object('ok', false, 'until', case when u is null then 0 else floor(extract(epoch from u) * 1000) end); end if;
  insert into fish_pass_claims (day, user_id) values (d, v_uid) on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1, 'claimed', n = 0, 'bait', case when n = 1 then 5 else 0 end, 'y', fish_y_left(v_uid, p_dev), 'until', floor(extract(epoch from u) * 1000));
end $$;
revoke all on function public.fish_pass_claim(text) from public;
grant execute on function public.fish_pass_claim(text) to authenticated;

-- 순위: 그날 한 사람당 가장 큰 한 마리 · 10위까지 + 내 순위 (운영자 · 정지 계정 빼고) · 표시용 정보는 순위표(rank) 문서에서
create or replace function public.fish_top(p_day date) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); rows jsonb; my int; tot int;
begin
  with b as (
    select distinct on (c.user_id) c.user_id, c.kind, c.fish, c.g, c.cm, c.score, c.at from fish_catch c
     where c.day = p_day and not exists (select 1 from admins a where a.user_id = c.user_id) and not exists (select 1 from bans x where x.user_id = c.user_id)
     order by c.user_id, c.score desc, c.at),
  r as (select b.*, row_number() over (order by b.score desc, b.at) rn from b)
  select coalesce(jsonb_agg(coalesce(d.data, '{}'::jsonb) || jsonb_build_object('id', r.user_id, 'fk', r.kind, 'ff', r.fish, 'fg', r.g, 'fcm', r.cm, 'fs', r.score) order by r.rn) filter (where r.rn <= 10), '[]'),
         max(case when r.user_id = v_uid then r.rn end), count(*)
    into rows, my, tot
    from r left join docs d on d.col = 'rank' and d.doc_id = r.user_id::text;
  return jsonb_build_object('day', p_day, 'rows', rows, 'my', coalesce(my, 0), 'total', tot);
end $$;
revoke all on function public.fish_top(date) from public;
grant execute on function public.fish_top(date) to anon, authenticated;

-- 알림판: 오늘 이무기를 낚은 사람 (최근 10)
create or replace function public.fish_feed() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x.at desc), '[]') from (
    select fish_nick(c.user_id) nick, c.cm, floor(extract(epoch from c.at) * 1000) at from fish_catch c
     where c.day = fish_kday() and c.kind = 'im' and not exists (select 1 from admins a where a.user_id = c.user_id)
     order by c.at desc limit 10) x
$$;
revoke all on function public.fish_feed() from public;
grant execute on function public.fish_feed() to anon, authenticated;

-- ---------- 정산 (매일 22:31 자동) ----------
-- 1위 옥 200 · 소환권 20 · 혼 2시간 + 칭호/버프 24시간 · 2~3위 옥 150 · 소환권 5 · 4~10위 옥 50 · 소환권 3 · 참여 소환권 1
create or replace function public.fish_settle(p_day date default null) returns text
language plpgsql security definer set search_path = public as $$
declare d date := coalesce(p_day, fish_kday()); r record; v_at bigint; uids jsonb; n_mail int := 0; i int := 0; nick1 text;
begin
  if exists (select 1 from fish_settled where day = d) then return '이미 정산한 날이에요: ' || d; end if;
  if p_day is null and fish_live() then return '아직 출몰 중이에요 (22:30 뒤에 정산)'; end if;
  for r in
    with b as (
      select distinct on (c.user_id) c.user_id, c.kind, c.fish, c.cm, c.score, c.at from fish_catch c
       where c.day = d and not exists (select 1 from admins a where a.user_id = c.user_id) and not exists (select 1 from bans x where x.user_id = c.user_id)
       order by c.user_id, c.score desc, c.at)
    select * from b order by score desc, at limit 10
  loop
    i := i + 1; v_at := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
    insert into docs (path, col, doc_id, owner, data) values ('mail/mfk' || v_at || i, 'mail', 'mfk' || v_at || i, null, jsonb_build_object(
      'at', v_at, 'title', case when i = 1 then '🎣 오늘의 낚시왕 1위!' else '🎣 오늘의 낚시왕 ' || i || '위' end,
      'body', case when r.kind = 'im' then '이무기 ' || to_char(r.cm / 100.0, 'FM990.0') || 'm' else to_char(r.cm, 'FM99990') || 'cm' end || ' 기록으로 ' || i || '위!' || case when i = 1 then ' 24시간 동안 S · SS 물고기 확률 1.5배와 칭호 「오늘의 낚시왕」을 드려요.' else '' end,
      'jade', case when i = 1 then 200 when i <= 3 then 150 else 50 end, 'tickets', case when i = 1 then 20 when i <= 3 then 5 else 3 end,
      'hours', case when i = 1 then 2 else 0 end, 'until', v_at + 7 * 86400000::bigint, 'to', 'user', 'uids', jsonb_build_array(r.user_id::text)));
    n_mail := n_mail + 1;
    if i = 1 then nick1 := fish_nick(r.user_id);
      insert into fish_king (day, user_id, nick, score, until) values (d, r.user_id, nick1, r.score, now() + interval '24 hours') on conflict (day) do nothing; end if;
    perform pg_sleep(0.002);
  end loop;
  select jsonb_agg(distinct c.user_id::text) into uids from fish_catch c
   where c.day = d and not exists (select 1 from admins a where a.user_id = c.user_id) and not exists (select 1 from bans x where x.user_id = c.user_id);
  if uids is not null then
    v_at := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
    insert into docs (path, col, doc_id, owner, data) values ('mail/mfp' || v_at, 'mail', 'mfp' || v_at, null, jsonb_build_object(
      'at', v_at, 'title', '🎣 전설 출몰 참여 선물', 'body', '오늘 밤 전설 출몰에 함께해 주셔서 고마워요! 내일 22시에 또 만나요.',
      'tickets', 1, 'until', v_at + 7 * 86400000::bigint, 'to', 'user', 'uids', uids));
    n_mail := n_mail + 1;
  end if;
  insert into fish_settled (day, note) values (d, '우편 ' || n_mail || '통 · 참여 ' || coalesce(jsonb_array_length(uids), 0) || '명 · 1위 ' || coalesce(nick1, '-'));
  return d || ' 정산 · 우편 ' || n_mail || '통 · 참여 ' || coalesce(jsonb_array_length(uids), 0) || '명 · 1위 ' || coalesce(nick1, '-');
end $$;
revoke all on function public.fish_settle(date) from public, anon, authenticated;

-- 출몰 시작 알림 (21:59): send-push 의 notice 로 모든 기기에 (send-push 를 이번 버전으로 다시 배포해야 동작)
create or replace function public.fish_push() returns text
language plpgsql security definer set search_path = public as $$
declare v_url text; v_hook text;
begin
  if not fish_on() or coalesce((select v from push_cfg where k = 'fish_push'), 'on') <> 'on' then return 'off'; end if;
  select v into v_url from push_cfg where k = 'url'; select v into v_hook from push_cfg where k = 'hook';
  perform net.http_post(url := v_url, headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook', v_hook), body := jsonb_build_object('notice', 'fishev'));
  return 'sent';
end $$;
revoke all on function public.fish_push() from public, anon, authenticated;

-- 운영자 보기: 오늘 순위
drop view if exists public.fish_rank_today;
create view public.fish_rank_today with (security_invoker = true) as
  select row_number() over (order by b.score desc, b.at) 순위, fish_nick(b.user_id) 닉네임,
         case when b.kind = 'im' then '이무기 ' || to_char(b.cm / 100.0, 'FM990.0') || 'm' else b.fish || ' ' || b.cm || 'cm' end 기록,
         (select count(*) from fish_catch c where c.user_id = b.user_id and c.day = fish_kday()) 던진수,
         (select count(*) from fish_catch c where c.user_id = b.user_id and c.day = fish_kday() and c.bait = 'y') 금빛미끼
    from (select distinct on (c.user_id) c.user_id, c.kind, c.fish, c.cm, c.score, c.at from fish_catch c where c.day = fish_kday() order by c.user_id, c.score desc, c.at) b;
revoke all on public.fish_rank_today from anon, authenticated;

-- ---------- 자동 실행 (pg_cron) ----------
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname in ('fish-settle', 'fish-push');
    perform cron.schedule('fish-settle', '31 13 * * *', $c$select public.fish_settle()$c$);   -- UTC 13:31 = 한국 22:31
    perform cron.schedule('fish-push', '59 12 * * *', $c$select public.fish_push()$c$);       -- UTC 12:59 = 한국 21:59
  end if;
end $$;

select case when exists (select 1 from pg_extension where extname = 'pg_cron') then '완료 · 자동 정산(22:31) · 출몰 알림(21:59) 예약됨' else '완료 · pg_cron 이 꺼져 있어 자동 정산이 예약되지 않았어요 (Database → Extensions 에서 pg_cron 켜고 다시 Run)' end as 결과;

-- ================= ⑤ 낚시 켜기 (지금은 실행하지 마세요) =================
-- 금빛 미끼 3종 · 낚시왕 월정액이 구글 · 애플에서 승인(활성)되고, 1.1.1이 스토어에 배포된 뒤에
-- 아래 줄 맨 앞의 -- 를 지우고 그 줄만 실행:
-- select set_balance('{"fishEvOn": 1}');
-- 끄기: select set_balance('{"fishEvOn": 0}');
