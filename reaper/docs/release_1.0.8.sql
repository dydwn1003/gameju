-- ===== 1.0.8 출시 전 SQL (한 번에 실행) =====
-- 순서: ① 주간 순위 · 탑 검사 → ② 밸런스 원격 조정 (주간 마감 · 탑 검사를 설정을 읽는 버전으로 덮어씀) → ③ 정지 완화
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run · 여러 번 돌려도 안전

-- ① weekly_rank.sql
-- ===== 주간 순위 (백귀야행 최고 콤보 · 직접 잡은 원귀 수 · 원귀 탑) =====
-- 앱 1.0.8 부터 순위 문서(rank)에 wk(주 번호) · wc(콤보) · ww(원귀) · tf(탑 층) · tt(탑 걸린 초) · wt(탑 점수 = 층×100000 − 초)를 함께 올려요.
-- 한 주 = 한국 시간 월요일 0시 ~ 일요일 24시. 보상은 월요일에 우편으로 (콤보 · 원귀 · 탑 순위 따로)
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

-- 4) 매주 월요일 0시 5분(한국 시간)에 자동 마감
--    Supabase → Database → Extensions 에서 pg_cron 을 켠 뒤 아래 두 줄을 실행

-- ===== 보기 =====
-- 이번 주 콤보 순위
-- select data ->> 'nick' 닉네임, (data ->> 'wc')::int 콤보, (data ->> 'ww')::int 원귀 from docs where col = 'rank' and data ->> 'wk' = public.week_id()::text order by (data ->> 'wc')::int desc limit 20;
-- 이번 주 탑 순위
-- select data ->> 'nick' 닉네임, (data ->> 'tf')::int 층, (data ->> 'tt')::numeric 초 from docs where col = 'rank' and data ->> 'wk' = public.week_id()::text order by (data ->> 'wt')::int desc limit 20;
-- 이번 주 원귀 순위
-- select data ->> 'nick' 닉네임, (data ->> 'ww')::int 원귀, (data ->> 'wc')::int 콤보 from docs where col = 'rank' and data ->> 'wk' = public.week_id()::text order by (data ->> 'ww')::int desc limit 20;
-- 자동 마감을 안 켰으면 월요일에 직접: select public.weekly_close();
-- 마감 기록: select path, data from docs where col = 'week' order by updated_at desc;

-- ② balance_config.sql
-- ===== 밸런스 원격 조정 (앱 1.0.8 빌드 216 이후) =====
-- 서버 docs 의 config/balance 문서에 적은 값으로 앱의 밸런스를 바꿔요. 앱은 켤 때 · 다시 열 때 · 10분마다 받아 가요.
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전). 아래 '쓰는 법'은 따로 한 줄씩 실행.

-- 값 넣기 (넣은 키만 바뀌고 나머지는 그대로)
create or replace function public.set_balance(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cur jsonb;
begin
  if jsonb_typeof(p) <> 'object' then raise exception 'JSON 객체로 넣어 주세요. 예: ''{"soulMul": 0.8}'''; end if;
  select data into cur from docs where path = 'config/balance';
  cur := coalesce(cur, '{}'::jsonb) || p;
  insert into docs (path, col, doc_id, owner, data) values ('config/balance', 'config', 'balance', null, cur)
    on conflict (path) do update set data = excluded.data, updated_at = now();
  return cur;
end $$;
revoke all on function public.set_balance(jsonb) from public, anon, authenticated;

-- 되돌리기: 키 하나만 기본값으로 (reset_balance('soulMul')) · 전부 기본값으로 (reset_balance())
create or replace function public.reset_balance(p_key text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cur jsonb;
begin
  if p_key is null then delete from docs where path = 'config/balance'; return '{}'::jsonb; end if;
  update docs set data = data - p_key, updated_at = now() where path = 'config/balance' returning data into cur;
  return coalesce(cur, '{}'::jsonb);
end $$;
revoke all on function public.reset_balance(text) from public, anon, authenticated;

-- 탑 최소 시간 검사: 탑 체력을 낮추면(towerHpMul · towerHard < 1) 그만큼 기준도 낮춰서 정상 기록이 지워지지 않게
create or replace function public.tower_min_sec(p_f int) returns numeric
language plpgsql stable as $$
declare c jsonb; m numeric := 1; h numeric;
begin
  select data into c from docs where path = 'config/balance';
  if c is not null then
    if jsonb_typeof(c -> 'towerHpMul') = 'number' then m := least(1, (c ->> 'towerHpMul')::numeric); end if;
    if jsonb_typeof(c -> 'towerHard') = 'array' then
      select min(v::numeric) into h from jsonb_array_elements_text(c -> 'towerHard') v where v ~ '^[0-9.]+$';
      if h is not null then m := m * least(1, h); end if;
    end if;
  end if;
  return (select coalesce(sum(case when f % 10 = 5 then 12 else 7 * power(1.11, f - 1) * (case when f = 20 then 5 when f = 30 then 3.8 when f % 10 = 0 then 2.5 else 1 end) / 60 * m end), 0) * 0.7
          from generate_series(1, least(greatest(p_f, 0), 30)) f);
end $$;

-- 주간 마감 보상도 config/balance 의 weekReward 를 따라가게 (없으면 기본 옥 50·30·20 + 소환권 8·6·5 / 4~10위 10+3 / 참여 10+1)
create or replace function public.weekly_close(p_wk bigint default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  w bigint := coalesce(p_wk, public.week_id(now()) - 1); ws text := w::text;
  b text; r record; i int; top3 text[]; nicks text[]; n_mail int := 0;
  champ jsonb := jsonb_build_object('wk', w, 'at', floor(extract(epoch from now()) * 1000)::bigint);
  jade int[] := array[50, 30, 20]; tk int[] := array[8, 6, 5];
  rest_j int := 10; rest_t int := 3; join_j int := 10; join_t int := 1; wr jsonb;
  bname text; unit text;
begin
  if exists (select 1 from docs where path = 'week/done' || ws) then return '이미 마감한 주예요: ' || ws; end if;
  select data -> 'weekReward' into wr from docs where path = 'config/balance';
  if wr is not null and jsonb_typeof(wr -> 'top') = 'array' and jsonb_array_length(wr -> 'top') = 3 then
    jade := array[(wr #>> '{top,0,0}')::int, (wr #>> '{top,1,0}')::int, (wr #>> '{top,2,0}')::int];
    tk := array[(wr #>> '{top,0,1}')::int, (wr #>> '{top,1,1}')::int, (wr #>> '{top,2,1}')::int];
    rest_j := coalesce((wr #>> '{rest,0}')::int, rest_j); rest_t := coalesce((wr #>> '{rest,1}')::int, rest_t);
    join_j := coalesce((wr #>> '{join,0}')::int, join_j); join_t := coalesce((wr #>> '{join,1}')::int, join_t);
  end if;
  foreach b in array array['wc', 'ww', 'wt'] loop
    i := 0; top3 := '{}';
    bname := case b when 'wc' then '주간 콤보' when 'ww' then '주간 원귀' else '주간 탑' end; unit := case b when 'wc' then ' 콤보' when 'ww' then '마리' else '' end;
    for r in
      select d.doc_id, d.data ->> 'nick' as nick, case when b = 'wt' then (d.data ->> 'tf')::int else (d.data ->> b)::int end as v from docs d
      where d.col = 'rank' and d.data ->> 'wk' = ws and coalesce((d.data ->> b)::int, 0) > 0 and coalesce(d.data ->> 'nick', '') <> ''
        and not exists (select 1 from bans x where x.user_id::text = d.doc_id)
        and not exists (select 1 from admins y where y.user_id::text = d.doc_id)
      order by (d.data ->> b)::int desc, (d.data ->> 'at')::bigint asc limit 10
    loop
      i := i + 1;
      if i <= 3 then
        top3 := top3 || r.doc_id;
        perform send_mail('🏆 ' || bname || ' ' || i || '위 보상', 'user', p_jade => jade[i], p_tickets => tk[i], p_days => 14,
          p_body => '지난주 ' || bname || ' ' || i || '위 (' || r.v || case when b = 'wt' then '층' else unit end || ')! 다음 순위 보상까지 칭호와 혼 수확량 보너스가 적용돼요.', p_nicks => array[r.nick]);
      else
        perform send_mail('🏮 ' || bname || ' ' || i || '위 보상', 'user', p_jade => rest_j, p_tickets => rest_t, p_days => 14,
          p_body => '지난주 ' || bname || ' ' || i || '위 (' || r.v || case when b = 'wt' then '층' else unit end || ')!', p_nicks => array[r.nick]);
      end if;
      n_mail := n_mail + 1; perform pg_sleep(0.005);
    end loop;
    champ := champ || jsonb_build_object(b, to_jsonb(top3));
  end loop;
  select array_agg(distinct d.data ->> 'nick') into nicks from docs d
    where d.col = 'rank' and d.data ->> 'wk' = ws and coalesce(d.data ->> 'nick', '') <> ''
      and (coalesce((d.data ->> 'wc')::int, 0) > 0 or coalesce((d.data ->> 'ww')::int, 0) > 0 or coalesce((d.data ->> 'wt')::int, 0) > 0)
      and not exists (select 1 from bans x where x.user_id::text = d.doc_id)
      and not exists (select 1 from admins y where y.user_id::text = d.doc_id);
  if nicks is not null then
    perform send_mail('🏮 주간 순위 참여 보상', 'user', p_jade => join_j, p_tickets => join_t, p_days => 14, p_body => '지난주 주간 순위에 참여해 주셔서 고마워요!', p_nicks => nicks);
    n_mail := n_mail + 1;
  end if;
  insert into docs (path, col, doc_id, owner, data) values ('week/champ', 'week', 'champ', null, champ)
    on conflict (path) do update set data = excluded.data, updated_at = now();
  insert into docs (path, col, doc_id, owner, data) values ('week/done' || ws, 'week', 'done' || ws, null, jsonb_build_object('at', floor(extract(epoch from now()) * 1000)::bigint, 'mails', n_mail))
    on conflict (path) do nothing;
  return '주 ' || ws || ' 마감 · 우편 ' || n_mail || '통 · 참여 ' || coalesce(array_length(nicks, 1), 0) || '명';
end $$;
revoke all on function public.weekly_close(bigint) from public, anon, authenticated;

-- ===== 쓰는 법 (한 줄씩) =====
-- 지금 설정 보기:            select data from docs where path = 'config/balance';
-- 값 바꾸기:                 select set_balance('{"soulMul": 0.8, "towerPow": 25}');
-- 키 하나 기본값으로:        select reset_balance('soulMul');
-- 전부 기본값으로:           select reset_balance();

-- ③ anticheat_relax.sql
-- 정지 완화 (2026-12-02): 자동 정지는 '옥을 하루에 허용량보다 5,000개 넘게 더 얻은 경우'에만.
--   소환권 · 윤회석 · 윤회 횟수 · 하루 3번 기록 규칙은 정지하지 않고 기록(anticheat_log)만 남겨요.
--   옥은 넘친 양을 기록해 두고, 24시간 동안 넘친 양을 합쳐 5,000개를 넘으면 정지 (조금씩 나눠 올리기 대비)
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전)
create or replace function public.check_save() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  o jsonb := case when tg_op = 'UPDATE' then old.data else '{}'::jsonb end; n jsonb := new.data;
  v_since timestamptz; v_hours numeric; v_dev text := new.data ->> 'devId';
  v_paid numeric := 0; v_mail_jade numeric := 0; v_mail_tk numeric := 0; v_seal_paid int := 0; v_noads_paid int := 0; v_cash_paid int := 0;
  d numeric; lim numeric; v_ban text := null; v_flags text[] := '{}'; v_over numeric := 0;
  num constant text := '^-?[0-9.]+(e[+-]?[0-9]+)?$';
begin
  if auth.uid() is null then return new; end if;                 -- 운영자(SQL Editor) 작업은 통과
  if exists (select 1 from admins a where a.user_id = new.user_id) then return new; end if;   -- 운영자 계정(admins)은 시험용이라 검사 안 함
  -- 게임은 upsert 로 저장하는데, 이때 '새로 넣기' 검사가 먼저 한 번 돌아요. 이미 저장이 있으면 여기선 통과시키고
  -- 바로 이어서 도는 '고치기(UPDATE)' 검사에서 지난 저장과 비교해요. (안 그러면 가진 재화 전체를 '새로 늘어난 것'으로 봄)
  if tg_op = 'INSERT' and exists (select 1 from saves x where x.user_id = new.user_id) then return new; end if;
  -- 재화를 쓰는 것(줄어드는 것)은 절대 막지 않고, 늘어난 양만 검사해요.
  if tg_op = 'UPDATE' then v_since := old.updated_at; v_hours := least(extract(epoch from now() - old.updated_at) / 3600, 24);
  else v_since := now() - interval '30 days'; v_hours := least(coalesce((n ->> 'playSec')::numeric, 0) / 3600, 24); end if;

  -- 최근 서버가 확인한 결제 · 최근 운영자 우편 (결제로 산 옥은 몇 번을 사든 전부 허용)
  select coalesce(sum(case r.product when 'jade_100' then 100 when 'jade_550' then 550 when 'jade_1200' then 1200 when 'starter_pack' then 200 when 'promo_pack' then 300 else 0 end), 0),
         count(*) filter (where r.product = 'yeomra_seal_7d'), count(*) filter (where r.product = 'remove_ads'),
         count(*) filter (where r.product not in ('jade_100','jade_550','jade_1200','starter_pack','promo_pack','yeomra_seal_7d','remove_ads'))
    into v_paid, v_seal_paid, v_noads_paid, v_cash_paid
    from iap_receipts r
   where (r.user_id = new.user_id or (r.user_id is null and v_dev is not null and r.dev = v_dev))
     and (r.created_at > v_since - interval '1 hour' or r.product = 'remove_ads');   -- 지난 저장 이후의 결제 (몇 번을 사든 전부 허용 · 같은 결제를 두 번 세지 않음)
  -- 우편: 이번 저장에서 새로 받은 우편만 허용 (예전엔 최근 30일 우편 전체를 더해 줘서 허용량이 너무 컸음)
  select coalesce(sum(coalesce((x.data ->> 'jade')::numeric, 0)), 0), coalesce(sum(coalesce((x.data ->> 'tickets')::numeric, 0)), 0)
    into v_mail_jade, v_mail_tk from docs x
   where x.col = 'mail' and coalesce(n -> 'mailGot', '{}'::jsonb) ? x.doc_id and not (coalesce(o -> 'mailGot', '{}'::jsonb) ? x.doc_id);

  -- ① 옥: 정상 플레이로는 한 번에 많아야 1,000개 → 1,000 + 시간당 200(최대 24시간) + 결제 + 우편
  --    + 예전에 삭제된 소품(옥좌 1,500 · 용상 1,100)을 옥으로 돌려받는 경우. 허용량을 2,000 넘게 초과하면 정지, 조금 넘으면 기록
  d := coalesce((n ->> 'jade')::numeric, 0) - coalesce((o ->> 'jade')::numeric, 0);
  lim := 1000 + v_hours * 200 + v_paid + v_mail_jade
       -- 처음 저장(게스트로 하다가 로그인 등): 게임을 시작한 뒤 지난 날수 × 1,000 (출시일 이후로만 셈)
       + case when tg_op = 'INSERT' then 1000 * least(14,
           greatest(extract(epoch from now()) - coalesce(case when (n ->> 'created') ~ num then (n ->> 'created')::numeric end, extract(epoch from now()) * 1000) / 1000, 0) / 86400,
           extract(epoch from now() - timestamptz '2026-10-20 00:00+09') / 86400) else 0 end
       + case when (o -> 'decor' -> 'own' ->> 'throne') ~ num and (n -> 'decor' -> 'own' ->> 'throne') is null then 1500 * (o -> 'decor' -> 'own' ->> 'throne')::numeric else 0 end
       + case when (o -> 'decor' -> 'own' ->> 'yongsang') ~ num and (n -> 'decor' -> 'own' ->> 'yongsang') is null then 1100 * (o -> 'decor' -> 'own' ->> 'yongsang')::numeric else 0 end;
  -- 넘친 양(d - lim)을 기록 · 처음 저장은 +20,000 여유 · 24시간 동안 넘친 양 합계가 5,000을 넘으면 정지
  if d > lim then
    v_over := d - lim - case when tg_op = 'INSERT' then 20000 else 0 end;
    if v_over > 0 and v_over + (select coalesce(sum(l.allowed), 0) from anticheat_log l where l.user_id = new.user_id and l.action = 'flag' and l.kind like '%jade%' and l.at > now() - interval '24 hours') > 5000 then v_ban := 'jade';
    else v_flags := array_append(v_flags, 'jade'); end if;
  end if;

  -- ② 소환권: 20 + 시간당 3 + 우편 · 300장 넘게 초과하면 정지
  d := coalesce((n ->> 'tickets')::numeric, 0) - coalesce((o ->> 'tickets')::numeric, 0);
  lim := 20 + v_hours * 3 + v_mail_tk;
  if d > lim then v_flags := array_append(v_flags, 'tickets'); end if;   -- 정지 안 함 (기록만)

  -- ③ 윤회석: 한 번에 20개 넘게 늘면 기록 · 60개 넘으면 정지 (윤회 1번 최대 6개 + 주간 교환 2개)
  --    특성 초기화(옥 300)는 특성에 쓴 돌(Lv.L 까지 L×(L+1)개)을 돌려주므로, '가진 돌 + 특성에 쓴 돌' 합계로 비교
  d := (coalesce((n ->> 'rbStone')::numeric, 0) + (select coalesce(sum(case when value ~ num then value::numeric * (value::numeric + 1) else 0 end), 0) from jsonb_each_text(case when jsonb_typeof(n -> 'rbPerk') = 'object' then n -> 'rbPerk' else '{}'::jsonb end)))
     - (coalesce((o ->> 'rbStone')::numeric, 0) + (select coalesce(sum(case when value ~ num then value::numeric * (value::numeric + 1) else 0 end), 0) from jsonb_each_text(case when jsonb_typeof(o -> 'rbPerk') = 'object' then o -> 'rbPerk' else '{}'::jsonb end)));
  if tg_op = 'INSERT' then   -- 처음 저장(새 기기 등): 지금까지 윤회로 받을 수 있는 돌(2+3+4+…) + 주간 교환 몫을 빼고 비교
    lim := coalesce((n ->> 'reborn')::numeric, 0); d := d - (2 * lim + lim * (lim - 1) / 2) - 40; end if;
  if d > 20 then v_flags := array_append(v_flags, 'stones'); end if;   -- 정지 안 함 (기록만)

  -- ④ 계급 · 윤회: 한 번 저장에 계급 3단계 이상 · 윤회 2번 이상 오르면 기록
  if coalesce((n ->> 'rank')::int, 0) - coalesce((o ->> 'rank')::int, 0) >= 3 and tg_op = 'UPDATE' then v_flags := array_append(v_flags, 'rank'); end if;
  if coalesce((n ->> 'reborn')::int, 0) - coalesce((o ->> 'reborn')::int, 0) >= 2 and tg_op = 'UPDATE' then v_flags := array_append(v_flags, 'reborn'); end if;

  -- ④-2 윤회 횟수가 출시(2026-11-08) 뒤 지난 날수로는 불가능하면 정지 (한 생에 최소 약 18일)
  if coalesce((n ->> 'reborn')::int, 0) > coalesce((o ->> 'reborn')::int, 0)
     and coalesce((n ->> 'reborn')::int, 0) > floor(extract(epoch from now() - timestamptz '2026-11-08 00:00+09') / 86400 / 18) then v_flags := array_append(v_flags, 'reborn_fast'); end if;   -- 정지 안 함 (기록만)

  -- ⑤ 결제로만 얻는 것: 염라의 인장 · 광고 제거 · 특제 의자를 결제 기록 없이 얻었으면 기록
  if coalesce((n ->> 'sealUntil')::numeric, 0) > coalesce((o ->> 'sealUntil')::numeric, 0) + 86400000
     and coalesce((n ->> 'sealUntil')::numeric, 0) > extract(epoch from now()) * 1000 + 86400000 and v_seal_paid = 0 then v_flags := array_append(v_flags, 'seal'); end if;
  if coalesce((n ->> 'noAds')::boolean, false) and not coalesce((o ->> 'noAds')::boolean, false) and v_noads_paid = 0 then v_flags := array_append(v_flags, 'noads'); end if;
  if (select coalesce(sum(coalesce((value)::text::numeric, 0)), 0) from jsonb_each(coalesce(n -> 'decor' -> 'own', '{}')) where key like 'cc%')
   > (select coalesce(sum(coalesce((value)::text::numeric, 0)), 0) from jsonb_each(coalesce(o -> 'decor' -> 'own', '{}')) where key like 'cc%') and v_cash_paid = 0 then v_flags := array_append(v_flags, 'cash'); end if;

  if v_ban is not null then
    insert into anticheat_log (user_id, old_jade, new_jade, allowed, action, kind, note)
      values (new.user_id, (o ->> 'jade')::numeric, (n ->> 'jade')::numeric, null, 'ban', v_ban, tg_op);
    insert into bans (user_id, reason) values (new.user_id, '저장 데이터 조작 (비정상 재화)') on conflict (user_id) do nothing;
    delete from docs where col in ('rank', 'offices', 'visits') and doc_id = new.user_id::text;
    if tg_op = 'UPDATE' then return old; end if;                 -- 서버 저장은 예전 그대로
    return null;                                                  -- 처음 저장이면 아예 올리지 않음
  end if;
  if array_length(v_flags, 1) > 0 then
    insert into anticheat_log (user_id, old_jade, new_jade, allowed, action, kind, note)
      values (new.user_id, (o ->> 'jade')::numeric, (n ->> 'jade')::numeric, greatest(v_over, 0), 'flag', array_to_string(v_flags, ','), tg_op);
  end if;
  return new;
end $$;

-- 정지된 계정 풀기: select unban_user('회원 코드');
