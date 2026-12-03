-- 1.0.9 새 상품 (2026-12-03) — 저승 월급 봉투 5,900원(바로 옥 300 + 30일 동안 매일 옥 100) · 승진 기념 패키지 4종(옥 200 · 300 · 400 · 500 + 소환권 10 · 20 · 25 · 30)
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전) · reborn_fix.sql(또는 reborn_fix2.sql) 다음에 실행
--
-- 하는 일
--  1) month_claims: 하루 옥 100 받은 기록 (하루 한 번 · 설치 번호와 계정 둘 다로 막음)
--  2) month_until(): 서버가 확인한 결제(monthly_pass)로 남은 기간 계산 (환불된 결제는 빼고, 이어 사면 30일씩 이어 붙임)
--  3) month_claim(): 게임이 부르면 서버가 기간 · 오늘 받았는지 확인하고 옥 100 을 내줌
--  4) 저장 검사(check_save): 결제한 옥(월급 봉투 300 · 계급 패키지 200/300/400/500)과 계급 패키지 소환권(10/20/25/30), 서버가 내준 하루 옥 100 을 허용량에 더함 (결제한 사람이 정지되지 않게)
--
-- 운영자 확인:  select * from month_pass_list;

create table if not exists public.month_claims (
  day     date not null,
  dev     text not null,
  user_id uuid references auth.users (id) on delete set null,
  at      timestamptz not null default now(),
  primary key (day, dev)
);
create index if not exists month_claims_user on public.month_claims (user_id, day);
alter table public.month_claims enable row level security;
revoke all on public.month_claims from anon, authenticated;

create or replace function public.month_until(p_dev text, p_uid uuid) returns timestamptz
language plpgsql stable security definer set search_path = public as $$
declare r record; u timestamptz := null;
begin
  for r in select created_at from iap_receipts x
            where x.product = 'monthly_pass'
              and ((p_uid is not null and x.user_id = p_uid) or (coalesce(p_dev, '') <> '' and x.dev = p_dev))
              and not exists (select 1 from iap_refunds f where f.store = x.store and f.tx_id = x.tx_id)
            order by created_at loop
    u := greatest(coalesce(u, r.created_at), r.created_at) + interval '30 days';
  end loop;
  return u;
end $$;
revoke all on function public.month_until(text, uuid) from public, anon, authenticated;

create or replace function public.month_claim(p_dev text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_until timestamptz; n int;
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
  insert into month_claims (day, dev, user_id) values (v_day, p_dev, v_uid) on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1, 'claimed', n = 0, 'jade', case when n = 1 then 100 else 0 end, 'until', floor(extract(epoch from v_until) * 1000));
end $$;
revoke all on function public.month_claim(text) from public;
grant execute on function public.month_claim(text) to anon, authenticated;

-- 운영자용: 월급 봉투 산 사람 · 남은 기간 · 받은 횟수
drop view if exists public.month_pass_list;
create view public.month_pass_list with (security_invoker = true) as
  select coalesce(left(replace(x.user_id::text, '-', ''), 8), 'guest:' || left(max(x.dev), 8)) as 코드,
         count(*) as 산횟수, min(x.created_at) at time zone 'Asia/Seoul' as 처음산날,
         month_until(max(x.dev), x.user_id) at time zone 'Asia/Seoul' as 끝나는날,
         (select count(*) from month_claims c where c.dev = max(x.dev) or (x.user_id is not null and c.user_id = x.user_id)) as 받은횟수
  from iap_receipts x where x.product = 'monthly_pass' group by x.user_id, case when x.user_id is null then x.dev end;
revoke all on public.month_pass_list from anon, authenticated;

create or replace function public.check_save() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  o jsonb := case when tg_op = 'UPDATE' then old.data else '{}'::jsonb end; n jsonb := new.data;
  v_since timestamptz; v_hours numeric; v_dev text := new.data ->> 'devId';
  v_paid numeric := 0; v_mail_jade numeric := 0; v_mail_tk numeric := 0; v_seal_paid int := 0; v_noads_paid int := 0; v_cash_paid int := 0; v_month numeric := 0; v_paid_tk numeric := 0;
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
  select coalesce(sum(case r.product when 'jade_100' then 100 when 'jade_550' then 550 when 'jade_1200' then 1200 when 'starter_pack' then 200 when 'promo_pack' then 300 when 'monthly_pass' then 300 when 'rank_pack_4' then 200 when 'rank_pack_5' then 300 when 'rank_pack_6' then 400 when 'rank_pack_7' then 500 when 'rank4_pack' then 200 when 'rank5_pack' then 300 when 'rank6_pack' then 400 when 'rank7_pack' then 500 else 0 end), 0),
         count(*) filter (where r.product = 'yeomra_seal_7d'), count(*) filter (where r.product = 'remove_ads'),
         count(*) filter (where r.product not in ('jade_100','jade_550','jade_1200','starter_pack','promo_pack','yeomra_seal_7d','remove_ads','monthly_pass','rank_pack_4','rank_pack_5','rank_pack_6','rank_pack_7','rank4_pack','rank5_pack','rank6_pack','rank7_pack'))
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
  select 100 * count(*) into v_month from month_claims c
   where (c.user_id = new.user_id or (v_dev is not null and c.dev = v_dev)) and c.at > v_since - interval '1 hour';
  lim := 1000 + v_hours * 200 + v_paid + v_mail_jade + v_month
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
  select coalesce(sum(case r.product when 'rank_pack_4' then 10 when 'rank_pack_5' then 20 when 'rank_pack_6' then 25 when 'rank_pack_7' then 30 when 'rank4_pack' then 10 when 'rank5_pack' then 20 when 'rank6_pack' then 25 when 'rank7_pack' then 30 else 0 end), 0) into v_paid_tk
    from iap_receipts r
   where (r.user_id = new.user_id or (r.user_id is null and v_dev is not null and r.dev = v_dev)) and r.created_at > v_since - interval '1 hour';
  lim := 20 + v_hours * 3 + v_mail_tk + v_paid_tk;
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
