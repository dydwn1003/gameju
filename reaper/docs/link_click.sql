-- 링크 클릭 세기 (2026-12-06): dydwn1003.github.io/get/?src=youtube 가 열릴 때마다 출처 · 기기 · 시각만 한 줄 기록
--   · 개인정보 없음 (IP · 기기 ID 안 남김) · 앱(로그인)과 상관없이 셈
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전). RLS 경고가 뜨면 "Run without RLS"

create table if not exists public.link_click (at timestamptz not null default now(), src text not null, os text not null);
create index if not exists link_click_at on public.link_click (at desc);
alter table public.link_click enable row level security;
revoke all on public.link_click from anon, authenticated;

create or replace function public.link_hit(p_src text, p_os text) returns void
language plpgsql security definer set search_path = public as $$
declare s text := lower(coalesce(p_src, ''));
begin
  if s !~ '^[a-z0-9_-]{1,20}$' then s := 'direct'; end if;
  insert into link_click (src, os) values (s, case when p_os in ('android', 'ios') then p_os else 'etc' end);
end $$;
revoke all on function public.link_hit(text, text) from public;
grant execute on function public.link_hit(text, text) to anon, authenticated;

-- ===== 보기 =====
-- 출처별 (최근 7일):  select src 출처, count(*) 전체, count(*) filter (where os='android') 안드, count(*) filter (where os='ios') 아이폰 from link_click where at > now() - interval '7 days' group by 1 order by 2 desc;
-- 날짜별:            select (at at time zone 'Asia/Seoul')::date 날짜, src 출처, count(*) from link_click group by 1, 2 order by 1 desc, 3 desc;
