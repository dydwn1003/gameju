-- ===== 주간 순위 (백귀야행 최고 콤보 · 직접 잡은 원귀 수 · 원귀 탑) =====
-- 앱 1.0.8 부터 순위 문서(rank)에 wk(주 번호) · wc(콤보) · ww(원귀) · tf(탑 층) · tt(탑 걸린 초) · wt(탑 점수 = 층×100000 − 초)를 함께 올려요.
-- 한 주 = 한국 시간 월요일 0시 ~ 일요일 24시. 마감 · 보상 우편은 월요일 00:00 (콤보 · 원귀 · 탑 순위 따로)
-- ※ 마감(weekly_close) · 자동 마감 예약 · 지난주 기록 보존 · 받는 사람(계정 기준)은 docs/weekly_close_0000.sql 이 최신이에요. 이 파일을 다시 실행했다면 그 파일도 이어서 실행하세요.
--   1위 칭호 + 옥 50 + 소환권 8 · 2위 칭호 + 옥 30 + 소환권 6 · 3위 칭호 + 옥 20 + 소환권 5
--   1~3위는 다음 마감까지 혼 수확량(혼 1개를 거둘 때 얻는 양) +3% / +2% / +1% (앱이 week/champ 를 보고 적용 · 여러 순위면 합산)
--   4~10위 옥 10 + 소환권 3 · 참여(이번 주 기록이 있는 사람) 옥 10 + 소환권 1
-- 운영자(admins)는 주간 콤보 · 원귀 · 탑 순위와 보상에서 빠져요 (운영자 순위 저장 자체도 admin_rank_fix.sql 이 막아요).
-- 미리 실행해도 안전: 1.0.7 이하 앱은 wk 를 안 보내서 검사(트리거)를 그냥 지나가요. 자동 마감(pg_cron)은 정식 출시 뒤에 켜세요.
-- Supabase → SQL Editor 에 이 파일 전체를 붙여 넣고 Run (한 번만)

-- 1) 주 번호 (게임과 같은 계산)
create or replace function public.week_id(ts timestamptz default now()) returns bigint
language sql stable as $$
  select floor((extract(epoch from ts) * 1000 + 9 * 3600000 + 3 * 86400000) / (7 * 86400000))::bigint
$$;

-- 탑 tf층까지 아무리 빨라도 걸리는 시간(초)의 0.7배 (탑 스킬 · 옥 부적 · 1초 10번 터치까지 모두 겹친 최대 화력 기준) — 이보다 빠르면 기록을 지움
create or replace function public.tower_min_sec(p_f int) returns numeric
language sql immutable as $$
  select coalesce(sum(case when f % 10 = 5 then 12 else 7 * power(1.11, f - 1) * (case when f = 20 then 5 when f = 30 then 3.8 when f % 10 = 0 then 2.5 else 1 end) / 60 end), 0) * 0.7 from generate_series(1, least(greatest(p_f, 0), 30)) f   -- 5층대 피하기 12초
$$;

-- 2) 순위 문서 검사: 이번 주가 아닌 기록은 0으로 · 콤보 150 · 원귀 3000 · 탑 30층 넘으면 자름 · 탑을 말도 안 되게 빨리 오르면 탑 기록 0
create or replace function public.week_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare d jsonb := new.data; w text := public.week_id(now())::text; tf int; tt numeric;
begin
  if new.col <> 'rank' or auth.uid() is null or not (d ? 'wk') then return new; end if;
  if d ->> 'wk' <> w then d := d || jsonb_build_object('wk', w, 'wc', 0, 'ww', 0, 'tf', 0, 'tt', 0, 'wt', 0); end if;   -- 기기 시계가 다른 주를 가리키면 이번 주 기록 없음으로
  tf := least(greatest(coalesce((d ->> 'tf')::numeric, 0), 0), 30)::int; tt := greatest(coalesce((d ->> 'tt')::numeric, 0), 0);
  if tf > 0 and tt < public.tower_min_sec(tf) then tf := 0; tt := 0; end if;
  d := d || jsonb_build_object(
    'wc', least(greatest(coalesce((d ->> 'wc')::numeric, 0), 0), 150)::int,
    'ww', least(greatest(coalesce((d ->> 'ww')::numeric, 0), 0), 3000)::int,
    'tf', tf, 'tt', round(tt, 1), 'wt', case when tf > 0 then tf * 100000 - least(99999, round(tt))::int else 0 end);
  new.data := d;
  return new;
end $$;
drop trigger if exists docs_weekguard on public.docs;
create trigger docs_weekguard before insert or update on public.docs
  for each row execute function public.week_guard();

-- 3) 지난주 마감: 보상 우편 + 1~3위 칭호(week/champ) · 같은 주는 한 번만
create or replace function public.weekly_close(p_wk bigint default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  w bigint := coalesce(p_wk, public.week_id(now()) - 1); ws text := w::text;
  b text; r record; i int; top3 text[]; nicks text[]; n_mail int := 0;
  champ jsonb := jsonb_build_object('wk', w, 'at', floor(extract(epoch from now()) * 1000)::bigint);
  jade int[] := array[50, 30, 20]; tk int[] := array[8, 6, 5];   -- 옥은 줄이고 소환권(1장 ≈ 옥 50)을 늘림
  bname text; unit text;
begin
  if exists (select 1 from docs where path = 'week/done' || ws) then return '이미 마감한 주예요: ' || ws; end if;
  foreach b in array array['wc', 'ww', 'wt'] loop
    i := 0; top3 := '{}';
    bname := case b when 'wc' then '주간 콤보' when 'ww' then '주간 원귀' else '주간 탑' end; unit := case b when 'wc' then ' 콤보' when 'ww' then '마리' else '' end;
    for r in
      select d.doc_id, d.data ->> 'nick' as nick, case when b = 'wt' then (d.data ->> 'tf')::int else (d.data ->> b)::int end as v from docs d
      where d.col = 'rank' and d.data ->> 'wk' = ws and coalesce((d.data ->> b)::int, 0) > 0 and coalesce(d.data ->> 'nick', '') <> ''
        and not exists (select 1 from bans x where x.user_id::text = d.doc_id)
        and not exists (select 1 from admins y where y.user_id::text = d.doc_id)   -- 운영자는 주간 순위 · 보상에서 빼기
      order by (d.data ->> b)::int desc, (d.data ->> 'at')::bigint asc limit 10
    loop
      i := i + 1;
      if i <= 3 then
        top3 := top3 || r.doc_id;
        perform send_mail('🏆 ' || bname || ' ' || i || '위 보상', 'user', p_jade => jade[i], p_tickets => tk[i], p_days => 14,
          p_body => '지난주 ' || bname || ' ' || i || '위 (' || r.v || case when b = 'wt' then '층' else unit end || ')! 다음 순위 보상까지 칭호와 혼 수확량 +' || (4 - i) || '%가 적용돼요.', p_nicks => array[r.nick]);
      else
        perform send_mail('🏮 ' || bname || ' ' || i || '위 보상', 'user', p_jade => 10, p_tickets => 3, p_days => 14,
          p_body => '지난주 ' || bname || ' ' || i || '위 (' || r.v || case when b = 'wt' then '층' else unit end || ')!', p_nicks => array[r.nick]);
      end if;
      n_mail := n_mail + 1; perform pg_sleep(0.005);   -- 우편 번호(밀리초)가 겹치지 않게
    end loop;
    champ := champ || jsonb_build_object(b, to_jsonb(top3));
  end loop;
  select array_agg(distinct d.data ->> 'nick') into nicks from docs d
    where d.col = 'rank' and d.data ->> 'wk' = ws and coalesce(d.data ->> 'nick', '') <> ''
      and (coalesce((d.data ->> 'wc')::int, 0) > 0 or coalesce((d.data ->> 'ww')::int, 0) > 0 or coalesce((d.data ->> 'wt')::int, 0) > 0)
      and not exists (select 1 from bans x where x.user_id::text = d.doc_id)
        and not exists (select 1 from admins y where y.user_id::text = d.doc_id);   -- 운영자는 주간 순위 · 보상에서 빼기
  if nicks is not null then
    perform send_mail('🏮 주간 순위 참여 보상', 'user', p_jade => 10, p_tickets => 1, p_days => 14, p_body => '지난주 주간 순위에 참여해 주셔서 고마워요!', p_nicks => nicks);
    n_mail := n_mail + 1;
  end if;
  insert into docs (path, col, doc_id, owner, data) values ('week/champ', 'week', 'champ', null, champ)
    on conflict (path) do update set data = excluded.data, updated_at = now();
  insert into docs (path, col, doc_id, owner, data) values ('week/done' || ws, 'week', 'done' || ws, null, jsonb_build_object('at', floor(extract(epoch from now()) * 1000)::bigint, 'mails', n_mail))
    on conflict (path) do nothing;
  return '주 ' || ws || ' 마감 · 우편 ' || n_mail || '통 · 참여 ' || coalesce(array_length(nicks, 1), 0) || '명';
end $$;
revoke all on function public.weekly_close(bigint) from public, anon, authenticated;

-- 4) (예전 방식) 매주 월요일 0시 5분 자동 마감 — 지금은 docs/weekly_close_0000.sql 의 월요일 00:00 마감을 써요
--    Supabase → Database → Extensions 에서 pg_cron 을 켠 뒤 아래 두 줄을 실행
-- create extension if not exists pg_cron;
-- select cron.schedule('weekly-close', '5 15 * * 0', $$select public.weekly_close()$$);   -- UTC 일요일 15:05 = 한국 월요일 00:05

-- ===== 보기 =====
-- 이번 주 콤보 순위
-- select data ->> 'nick' 닉네임, (data ->> 'wc')::int 콤보, (data ->> 'ww')::int 원귀 from docs where col = 'rank' and data ->> 'wk' = public.week_id()::text order by (data ->> 'wc')::int desc limit 20;
-- 이번 주 탑 순위
-- select data ->> 'nick' 닉네임, (data ->> 'tf')::int 층, (data ->> 'tt')::numeric 초 from docs where col = 'rank' and data ->> 'wk' = public.week_id()::text order by (data ->> 'wt')::int desc limit 20;
-- 이번 주 원귀 순위
-- select data ->> 'nick' 닉네임, (data ->> 'ww')::int 원귀, (data ->> 'wc')::int 콤보 from docs where col = 'rank' and data ->> 'wk' = public.week_id()::text order by (data ->> 'ww')::int desc limit 20;
-- 자동 마감을 안 켰으면 월요일에 직접: select public.weekly_close();
-- 마감 기록: select path, data from docs where col = 'week' order by updated_at desc;
