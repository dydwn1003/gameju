-- 운영 리포트 한 번에 보기 (2026-12-04)
-- 처음 한 번: 이 파일을 Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전)
-- 그다음부터는 이 한 줄만:   select * from report_all();
--
-- 나오는 것 (섹션 순서대로, 각 섹션 첫 줄은 칸 이름)
--  1 요약        접속 · 업데이트 · 매출 · 새 상품 · 계정 · 저승탑 · 안전
--  2 일별        최근 30일: 접속 · 신규 · 평균분 · 결제건수 · 결제자 · 매출
--  3 주간        최근 12주(월요일 시작): 주간접속 · 하루평균 · 신규 · 평균분 · 결제건수 · 결제자 · 매출
--  4 기기 마지막접속   (게스트 포함) 얼마나 오래 안 들어왔는지
--  5 계정 마지막접속   (로그인 계정) 구간별 평균 계급 · 윤회 · 결제
--  6 다시 부를 결제자  결제했는데 3일 넘게 안 들어온 계정
--  7 멈춘 계급        7일 넘게 안 들어온 계정의 환 · 계급
-- 매출은 판매가 기준(수수료 빼기 전) · 서버가 확인한 결제만 · 테스트(샌드박스) 결제 제외 · 운영자 계정 제외

create or replace function public.iap_won(p text) returns integer language sql immutable as $$
  select case p when 'jade_100' then 1200 when 'jade_550' then 5900 when 'jade_1200' then 12000 when 'starter_pack' then 1200
    when 'promo_pack' then 3300 when 'yeomra_seal_7d' then 9900 when 'remove_ads' then 6900 when 'monthly_pass' then 5900
    when 'rank_pack_4' then 3900 when 'rank4_pack' then 3900 when 'rank_pack_5' then 5900 when 'rank5_pack' then 5900
    when 'rank_pack_6' then 7900 when 'rank6_pack' then 7900 when 'rank_pack_7' then 9900 when 'rank7_pack' then 9900 when 'season_pass' then 14900 when 'lvpack_1' then 2900 when 'lvpack_2' then 4900 when 'lvpack_3' then 7900 when 'world_pack_1' then 3900 when 'world_pack_2' then 4900 when 'world_pack_3' then 5900 when 'world_pack_4' then 7900 when 'world_pack_5' then 9900
    when 'chair_cc0' then 1200 when 'chair_cc1' then 1900 when 'chair_cc2' then 2500 when 'chair_cc3' then 3300 when 'chair_cc4' then 3900
    when 'chair_cc5' then 4900 when 'chair_cc6' then 5900 when 'chair_cc7' then 7900 when 'chair_cc8' then 9900 else 0 end
$$;

drop function if exists public.report_all();
create or replace function public.report_all()
returns table (순서 integer, 섹션 text, 항목 text, c1 text, c2 text, c3 text, c4 text, c5 text, c6 text, c7 text)
language sql stable security definer set search_path = public as $$
with kd as (select (now() at time zone 'Asia/Seoul')::date as d),
pay as (select created_at, (created_at at time zone 'Asia/Seoul')::date as d, date_trunc('week', created_at at time zone 'Asia/Seoul')::date as w,
               coalesce(user_id::text, dev) as who, user_id, product, iap_won(product) as won
          from iap_receipts where coalesce(info->>'sandbox','false') <> 'true' and coalesce(info->>'test','false') <> 'true'),
sv as (select * from saves where user_id not in (select user_id from admins) and data->>'kind' is not null),
st as (select * from stats where day > (select d from kd) - 84),
-- 1 요약
summary(n, k, v) as (values
  (1,'오늘 접속 (기기)', (select count(*) from st where day = (select d from kd))::text),
  (2,'오늘 신규', (select count(*) from st where day = (select d from kd) and first_day = day)::text),
  (3,'어제 접속', (select count(*) from st where day = (select d from kd) - 1)::text),
  (4,'최근 7일 접속', (select count(distinct dev) from st where day > (select d from kd) - 7)::text),
  (5,'최근 30일 접속', (select count(distinct dev) from st where day > (select d from kd) - 30)::text),
  (6,'오늘 평균 플레이(분)', (select coalesce(round(avg(sec)/60.0),0)::text from st where day = (select d from kd))),
  (7,'그저께 시작 → 어제 재접속률(%)', (select coalesce(round(100.0*count(*) filter (where exists (select 1 from stats x where x.dev = s.dev and x.day = s.first_day + 1))/nullif(count(*),0),1),0)::text from (select distinct dev, first_day from st where first_day = (select d from kd) - 2) s)),
  (8,'오늘 안드로이드 1.0.9 비율(%)', (select coalesce(round(100.0*count(*) filter (where ver = '1.0.9')/nullif(count(*),0),1),0)::text from st where day = (select d from kd) and os = 'android')),
  (9,'오늘 아이폰 1.0.9 비율(%)', (select coalesce(round(100.0*count(*) filter (where ver = '1.0.9')/nullif(count(*),0),1),0)::text from st where day = (select d from kd) and os = 'ios')),
  (10,'오늘 매출(원)', (select coalesce(sum(won),0) from pay where d = (select d from kd))::text),
  (11,'어제 매출(원)', (select coalesce(sum(won),0) from pay where d = (select d from kd) - 1)::text),
  (12,'최근 7일 매출(원)', (select coalesce(sum(won),0) from pay where created_at > now() - interval '7 days')::text),
  (13,'최근 30일 매출(원)', (select coalesce(sum(won),0) from pay where created_at > now() - interval '30 days')::text),
  (14,'누적 매출(원)', (select coalesce(sum(won),0) from pay)::text),
  (15,'최근 7일 결제자', (select count(distinct who) from pay where created_at > now() - interval '7 days')::text),
  (16,'월급 봉투 판매(누적)', (select count(*) from pay where product = 'monthly_pass')::text),
  (17,'월급 봉투 사용 중', (select count(*) from month_pass_list where 끝나는날 > now() at time zone 'Asia/Seoul')::text),
  (18,'승진 기념 패키지 판매(누적)', (select count(*) from pay where product like 'rank%pack%')::text),
  (19,'로그인 계정', (select count(*) from sv)::text),
  (20,'최근 3일 접속 계정', (select count(*) from sv where updated_at > now() - interval '3 days')::text),
  (21,'염라대왕 (이번 생)', (select count(*) from sv where coalesce((data->>'rank')::int,0) >= 8)::text),
  (22,'윤회한 계정', (select count(*) filter (where coalesce((data->>'reborn')::int,0) > 0) || '명 (최고 ' || coalesce(max((data->>'reborn')::int),0) || '환)' from sv)),
  (23,'최근 7일 저승탑 30층', (select count(*) from sv where updated_at > now() - interval '7 days' and coalesce((data->'tw'->>'f')::int,0) >= 30)::text),
  (24,'정지 계정', (select count(*) from bans)::text),
  (25,'최근 7일 자동 정지', (select count(*) from anticheat_log where action = 'ban' and at > now() - interval '7 days')::text),
  (26,'최근 7일 이상 기록', (select count(*) from anticheat_log where action = 'flag' and at > now() - interval '7 days')::text)),
-- 2 일별
days as (select generate_series((select d from kd) - 29, (select d from kd), interval '1 day')::date as d),
daily as (select days.d, coalesce(s.dau,0) dau, coalesce(s.nw,0) nw, coalesce(s.am,0) am, coalesce(p.cnt,0) cnt, coalesce(p.payers,0) payers, coalesce(p.won,0) won
            from days left join (select day, count(*) dau, count(*) filter (where first_day = day) nw, round(avg(sec)/60.0) am from st group by day) s on s.day = days.d
                      left join (select d, count(*) cnt, count(distinct who) payers, sum(won) won from pay group by d) p on p.d = days.d),
-- 3 주간
wk as (select date_trunc('week', day)::date w, count(distinct dev) wau, round(count(*)::numeric / count(distinct day)) adau,
              count(distinct dev) filter (where first_day >= date_trunc('week', day)::date) nw, round(avg(sec)/60.0) am from st group by 1),
weekly as (select wk.*, coalesce(p.cnt,0) cnt, coalesce(p.payers,0) payers, coalesce(p.won,0) won
             from wk left join (select w, count(*) cnt, count(distinct who) payers, sum(won) won from pay group by w) p on p.w = wk.w),
-- 4 기기 마지막 접속 (게스트 포함 · 전체 기간)
devs as (select (select d from kd) - max(day) g, count(*) dp, sum(sec)/60 tm from stats group by dev),
devb as (select case when g <= 0 then '1) 오늘' when g = 1 then '2) 어제' when g <= 3 then '3) 2~3일 전' when g <= 7 then '4) 4~7일 전'
                     when g <= 14 then '5) 8~14일 전' when g <= 30 then '6) 15~30일 전' else '7) 30일 넘음' end b, count(*) c, round(avg(dp),1) adp, round(avg(tm)) atm
           from devs group by 1),
-- 5 계정 마지막 접속
acc as (select extract(epoch from now() - s.updated_at)/3600 h, coalesce((s.data->>'rank')::int,0) rk, coalesce((s.data->>'reborn')::int,0) rb,
               exists (select 1 from iap_receipts r where r.user_id = s.user_id) paid from sv s),
accb as (select case when h < 24 then '1) 24시간 안' when h < 72 then '2) 1~3일' when h < 168 then '3) 3~7일' when h < 336 then '4) 7~14일'
                     when h < 720 then '5) 14~30일' else '6) 30일 넘음' end b, count(*) c, round(avg(rk),1) ar, count(*) filter (where rb > 0) rb, count(*) filter (where paid) pd
           from acc group by 1),
-- 6 결제했는데 3일 넘게 안 들어온 계정
lost as (select s.data->>'name' nm, left(replace(s.user_id::text,'-',''),8) code, coalesce((s.data->>'reborn')::int,0) rb, coalesce((s.data->>'rank')::int,0) rk,
                s.updated_at ua, (select count(*) from iap_receipts r where r.user_id = s.user_id) np
           from sv s where s.updated_at < now() - interval '3 days' and exists (select 1 from iap_receipts r where r.user_id = s.user_id)),
-- 7 멈춘 계급 (7일 넘게 안 들어온 계정)
stuck as (select coalesce((data->>'reborn')::int,0) rb, coalesce((data->>'rank')::int,0) rk, count(*) c, round(avg(coalesce((data->>'playSec')::numeric,0))/3600,1) ph
            from sv where updated_at < now() - interval '7 days' group by 1,2)
select * from (
  select 10000, '1 요약', '── 지표 ──', '값', null, null, null, null, null, null
  union all select 10000 + n, '1 요약', k, v, null, null, null, null, null, null from summary
  union all select 20000, '2 일별', '── 날짜 ──', '접속', '신규', '평균분', '결제건수', '결제자', '매출원', null
  union all select 20000 + ((select d from kd) - d) + 1, '2 일별', to_char(d, 'MM-DD Dy'), dau::text, nw::text, am::text, cnt::text, payers::text, won::text, null from daily
  union all select 30000, '3 주간', '── 주 시작(월) ──', '주간접속', '하루평균', '신규', '평균분', '결제건수', '결제자', '매출원'
  union all select 30000 + ((select d from kd) - w) + 1, '3 주간', to_char(w, 'MM-DD'), wau::text, adau::text, nw::text, am::text, cnt::text, payers::text, won::text from weekly
  union all select 40000, '4 기기 마지막접속', '── 구간 ──', '기기수', '비율(%)', '평균접속일수', '평균총플레이분', null, null, null
  union all select 40000 + left(b,1)::int, '4 기기 마지막접속', b, c::text, round(100.0*c/sum(c) over (),1)::text, adp::text, atm::text, null, null, null from devb
  union all select 50000, '5 계정 마지막접속', '── 구간 ──', '계정수', '평균계급', '윤회함', '결제한적있음', null, null, null
  union all select 50000 + left(b,1)::int, '5 계정 마지막접속', b, c::text, ar::text, rb::text, pd::text, null, null, null from accb
  union all select 60000, '6 다시 부를 결제자', '── 닉 (코드) ──', '환', '계급', '마지막접속', '안들어온일수', '결제횟수', null, null
  union all select 60000 + row_number() over (order by ua desc)::int, '6 다시 부를 결제자', coalesce(nm,'?') || ' (' || code || ')', rb::text, rk::text,
                   to_char(ua at time zone 'Asia/Seoul','MM-DD HH24:MI'), (now()::date - ua::date)::text, np::text, null, null from lost
  union all select 70000, '7 멈춘 계급 (7일+ 미접속)', '── 환 · 계급 ──', '계정수', '평균플레이시간', null, null, null, null, null
  union all select 70001 + rb * 10 + rk, '7 멈춘 계급 (7일+ 미접속)', rb || '환 ' || rk || '계급', c::text, ph::text, null, null, null, null, null from stuck
) t (순서, 섹션, 항목, c1, c2, c3, c4, c5, c6, c7) order by 순서;
$$;
revoke all on function public.report_all() from public, anon, authenticated;

select 'ok — 이제 select * from report_all(); 로 보면 돼요';
