-- 저승 시즌 패스 (14,900원 · 상품 ID season_pass · 소모성) — 2026-12
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전) · monthly_pass.sql 다음에 실행
--
-- 하는 일
--  1) pass_claims: 시즌(한국 시간 'YYYY-MM') · 단계 · 무료(f)/유료(p) 보상 받은 기록 (설치 번호 · 계정 둘 다로 한 번만)
--  2) pass_rew(): 단계별 보상표 (게임 js/game.js 의 PASS_REW 와 같음)
--  3) pass_paid(): 이번 달에 서버가 확인한 season_pass 결제가 있는지 (환불된 결제는 뺌)
--  4) pass_claim(): 게임이 부르면 서버가 이번 달 날짜로 갈 수 있는 단계까지(하루 최대 3단계)만 확인하고 옥 · 소환권을 내줌
--     p_lv · p_track 을 주면 그 한 칸(단계 · 무료 f/유료 p)만 받음 · p_upto = 0 이면 아무것도 주지 않고 산 기록 · 받은 단계만 알려 줌 (다른 기기 · 다시 설치)
--  5) 저장 검사(check_save): 시즌 패스로 서버가 내준 옥 · 소환권을 허용량에 더함 (결제한 사람이 정지되지 않게)
--
-- 운영자 확인:  select * from pass_list;

create table if not exists public.pass_claims (
  season  text not null,
  lv      int  not null,
  track   text not null check (track in ('f', 'p')),
  dev     text not null,
  user_id uuid references auth.users (id) on delete set null,
  jade    int  not null default 0,
  tk      int  not null default 0,
  at      timestamptz not null default now(),
  primary key (season, lv, track, dev)
);
create unique index if not exists pass_claims_uid on public.pass_claims (season, lv, track, user_id) where user_id is not null;
create index if not exists pass_claims_at on public.pass_claims (user_id, at);
alter table public.pass_claims enable row level security;
revoke all on public.pass_claims from anon, authenticated;

-- 보상표 (config/balance 의 PASS_T 로 바꿀 수 있음 · 게임도 같은 값을 읽음): 무료 = 5단계마다 옥 50 · 홀수 단계 옥 10 · 짝수 단계 소환권 1
--         유료 = 단계마다 옥 100 (30단계는 +1,000) · 5/15/25 소환권 5 · 10/20 소환권 10 · 30 소환권 15  (혼 · 2배 부적은 게임이 줌)
-- 서버 config/balance 의 숫자 하나 읽기 (없거나 숫자가 아니면 기본값)
create or replace function public.bal_num(p_path text[], p_def numeric) returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce((select case when jsonb_typeof(d.data #> p_path) = 'number' and (d.data #>> p_path)::numeric >= 0 then (d.data #>> p_path)::numeric end
                     from docs d where d.path = 'config/balance' limit 1), p_def)
$$;
revoke all on function public.bal_num(text[], numeric) from public, anon, authenticated;

create or replace function public.pass_rew(p_lv int, p_track text, out jade int, out tk int)
language sql stable security definer set search_path = public as $$
  select bal_num(array['PASS_T', p_track, p_lv::text, 'jade'],
           case when p_track = 'f' then (case when p_lv % 5 = 0 then 50 when p_lv % 2 = 1 then 10 else 0 end)
                else 100 + case when p_lv = 30 then 1000 else 0 end end)::int,
         bal_num(array['PASS_T', p_track, p_lv::text, 'tk'],
           case when p_track = 'f' then (case when p_lv % 5 <> 0 and p_lv % 2 = 0 then 1 else 0 end)
                else case when p_lv in (5, 15, 25) then 5 when p_lv in (10, 20) then 10 when p_lv = 30 then 15 else 0 end end)::int
$$;
revoke all on function public.pass_rew(int, text) from public, anon, authenticated;

create or replace function public.pass_paid(p_dev text, p_uid uuid, p_season text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from iap_receipts x
                  where x.product = 'season_pass'
                    and to_char(x.created_at at time zone 'Asia/Seoul', 'YYYY-MM') = p_season
                    and ((p_uid is not null and x.user_id = p_uid) or (coalesce(p_dev, '') <> '' and x.dev = p_dev))
                    and not exists (select 1 from iap_refunds f where f.store = x.store and f.tx_id = x.tx_id))
$$;
revoke all on function public.pass_paid(text, uuid, text) from public, anon, authenticated;

drop function if exists public.pass_claim(text, int);
create or replace function public.pass_claim(p_dev text, p_upto int, p_lv int default null, p_track text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); k timestamp := now() at time zone 'Asia/Seoul';
  v_season text := to_char(k, 'YYYY-MM'); v_cap int; v_paid boolean; l int; t text; w record; n int;
  v_jade int := 0; v_tk int := 0; nf int[] := '{}'; np int[] := '{}';
begin
  if coalesce(p_dev, '') = '' then return jsonb_build_object('ok', false); end if;
  if exists (select 1 from bans b where b.user_id = v_uid) then return jsonb_build_object('ok', false); end if;
  v_paid := pass_paid(p_dev, v_uid, v_season);
  v_cap := least(30, floor(extract(day from k) * 3)::int + 2, greatest(0, coalesce(p_upto, 0)));   -- 하루 최대 약 2.5단계(점수 2,500) → 넉넉히 하루 3단계
  for l in coalesce(p_lv, 1) .. least(v_cap, coalesce(p_lv, v_cap)) loop   -- p_lv · p_track: 한 칸만 받기
    foreach t in array array['f', 'p'] loop
      continue when t = 'p' and not v_paid;
      continue when p_track is not null and t <> p_track;
      if exists (select 1 from pass_claims c where c.season = v_season and c.lv = l and c.track = t and (c.dev = p_dev or (v_uid is not null and c.user_id = v_uid))) then continue; end if;
      select * into w from pass_rew(l, t);
      insert into pass_claims (season, lv, track, dev, user_id, jade, tk) values (v_season, l, t, p_dev, v_uid, w.jade, w.tk) on conflict do nothing;
      get diagnostics n = row_count;
      if n = 1 then v_jade := v_jade + w.jade; v_tk := v_tk + w.tk; if t = 'f' then nf := nf || l; else np := np || l; end if; end if;
    end loop;
  end loop;
  return jsonb_build_object('ok', true, 'season', v_season, 'paid', v_paid, 'jade', v_jade, 'tk', v_tk, 'nf', to_jsonb(nf), 'np', to_jsonb(np),
    'f', coalesce((select jsonb_agg(distinct c.lv) from pass_claims c where c.season = v_season and c.track = 'f' and (c.dev = p_dev or (v_uid is not null and c.user_id = v_uid))), '[]'::jsonb),
    'p', coalesce((select jsonb_agg(distinct c.lv) from pass_claims c where c.season = v_season and c.track = 'p' and (c.dev = p_dev or (v_uid is not null and c.user_id = v_uid))), '[]'::jsonb));
end $$;
revoke all on function public.pass_claim(text, int, int, text) from public;
grant execute on function public.pass_claim(text, int, int, text) to anon, authenticated;

-- 운영자용: 시즌별 시즌 패스 산 사람 · 받은 단계
drop view if exists public.pass_list;
create view public.pass_list with (security_invoker = true) as
  select c.season as 시즌, coalesce(left(replace(c.user_id::text, '-', ''), 8), 'guest:' || left(max(c.dev), 8)) as 코드,
         count(*) filter (where c.track = 'f') as 무료받은단계, count(*) filter (where c.track = 'p') as 유료받은단계,
         sum(c.jade) as 받은옥, sum(c.tk) as 받은소환권, max(c.at) at time zone 'Asia/Seoul' as 마지막
  from pass_claims c group by c.season, c.user_id, case when c.user_id is null then c.dev end;
revoke all on public.pass_list from anon, authenticated;

-- 월급 봉투: 하루 옥은 config/balance 의 MONTH.mJade (받은 양을 기록해 두고 check_save 가 그만큼 허용)
alter table public.month_claims add column if not exists jade int;
create or replace function public.month_claim(p_dev text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_until timestamptz; n int; v_j int := bal_num(array['MONTH', 'mJade'], 100)::int;
  v_day date := (now() at time zone 'Asia/Seoul')::date;
begin
  if coalesce(p_dev, '') = '' then return jsonb_build_object('ok', false); end if;
  if exists (select 1 from bans b where b.user_id = v_uid) then return jsonb_build_object('ok', false); end if;
  v_until := month_until(p_dev, v_uid);
  if v_until is null or v_day >= (v_until at time zone 'Asia/Seoul')::date then   -- 산 날부터 30일(30번)
    return jsonb_build_object('ok', false, 'until', case when v_until is null then 0 else floor(extract(epoch from v_until) * 1000) end);
  end if;
  if exists (select 1 from month_claims c where c.day = v_day and (c.dev = p_dev or (v_uid is not null and c.user_id = v_uid))) then
    return jsonb_build_object('ok', false, 'claimed', true, 'until', floor(extract(epoch from v_until) * 1000));
  end if;
  insert into month_claims (day, dev, user_id, jade) values (v_day, p_dev, v_uid, v_j) on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1, 'claimed', n = 0, 'jade', case when n = 1 then v_j else 0 end, 'until', floor(extract(epoch from v_until) * 1000));
end $$;
revoke all on function public.month_claim(text) from public;
grant execute on function public.month_claim(text) to anon, authenticated;

create or replace function public.check_save() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  o jsonb := case when tg_op = 'UPDATE' then old.data else '{}'::jsonb end; n jsonb := new.data;
  v_since timestamptz; v_hours numeric; v_dev text := new.data ->> 'devId';
  v_paid numeric := 0; v_mail_jade numeric := 0; v_mail_tk numeric := 0; v_seal_paid int := 0; v_noads_paid int := 0; v_cash_paid int := 0; v_month numeric := 0; v_paid_tk numeric := 0; v_pass numeric := 0; v_pass_tk numeric := 0;
  d numeric; lim numeric; v_ban text := null; v_flags text[] := '{}'; v_over numeric := 0;
  num constant text := '^-?[0-9.]+(e[+-]?[0-9]+)?$';
begin
  if auth.uid() is null then return new; end if;                 -- 운영자(SQL Editor) 작업은 통과
  if exists (select 1 from admins a where a.user_id = new.user_id) then return new; end if;   -- 운영자 계정(admins)은 시험용이라 검사 안 함
  if exists (select 1 from ac_pass p where p.user_id = new.user_id and p.until > now()) then return new; end if;   -- 운영자가 풀어 준 계정은 기한까지 검사 안 함
  -- 게임은 upsert 로 저장하는데, 이때 '새로 넣기' 검사가 먼저 한 번 돌아요. 이미 저장이 있으면 여기선 통과시키고
  -- 바로 이어서 도는 '고치기(UPDATE)' 검사에서 지난 저장과 비교해요. (안 그러면 가진 재화 전체를 '새로 늘어난 것'으로 봄)
  if tg_op = 'INSERT' and exists (select 1 from saves x where x.user_id = new.user_id) then return new; end if;
  -- 재화를 쓰는 것(줄어드는 것)은 절대 막지 않고, 늘어난 양만 검사해요.
  if tg_op = 'UPDATE' then v_since := old.updated_at; v_hours := least(extract(epoch from now() - old.updated_at) / 3600, 24);
  else v_since := now() - interval '30 days'; v_hours := least(coalesce((n ->> 'playSec')::numeric, 0) / 3600, 24); end if;

  -- 최근 서버가 확인한 결제 · 최근 운영자 우편 (결제로 산 옥은 몇 번을 사든 전부 허용)
  select coalesce(sum(case r.product when 'jade_100' then 100 when 'jade_550' then 550 when 'jade_1200' then 1200 when 'starter_pack' then 200 when 'promo_pack' then 300 when 'monthly_pass' then bal_num(array['MONTH', 'jade'], 300) when 'rank_pack_4' then 200 when 'rank_pack_5' then 300 when 'rank_pack_6' then 400 when 'rank_pack_7' then 500 when 'rank4_pack' then 200 when 'rank5_pack' then 300 when 'rank6_pack' then 400 when 'rank7_pack' then 500 when 'lvpack_1' then 300 when 'lvpack_2' then 500 when 'lvpack_3' then 800 else 0 end), 0),
         count(*) filter (where r.product = 'yeomra_seal_7d'), count(*) filter (where r.product = 'remove_ads'),
         count(*) filter (where r.product not in ('jade_100','jade_550','jade_1200','starter_pack','promo_pack','yeomra_seal_7d','remove_ads','monthly_pass','season_pass','rank_pack_4','rank_pack_5','rank_pack_6','rank_pack_7','rank4_pack','rank5_pack','rank6_pack','rank7_pack','lvpack_1','lvpack_2','lvpack_3'))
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
  -- 월급 봉투: 서버가 확인하고 내준 하루 옥 100 (지난 저장 이후 받은 만큼)
  select coalesce(sum(coalesce(c.jade, 100)), 0) into v_month from month_claims c
   where (c.user_id = new.user_id or (v_dev is not null and c.dev = v_dev)) and c.at > v_since - interval '1 hour';
  -- 시즌 패스: 서버가 확인하고 내준 옥 · 소환권 (지난 저장 이후 받은 만큼)
  select coalesce(sum(c.jade), 0), coalesce(sum(c.tk), 0) into v_pass, v_pass_tk from pass_claims c
   where (c.user_id = new.user_id or (v_dev is not null and c.dev = v_dev)) and c.at > v_since - interval '1 hour';
  lim := 1000 + v_hours * 200 + v_paid + v_mail_jade + v_month + v_pass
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
  select coalesce(sum(case r.product when 'rank_pack_4' then 10 when 'rank_pack_5' then 20 when 'rank_pack_6' then 25 when 'rank_pack_7' then 30 when 'rank4_pack' then 10 when 'rank5_pack' then 20 when 'rank6_pack' then 25 when 'rank7_pack' then 30 when 'lvpack_1' then 10 when 'lvpack_2' then 20 when 'lvpack_3' then 30 else 0 end), 0) into v_paid_tk
    from iap_receipts r
   where (r.user_id = new.user_id or (r.user_id is null and v_dev is not null and r.dev = v_dev)) and r.created_at > v_since - interval '1 hour';
  lim := 20 + v_hours * 3 + v_mail_tk + v_paid_tk + v_pass_tk;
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

  -- ④-2 하루 안에 윤회를 2번 이상 하면 기록만
  if coalesce((n ->> 'reborn')::int, 0) > coalesce((o ->> 'reborn')::int, 0)
     and exists (select 1 from save_history h where h.user_id = new.user_id and h.saved_at > now() - interval '24 hours' and coalesce((h.data ->> 'reborn')::int, 0) <= coalesce((n ->> 'reborn')::int, 0) - 2) then v_flags := array_append(v_flags, 'reborn_fast'); end if;   -- 24시간 안에 윤회 2번 이상일 때만 기록 (정지 안 함)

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
    insert into save_rejects (user_id, kind, data) values (new.user_id, 'ban_' || v_ban, n);   -- 막힌 저장도 남겨 둠 (잘못 막았으면 되살리기)
    if tg_op = 'UPDATE' then return old; end if;                 -- 서버 저장은 예전 그대로
    return null;                                                  -- 처음 저장이면 아예 올리지 않음
  end if;
  if array_length(v_flags, 1) > 0 then
    insert into anticheat_log (user_id, old_jade, new_jade, allowed, action, kind, note)
      values (new.user_id, (o ->> 'jade')::numeric, (n ->> 'jade')::numeric, greatest(v_over, 0), 'flag', array_to_string(v_flags, ','), tg_op);
  end if;
  return new;
end $$;

select 'ok';
