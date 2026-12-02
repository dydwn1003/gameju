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
