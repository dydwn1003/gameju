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

select jobname, schedule, active from cron.job where jobname = 'comeback-mail';
