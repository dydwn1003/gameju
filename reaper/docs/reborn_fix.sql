-- 윤회 · 정지 문제 한 번에 풀기 (2026-12-03)
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전)
--
-- 하는 일
--  1) 풀어 준 계정 목록(ac_pass): 기한(3일) 동안 정지 검사 · 윤회 검사 · 광고 단축 보류를 모두 건너뜀
--  2) 막힌 저장 보관(save_rejects): 앞으로 서버가 막은 저장도 지우지 않고 남겨서, 잘못 막았으면 되살릴 수 있게 함 (30일 지나면 지움)
--  3) 윤회 검사 완화: 염라대왕 직전(7계급)까지 서버에 올라왔거나, 같은 환에서 7계급 이상 기록이 있으면 통과
--     (염라대왕 승급 뒤 5초 저장 전에 바로 윤회한 사람이 막히던 문제) · 한 번에 2환 이상 오르는 것만 막음
--  4) 지금 정지된 계정 · 광고 보류 계정 · 최근 30일 윤회가 막힌 계정을 모두 풀고 3일 통과 목록에 올림
--     → 플레이어가 게임을 켜면 폰에 남아 있는 기록이 그대로 서버에 올라감
--
-- 되살리기: select * from save_rejects order by at desc;   /   select reject_restore(번호);

create table if not exists public.ac_pass (
  user_id uuid primary key references auth.users (id) on delete cascade,
  until   timestamptz not null,
  note    text
);
alter table public.ac_pass enable row level security;
revoke all on public.ac_pass from anon, authenticated;

create table if not exists public.save_rejects (
  id      bigserial primary key,
  user_id uuid references auth.users (id) on delete cascade,
  at      timestamptz not null default now(),
  kind    text,
  data    jsonb
);
alter table public.save_rejects enable row level security;
revoke all on public.save_rejects from anon, authenticated;
create index if not exists save_rejects_user on public.save_rejects (user_id, at desc);

-- 막힌 저장 되살리기 (해당 계정은 3일 통과 목록에도 올림)
create or replace function public.reject_restore(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
declare r save_rejects;
begin
  select * into r from save_rejects where id = p_id;
  if r.id is null then raise exception '% 번 기록이 없어요', p_id; end if;
  insert into save_events (user_id, kind, detail) values (r.user_id, 'restored', jsonb_build_object('from_reject', p_id, 'before', (select data from saves where user_id = r.user_id)));
  update saves set data = r.data, updated_at = now() where user_id = r.user_id;
  insert into ac_pass (user_id, until, note) values (r.user_id, now() + interval '3 days', 'reject_restore')
    on conflict (user_id) do update set until = greatest(ac_pass.until, excluded.until);
  delete from bans where user_id = r.user_id; delete from skip_hold where user_id = r.user_id;
  return format('되살렸어요 (계급 %s · 윤회 %s · 옥 %s). 플레이어에게 게임을 다시 켜 달라고 해 주세요.', r.data ->> 'rank', r.data ->> 'reborn', r.data ->> 'jade');
end $$;
revoke all on function public.reject_restore(bigint) from public, anon, authenticated;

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
  if exists (select 1 from ac_pass p where p.user_id = new.user_id and p.until > now()) then return new; end if;   -- 운영자가 풀어 준 계정은 기한까지 검사 안 함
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

create or replace function public.reborn_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := old.data; n jsonb := new.data; ob int := coalesce((old.data ->> 'reborn')::int, 0); nb int := coalesce((new.data ->> 'reborn')::int, 0);
begin
  if auth.uid() is null then return new; end if;                                                  -- 운영자(SQL Editor) 작업은 통과
  if exists (select 1 from admins a where a.user_id = new.user_id) then return new; end if;
  if exists (select 1 from ac_pass p where p.user_id = new.user_id and p.until > now()) then return new; end if;
  if nb <= ob then return new; end if;
  if nb = ob + 1 and (coalesce((o ->> 'rank')::int, 0) >= 7
       or coalesce((o -> 'upg' ->> 'pen')::numeric, 0) >= 1650
       or exists (select 1 from save_history h where h.user_id = new.user_id
                   and coalesce((h.data ->> 'reborn')::int, 0) = ob and coalesce((h.data ->> 'rank')::int, 0) >= 7)) then
    return new;
  end if;
  insert into anticheat_log (user_id, old_jade, new_jade, allowed, action, kind, note)
    values (new.user_id, (o ->> 'jade')::numeric, (n ->> 'jade')::numeric, null, 'flag', 'reborn_block',
            'rb ' || ob || '->' || nb || ' rank ' || coalesce(o ->> 'rank', '0'));
  insert into save_rejects (user_id, kind, data) values (new.user_id, 'reborn_block', n);
  return old;                                                                                    -- 서버 저장은 예전 그대로
end $$;

drop trigger if exists saves_rebornguard on public.saves;
create trigger saves_rebornguard before update of data on public.saves
  for each row execute function public.reborn_guard();

create or replace function public.skip_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  n jsonb := new.data; v_today text := to_char(now() at time zone 'Asia/Seoul', 'YYYY-MM-DD'); v_skip int := 0;
begin
  if auth.uid() is null then return new; end if;                                                  -- 운영자(SQL Editor) 작업은 통과
  if exists (select 1 from admins a where a.user_id = new.user_id) then return new; end if;       -- 운영자 계정은 통과
  if exists (select 1 from ac_pass p where p.user_id = new.user_id and p.until > now()) then return new; end if;
  if tg_op = 'INSERT' and exists (select 1 from saves x where x.user_id = new.user_id) then return new; end if;   -- upsert: 이어서 도는 UPDATE 에서 검사
  -- 보류 중: 저장을 반영하지 않음
  if exists (select 1 from skip_hold h where h.user_id = new.user_id) then
    if tg_op = 'UPDATE' then return old; end if; return null;
  end if;
  if (n -> 'ads' ->> 'day') = v_today and (n -> 'ads' ->> 'skip') ~ '^[0-9]+$' then v_skip := (n -> 'ads' ->> 'skip')::int; end if;
  if v_skip > 12 then
    insert into skip_hold (user_id, skip, snap) values (new.user_id, v_skip, case when tg_op = 'UPDATE' then old.data end)
      on conflict (user_id) do nothing;
    insert into anticheat_log (user_id, old_jade, new_jade, allowed, action, kind, note)
      values (new.user_id, case when tg_op = 'UPDATE' then (old.data ->> 'jade')::numeric end, (n ->> 'jade')::numeric, null, 'flag', 'skip', 'skip ' || v_skip);
    insert into save_rejects (user_id, kind, data) values (new.user_id, 'skip', n);
    if tg_op = 'UPDATE' then return old; end if; return null;
  end if;
  return new;
end $$;


-- 지금 막혀 있는 계정 모두 풀기 (정지 · 광고 보류 · 최근 30일 윤회 막힘)
insert into ac_pass (user_id, until, note)
select user_id, now() + interval '3 days', '2026-12-03 일괄 해제' from (
  select user_id from bans
  union select user_id from skip_hold
  union select user_id from anticheat_log where kind = 'reborn_block' and at > now() - interval '30 days'
) x where user_id is not null and exists (select 1 from auth.users u where u.id = x.user_id)
on conflict (user_id) do update set until = greatest(ac_pass.until, excluded.until), note = excluded.note;
delete from bans;
delete from skip_hold;

-- 30일 지난 막힌 저장 지우기 (매일 04:10)
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'rejects-clean';
    perform cron.schedule('rejects-clean', '10 19 * * *', $c$delete from public.save_rejects where at < now() - interval '30 days'$c$);
  end if;
end $$;

select count(*) as 풀어준_계정 from ac_pass where until > now();
