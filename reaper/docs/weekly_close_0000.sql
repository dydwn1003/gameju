-- ===== 주간 순위 마감을 한국 시간 월요일 00:00 으로 · 지난주 기록 보존 · 보상은 순위 계정에만 =====
-- Supabase SQL Editor 에 이 파일 전체를 붙여 넣고 Run (여러 번 실행해도 같은 결과)
-- 1) 월요일 0시가 지나 새 주 기록이 저장돼도 지난주 기록을 순위 문서에 따로 남겨요 (pwk · pwc · pww · ptf · ptt · pwt · pat)
-- 2) 마감은 그 남긴 기록까지 보고 순위를 정해요 · 보상 우편은 닉네임이 아니라 순위 문서 주인 계정에만
-- 3) 자동 마감: 매주 한국 시간 월요일 00:00 (UTC 일요일 15:00)

-- 1) 지난주 기록 보존 (주간 기록 검사 트리거보다 먼저 돌아요)
create or replace function public.week_archive() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := old.data; n jsonb := new.data; target text;
begin
  if new.col <> 'rank' or o is null or n is null then return new; end if;
  -- 앱은 매번 문서 전체를 보내서 남긴 기록(p*)이 빠져요 → 예전 값을 그대로 이어 붙이기
  if not (n ? 'pwk') and (o ? 'pwk') then
    n := n || jsonb_build_object('pwk', o -> 'pwk', 'pwc', o -> 'pwc', 'pww', o -> 'pww', 'ptf', o -> 'ptf', 'ptt', o -> 'ptt', 'pwt', o -> 'pwt', 'pat', o -> 'pat');
  end if;
  -- 이번 저장 뒤의 주 번호 (게임에서 저장하면 주간 기록 검사가 이번 주로 맞춰요)
  target := case when auth.uid() is not null and (n ? 'wk') then public.week_id(now())::text else n ->> 'wk' end;
  if (o ? 'wk') and (o ->> 'wk') is distinct from target
     and (coalesce((o ->> 'wc')::numeric, 0) > 0 or coalesce((o ->> 'ww')::numeric, 0) > 0 or coalesce((o ->> 'wt')::numeric, 0) > 0) then
    n := n || jsonb_build_object('pwk', o ->> 'wk', 'pwc', o -> 'wc', 'pww', o -> 'ww', 'ptf', o -> 'tf', 'ptt', o -> 'tt', 'pwt', o -> 'wt', 'pat', o -> 'at');
  end if;
  new.data := n;
  return new;
end $$;
drop trigger if exists docs_weekarch on public.docs;
create trigger docs_weekarch before update on public.docs
  for each row execute function public.week_archive();

-- 2) 마감: 지난주 콤보 · 원귀 · 탑 1~10위 보상 · 1~3위 칭호(week/champ) · 참여 보상 · 같은 주는 한 번만
create or replace function public.weekly_close(p_wk bigint default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  w bigint := coalesce(p_wk, public.week_id(now()) - 1); ws text := w::text;
  b text; r record; i int; top3 text[]; nicks jsonb; uids jsonb; n_mail int := 0; v_at bigint; src jsonb;
  champ jsonb := jsonb_build_object('wk', w, 'at', floor(extract(epoch from now()) * 1000)::bigint);
  jade int[] := array[50, 30, 20]; tk int[] := array[8, 6, 5];
  rest_j int := 10; rest_t int := 3; join_j int := 10; join_t int := 1; wr jsonb;
  bname text; unit text; v_title text; v_body text; v_j int; v_t int;
begin
  if exists (select 1 from docs where path = 'week/done' || ws) then return '이미 마감한 주예요: ' || ws; end if;
  select data -> 'weekReward' into wr from docs where path = 'config/balance';
  if wr is not null and jsonb_typeof(wr -> 'top') = 'array' and jsonb_array_length(wr -> 'top') = 3 then
    jade := array[(wr #>> '{top,0,0}')::int, (wr #>> '{top,1,0}')::int, (wr #>> '{top,2,0}')::int];
    tk := array[(wr #>> '{top,0,1}')::int, (wr #>> '{top,1,1}')::int, (wr #>> '{top,2,1}')::int];
    rest_j := coalesce((wr #>> '{rest,0}')::int, rest_j); rest_t := coalesce((wr #>> '{rest,1}')::int, rest_t);
    join_j := coalesce((wr #>> '{join,0}')::int, join_j); join_t := coalesce((wr #>> '{join,1}')::int, join_t);
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('doc_id', x.doc_id, 'nick', x.nick, 'wc', x.wc, 'ww', x.ww, 'tf', x.tf, 'wt', x.wt, 'at', x.at)), '[]'::jsonb) into src from (
    select d.doc_id, d.data ->> 'nick' as nick,
      coalesce((case when d.data ->> 'wk' = ws then d.data ->> 'wc' else d.data ->> 'pwc' end)::numeric, 0)::int as wc,
      coalesce((case when d.data ->> 'wk' = ws then d.data ->> 'ww' else d.data ->> 'pww' end)::numeric, 0)::int as ww,
      coalesce((case when d.data ->> 'wk' = ws then d.data ->> 'tf' else d.data ->> 'ptf' end)::numeric, 0)::int as tf,
      coalesce((case when d.data ->> 'wk' = ws then d.data ->> 'wt' else d.data ->> 'pwt' end)::numeric, 0)::int as wt,
      coalesce((case when d.data ->> 'wk' = ws then d.data ->> 'at' else d.data ->> 'pat' end)::numeric, 0)::bigint as at
    from docs d
    where d.col = 'rank' and (d.data ->> 'wk' = ws or d.data ->> 'pwk' = ws) and coalesce(d.data ->> 'nick', '') <> ''
      and not exists (select 1 from bans x where x.user_id::text = d.doc_id)
      and not exists (select 1 from admins y where y.user_id::text = d.doc_id)) x;
  foreach b in array array['wc', 'ww', 'wt'] loop
    i := 0; top3 := '{}';
    bname := case b when 'wc' then '주간 콤보' when 'ww' then '주간 원귀' else '주간 탑' end; unit := case b when 'wc' then ' 콤보' when 'ww' then '마리' else '층' end;
    for r in
      select s.doc_id, s.nick, case b when 'wc' then s.wc when 'ww' then s.ww else s.tf end as v from jsonb_to_recordset(src) s(doc_id text, nick text, wc int, ww int, tf int, wt int, at bigint)
      where case b when 'wc' then s.wc when 'ww' then s.ww else s.wt end > 0
      order by case b when 'wc' then s.wc when 'ww' then s.ww else s.wt end desc, s.at asc limit 10
    loop
      i := i + 1;
      if i <= 3 then
        top3 := top3 || r.doc_id; v_title := '🏆 ' || bname || ' ' || i || '위 보상'; v_j := jade[i]; v_t := tk[i];
        v_body := '지난주 ' || bname || ' ' || i || '위 (' || r.v || unit || ')! 다음 순위 보상까지 칭호와 혼 수확량 보너스가 적용돼요.';
      else
        v_title := '🏮 ' || bname || ' ' || i || '위 보상'; v_j := rest_j; v_t := rest_t;
        v_body := '지난주 ' || bname || ' ' || i || '위 (' || r.v || unit || ')!';
      end if;
      v_at := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
      insert into docs (path, col, doc_id, owner, data) values ('mail/m' || v_at, 'mail', 'm' || v_at, null, jsonb_build_object(
        'at', v_at, 'title', v_title, 'body', v_body, 'jade', v_j, 'tickets', v_t, 'hours', 0, 'souls', 0, 'decor', '',
        'until', v_at + 14 * 86400000::bigint, 'to', 'user', 'uids', jsonb_build_array(r.doc_id), 'nicks', jsonb_build_array(r.nick)));
      n_mail := n_mail + 1; perform pg_sleep(0.005);
    end loop;
    champ := champ || jsonb_build_object(b, to_jsonb(top3));
  end loop;
  select jsonb_agg(s.doc_id), jsonb_agg(s.nick) into uids, nicks from jsonb_to_recordset(src) s(doc_id text, nick text, wc int, ww int, tf int, wt int, at bigint) where s.wc > 0 or s.ww > 0 or s.wt > 0;
  if uids is not null then
    v_at := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
    insert into docs (path, col, doc_id, owner, data) values ('mail/m' || v_at, 'mail', 'm' || v_at, null, jsonb_build_object(
      'at', v_at, 'title', '🏮 주간 순위 참여 보상', 'body', '지난주 주간 순위에 참여해 주셔서 고마워요!', 'jade', join_j, 'tickets', join_t, 'hours', 0, 'souls', 0, 'decor', '',
      'until', v_at + 14 * 86400000::bigint, 'to', 'user', 'uids', uids, 'nicks', nicks));
    n_mail := n_mail + 1;
  end if;
  insert into docs (path, col, doc_id, owner, data) values ('week/champ', 'week', 'champ', null, champ)
    on conflict (path) do update set data = excluded.data, updated_at = now();
  insert into docs (path, col, doc_id, owner, data) values ('week/done' || ws, 'week', 'done' || ws, null, jsonb_build_object('at', floor(extract(epoch from now()) * 1000)::bigint, 'mails', n_mail))
    on conflict (path) do nothing;
  return '주 ' || ws || ' 마감 · 우편 ' || n_mail || '통 · 참여 ' || coalesce(jsonb_array_length(uids), 0) || '명';
end $$;
revoke all on function public.weekly_close(bigint) from public, anon, authenticated;

-- 3) 자동 마감: 매주 한국 시간 월요일 00:00
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'weekly-close';
    perform cron.schedule('weekly-close', '0 15 * * 0', $c$select public.weekly_close()$c$);   -- UTC 일요일 15:00 = 한국 월요일 00:00
  end if;
end $$;

create or replace function pg_temp.wk_sched() returns text language plpgsql as $f$
begin
  if to_regclass('cron.job') is null then return '자동 마감 예약 없음 (pg_cron 꺼짐)'; end if;
  return coalesce((select string_agg(jobname || ' ' || schedule || case when active then ' (켜짐)' else ' (꺼짐)' end, ' · ') from cron.job where jobname = 'weekly-close'), '예약 없음');
end $f$;
select '완료 · 주간 순위 마감 매주 월요일 00:00 · 지난주 기록 보존 · 보상은 순위 계정에만' as 결과, pg_temp.wk_sched() as 예약;
