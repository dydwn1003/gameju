-- 입문 단계 기록 (2026-12-07): 새로 시작한 기기가 첫 10분 동안 어디까지 갔는지 (어디서 그만두는지 보기)
--   · 개인정보 없음: 앱이 만든 무작위 기기 번호(devId) · 단계 비트 · 플레이 초 · 시작한 날만
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전). RLS 경고가 뜨면 "Run without RLS"
--
-- 단계 비트: 1 혼령 터치 · 2 첫 강화 · 4 첫 소환 · 8 튜토리얼 완료 · 16 첫 원귀 · 32 첫 승진 · 64 두 번째 승진 · 128 입문 축제 끝(10분) · 256 다음 날 선물

create table if not exists public.fun_step (dev text primary key, bits int not null default 0, sec int not null default 0, first date, at timestamptz not null default now());
alter table public.fun_step enable row level security;
revoke all on public.fun_step from anon, authenticated;

create or replace function public.track_fun(p_dev text, p_bits int, p_sec int, p_first date) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_dev is null or length(p_dev) > 64 then return; end if;
  insert into fun_step (dev, bits, sec, first) values (p_dev, coalesce(p_bits, 0) & 511, least(greatest(coalesce(p_sec, 0), 0), 864000), p_first)
  on conflict (dev) do update set bits = fun_step.bits | (excluded.bits), sec = greatest(fun_step.sec, excluded.sec), at = now();
end $$;
revoke all on function public.track_fun(text, int, int, date) from public;
grant execute on function public.track_fun(text, int, int, date) to anon, authenticated;

-- ===== 보기 =====
-- 단계별 남은 비율 (시작한 날 기준 최근 7일):
-- select count(*) 시작, round(100.0*count(*) filter (where bits&1>0)/count(*),1) 터치, round(100.0*count(*) filter (where bits&2>0)/count(*),1) 강화, round(100.0*count(*) filter (where bits&4>0)/count(*),1) 소환, round(100.0*count(*) filter (where bits&8>0)/count(*),1) 튜토완료, round(100.0*count(*) filter (where bits&16>0)/count(*),1) 원귀, round(100.0*count(*) filter (where bits&32>0)/count(*),1) 승진1, round(100.0*count(*) filter (where bits&64>0)/count(*),1) 승진2, round(100.0*count(*) filter (where bits&128>0)/count(*),1) 축제끝, round(100.0*count(*) filter (where bits&256>0)/count(*),1) 다음날 from fun_step where first > (now() at time zone 'Asia/Seoul')::date - 7;
-- 날짜별:
-- select first 시작일, count(*) 시작, count(*) filter (where bits&32>0) 승진1, count(*) filter (where bits&128>0) 축제끝, count(*) filter (where bits&256>0) 다음날 from fun_step group by 1 order by 1 desc;
