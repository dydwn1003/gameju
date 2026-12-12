-- ===== 전설 출몰 시간 바꾸기: 매일 22:00~22:30 → 18:00~23:00 (5시간) · 하루 최대 던지기 50 → 100 =====
-- 실행: Supabase SQL Editor 에 이 파일 전체를 붙여 넣고 Run (여러 번 실행해도 같은 결과)
-- 언제: 새 버전(지도 업데이트)이 스토어에 나온 날, 18:00 전에 실행. 실행한 뒤 send-push 도 다시 배포 (알림 문구의 시간)
-- 바뀌는 것: 출몰 시간(fish_live) · 최대 횟수(fish_ev_state · fish_ev_cast) · 정산 안내와 참여 우편 문구(fish_settle)
--            자동 정산 23:01 · 출몰 알림 17:59 (pg_cron)
-- 그대로인 것: 미끼 · 기록 · 순위 · 낚시왕 · 현상수배 · 월정액 · 금빛 미끼 남은 수 계산 (표와 다른 함수는 건드리지 않음)
-- 예전 앱(1.1.1)은 22:00~22:30 에만 출몰 화면을 열기 때문에 이 SQL 을 실행해도 그대로 잘 동작함

-- 출몰 중인지: 18:00:00 ~ 22:59:59 (한국 시간)
create or replace function public.fish_live() returns boolean language sql stable as $$
  select extract(hour from now() at time zone 'Asia/Seoul') between 18 and 22 $$;

-- 상태: 미끼 · 오늘 쓴 수 · 최대 횟수(cap) · 내 최고 · 낚시왕 · 월정액 · 수배서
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
    'h', b.h, 'y', fish_y_left(v_uid, p_dev), 'used', used, 'cap', 100,
    'adLeft', greatest(0, 3 - case when b.ad_day = d then b.ad_n else 0 end), 'dropLeft', greatest(0, 3 - case when b.drop_day = d then b.drop_n else 0 end),
    'best', bj,
    'king', case when k.user_id is null then null else jsonb_build_object('id', k.user_id, 'nick', k.nick, 'until', floor(extract(epoch from k.until) * 1000), 'me', k.user_id = v_uid) end,
    'pass', case when u is null then 0 else floor(extract(epoch from u) * 1000) end,
    'passGot', exists (select 1 from fish_pass_claims c where c.user_id = v_uid and c.day = d),
    'passLog', coalesce((select jsonb_agg(c.day order by c.day) from fish_pass_claims c where c.user_id = v_uid and c.day > d - 70), '[]'::jsonb),
    'b', fish_bounty_info(v_uid));
end $$;

-- 던지기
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
  if used >= 100 then return jsonb_build_object('ok', false, 'why', 'cap'); end if;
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
    select z.id, z.c0, z.c1 into f_id, f_c0, f_c1 from fish_def() z where z.g = gr and z.t <> 'd' order by random() limit 1;   -- 출몰은 저녁~밤(18~23시) → 낮 물고기는 안 나옴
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

-- 정산 (매일 23:01 자동)
create or replace function public.fish_settle(p_day date default null) returns text
language plpgsql security definer set search_path = public as $$
declare d date := coalesce(p_day, fish_kday()); r record; v_at bigint; uids jsonb; n_mail int := 0; i int := 0; nick1 text;
begin
  if exists (select 1 from fish_settled where day = d) then return '이미 정산한 날이에요: ' || d; end if;
  if p_day is null and fish_live() then return '아직 출몰 중이에요 (23:00 뒤에 정산)'; end if;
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
      'at', v_at, 'title', '🎣 전설 출몰 참여 선물', 'body', '오늘 밤 전설 출몰에 함께해 주셔서 고마워요! 내일 18시에 또 만나요.',
      'tickets', 1, 'until', v_at + 7 * 86400000::bigint, 'to', 'user', 'uids', uids));
    n_mail := n_mail + 1;
  end if;
  insert into fish_settled (day, note) values (d, '우편 ' || n_mail || '통 · 참여 ' || coalesce(jsonb_array_length(uids), 0) || '명 · 1위 ' || coalesce(nick1, '-'));
  return d || ' 정산 · 우편 ' || n_mail || '통 · 참여 ' || coalesce(jsonb_array_length(uids), 0) || '명 · 1위 ' || coalesce(nick1, '-');
end $$;

-- 자동 실행 시간 바꾸기 (pg_cron)
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname in ('fish-settle', 'fish-push');
    perform cron.schedule('fish-settle', '1 14 * * *', $c$select public.fish_settle()$c$);   -- UTC 14:01 = 한국 23:01
    perform cron.schedule('fish-push', '59 8 * * *', $c$select public.fish_push()$c$);        -- UTC 08:59 = 한국 17:59
  end if;
end $$;

select case when exists (select 1 from pg_extension where extname = 'pg_cron') then '완료 · 출몰 18:00~23:00 · 하루 최대 100번 · 자동 정산(23:01) · 출몰 알림(17:59) 예약됨' else '완료 · 출몰 18:00~23:00 · 하루 최대 100번 · pg_cron 이 꺼져 있어 자동 정산이 예약되지 않았어요' end as 결과;
